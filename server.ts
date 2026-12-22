import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const VALID_TIME_LIMITS = new Set([15, 30, 45]);
const VALID_DIETS = new Set(['Cualquiera', 'Vegetariana', 'Sin lactosa', 'Sin gluten']);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// TTS requires v1beta (SDK 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const AUDIO_CACHE_MAX = 15;
const audioCache = new Map<string, { buffer: Buffer; mimeType: string }>();

function sanitizeShortTextArray(value: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

function buildNarrationScript(params: {
  title: string;
  minutes: number;
  servings: number;
  usedIngredients: string[];
  missingIngredients: string[];
  steps: string[];
  whyItWorks: string;
}): string {
  const parts: string[] = [];
  const peopleLabel = params.servings === 1 ? '1 persona' : `${params.servings} personas`;
  parts.push(
    `Receta: ${params.title}. Tiempo estimado: ${params.minutes} minutos, para ${peopleLabel}.`
  );

  if (params.usedIngredients.length > 0) {
    parts.push(`Ingredientes que ya tienes: ${params.usedIngredients.join(', ')}.`);
  }

  if (params.missingIngredients.length > 0) {
    parts.push(`Te falta conseguir: ${params.missingIngredients.join(', ')}.`);
  } else {
    parts.push('Tienes todos los ingredientes en casa.');
  }

  if (params.steps.length > 0) {
    parts.push('Preparación paso a paso.');
    params.steps.forEach((step, index) => {
      parts.push(`Paso ${index + 1}: ${step}`);
    });
  }

  if (params.whyItWorks) {
    parts.push(`Por qué te conviene: ${params.whyItWorks}`);
  }

  return parts.join(' ').slice(0, 2800);
}

interface GeneratedRecipeRaw {
  title: string;
  minutes: number;
  costPerPersonCop: number;
  usedIngredients: string[];
  missingIngredients: string[];
  steps: string[];
  whyItWorks: string;
  diets: string[];
}

function sanitizeIngredientList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, 60);
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push(trimmed);
    if (cleaned.length >= 5) break;
  }
  return cleaned;
}

const RECIPE_IDEAS_SCHEMA = {
  type: 'object',
  properties: {
    recipes: {
      type: 'array',
      description: 'Exactamente 3 recetas caseras colombianas distintas.',
      items: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'Nombre corto y apetitoso de la receta en español.',
          },
          minutes: {
            type: 'integer',
            description: 'Tiempo total estimado en minutos, menor o igual al máximo pedido.',
          },
          costPerPersonCop: {
            type: 'integer',
            description: 'Costo aproximado por persona en pesos colombianos (COP), múltiplo de 100.',
          },
          usedIngredients: {
            type: 'array',
            items: { type: 'string' },
            description: 'Ingredientes de la lista del usuario que sí usa esta receta.',
          },
          missingIngredients: {
            type: 'array',
            items: { type: 'string' },
            description: 'Ingredientes adicionales que el usuario tendría que conseguir (excluyendo sal, aceite, ajo, limón y pimienta).',
          },
          steps: {
            type: 'array',
            items: { type: 'string' },
            description: 'Entre 3 y 5 pasos claros, cortos y accionables en español.',
          },
          whyItWorks: {
            type: 'string',
            description: 'Una frase breve explicando por qué conviene esta receta en nutrición, sabor o ahorro.',
          },
          diets: {
            type: 'array',
            items: {
              type: 'string',
              enum: ['Vegetariana', 'Sin lactosa', 'Sin gluten'],
            },
            description: 'Restricciones dietéticas que cumple la receta.',
          },
        },
        required: [
          'title',
          'minutes',
          'costPerPersonCop',
          'usedIngredients',
          'missingIngredients',
          'steps',
          'whyItWorks',
          'diets',
        ],
      },
    },
  },
  required: ['recipes'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.post('/api/ideas', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'No hay una clave configurada para generar ideas nuevas en este momento.',
        });
        return;
      }

      const ingredients = sanitizeIngredientList(req.body?.ingredients);
      const rawMinutes = Number(req.body?.maxMinutes);
      const maxMinutes = VALID_TIME_LIMITS.has(rawMinutes) ? rawMinutes : 30;
      const rawDiet = typeof req.body?.diet === 'string' ? req.body.diet : 'Cualquiera';
      const diet = VALID_DIETS.has(rawDiet) ? rawDiet : 'Cualquiera';
      const rawExisting = Array.isArray(req.body?.excludeTitles)
        ? req.body.excludeTitles
            .filter((t: unknown): t is string => typeof t === 'string')
            .map((t: string) => t.trim().slice(0, 80))
            .slice(0, 15)
        : [];

      const ingredientsPrompt =
        ingredients.length > 0
          ? ingredients.join(', ')
          : 'ingredientes básicos de despensa colombiana (arroz, huevo, tomate, plátano)';

      const excludeClause =
        rawExisting.length > 0
          ? `Evita repetir estas recetas ya mostradas: ${rawExisting.join(', ')}.`
          : '';

      const dietClause =
        diet === 'Cualquiera'
          ? 'Sin restricción de dieta especial.'
          : `Todas deben cumplir estrictamente la dieta: ${diet}.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: [
          'Eres un cocinero casero colombiano práctico y cercano.',
          'Responde siempre en español natural de Colombia.',
          'Regla estricta de ingredientes: respeta exactamente la proteína o ingrediente principal que indique la persona.',
          'Nunca reemplaces una carne por otra (por ejemplo, si piden carne de res, NO propongas pollo, cerdo, pescado ni atún; si piden pollo, NO propongas res ni cerdo).',
          'Asume que la persona ya tiene sal, aceite, ajo, limón y pimienta en casa; no los incluyas en missingIngredients.',
          'Calcula costos realistas de supermercado o tienda de barrio en pesos colombianos (COP) por persona, entre 1500 y 15000.',
          'Escribe pasos breves y directos, sin rodeos ni adornos.',
        ].join(' '),
        input: [
          `Inventa exactamente 3 recetas nuevas, distintas y fáciles usando obligatoriamente estos ingredientes disponibles: ${ingredientsPrompt}.`,
          `Cada una de las 3 recetas debe incluir los ingredientes principales indicados (${ingredientsPrompt}) y NO puede sustituirlos por otras carnes ni proteínas distintas.`,
          `Tiempo máximo por receta: ${maxMinutes} minutos.`,
          dietClause,
          excludeClause,
          'Incluye exactamente qué ingredientes del usuario usa cada receta en usedIngredients (sin inventar ingredientes que el usuario no dio).',
        ]
          .filter(Boolean)
          .join(' '),
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RECIPE_IDEAS_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'No recibimos recetas en la respuesta. Intenta de nuevo en unos segundos.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as { recipes?: GeneratedRecipeRaw[] };
      const allowedDiets = new Set(['Vegetariana', 'Sin lactosa', 'Sin gluten']);

      const recipes = (Array.isArray(parsed.recipes) ? parsed.recipes : [])
        .slice(0, 3)
        .map((r, idx) => {
          const safeMinutes = Math.max(
            5,
            Math.min(maxMinutes, Math.round(Number(r.minutes) || maxMinutes))
          );
          const safeCost = Math.max(
            1000,
            Math.min(40000, Math.round((Number(r.costPerPersonCop) || 4500) / 100) * 100)
          );
          const usedIngredients = Array.isArray(r.usedIngredients)
            ? r.usedIngredients.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).map((s) => s.trim().toLowerCase())
            : [];
          const missingIngredients = Array.isArray(r.missingIngredients)
            ? r.missingIngredients.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).map((s) => s.trim().toLowerCase())
            : [];
          const steps = Array.isArray(r.steps)
            ? r.steps.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).map((s) => s.trim())
            : [];
          const diets = Array.isArray(r.diets)
            ? r.diets.filter((d): d is 'Vegetariana' | 'Sin lactosa' | 'Sin gluten' => allowedDiets.has(d))
            : [];

          return {
            id: `gen-${Date.now()}-${idx}`,
            title: typeof r.title === 'string' && r.title.trim() ? r.title.trim() : `Idea casera ${idx + 1}`,
            minutes: safeMinutes,
            costPerPersonCop: safeCost,
            ingredients: [...usedIngredients, ...missingIngredients],
            usedIngredients,
            missingIngredients,
            steps,
            whyItWorks:
              typeof r.whyItWorks === 'string' && r.whyItWorks.trim()
                ? r.whyItWorks.trim()
                : 'Una opción práctica para cocinar en casa y ahorrar frente a pedir domicilio.',
            diets,
            source: 'generated' as const,
          };
        });

      if (recipes.length === 0) {
        res.status(502).json({
          error: 'No se pudieron armar recetas con esos ingredientes. Prueba agregando otro ingrediente.',
        });
        return;
      }

      res.json({ recipes });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido';
      console.error('Error en /api/ideas:', message);

      if (/403|PERMISSION_DENIED|API_KEY_INVALID|400/i.test(message)) {
        res.status(502).json({
          error: 'No fue posible conectar con el servicio de recetas. Revisa la configuración e intenta nuevamente.',
        });
        return;
      }
      if (/429|RESOURCE_EXHAUSTED/i.test(message)) {
        res.status(429).json({
          error: 'Hay muchas solicitudes en este momento. Espera unos segundos e intenta de nuevo.',
        });
        return;
      }

      res.status(500).json({
        error: 'Ocurrió un problema al inventar las recetas. Intenta nuevamente.',
      });
    }
  });

  app.post('/api/recipe-audio', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'No hay una clave configurada para dictar recetas en este momento.',
        });
        return;
      }

      const rawTitle = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 120) : '';
      if (!rawTitle) {
        res.status(400).json({ error: 'Falta el nombre de la receta para generar el audio.' });
        return;
      }

      const minutes = Math.max(1, Math.min(180, Math.round(Number(req.body?.minutes) || 15)));
      const servings = Math.max(1, Math.min(20, Math.round(Number(req.body?.servings) || 4)));
      const usedIngredients = sanitizeShortTextArray(req.body?.usedIngredients, 12, 60);
      const missingIngredients = sanitizeShortTextArray(req.body?.missingIngredients, 12, 60);
      const steps = sanitizeShortTextArray(req.body?.steps, 10, 400);
      const whyItWorks =
        typeof req.body?.whyItWorks === 'string' ? req.body.whyItWorks.trim().slice(0, 400) : '';

      const script = buildNarrationScript({
        title: rawTitle,
        minutes,
        servings,
        usedIngredients,
        missingIngredients,
        steps,
        whyItWorks,
      });

      const cacheKey = `Kore|${script}`;
      const cached = audioCache.get(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', cached.mimeType);
        res.setHeader('Content-Length', String(cached.buffer.length));
        res.setHeader('Cache-Control', 'no-store');
        res.send(cached.buffer);
        return;
      }

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: script,
            annotations: [
              {
                type: 'speech_metadata',
                style: 'Warm, clear, friendly Spanish home cook speaking at a steady, easy-to-follow kitchen pace',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              voice: 'Kore',
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: 'No recibimos audio para esta receta. Intenta nuevamente.',
        });
        return;
      }

      const mimeType = audio.mime_type || 'audio/wav';
      const wavBuffer = Buffer.from(audio.data, 'base64');

      if (audioCache.size >= AUDIO_CACHE_MAX) {
        const oldestKey = audioCache.keys().next().value;
        if (oldestKey) audioCache.delete(oldestKey);
      }
      audioCache.set(cacheKey, { buffer: wavBuffer, mimeType });

      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.setHeader('Cache-Control', 'no-store');
      res.send(wavBuffer);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido';
      console.error('Error en /api/recipe-audio:', message);

      if (/403|PERMISSION_DENIED|API_KEY_INVALID/i.test(message)) {
        res.status(502).json({
          error: 'No fue posible conectar con el servicio de voz. Revisa la configuración e intenta nuevamente.',
        });
        return;
      }
      if (/429|RESOURCE_EXHAUSTED/i.test(message)) {
        res.status(429).json({
          error: 'Hay muchas solicitudes de audio en este momento. Espera unos segundos e intenta de nuevo.',
        });
        return;
      }

      res.status(500).json({
        error: 'Ocurrió un problema al generar la voz de la receta. Intenta nuevamente.',
      });
    }
  });

  if (IS_PROD) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Qué cocino hoy listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

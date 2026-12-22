import { useEffect, useRef, useState } from 'react';
import {
  Loader2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
} from 'lucide-react';
import type { MatchedRecipe } from '../types/recipe';

interface RecipeAudioPlayerProps {
  recipe: MatchedRecipe;
  servings: number;
}

const AUDIO_PLAY_EVENT = 'que-cocino-audio-play';
const SKIP_SECONDS = 10;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function RecipeAudioPlayer({ recipe, servings }: RecipeAudioPlayerProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const playerId = `${recipe.id}-${servings}`;

  // Clean up object URL when servings or recipe change, or on unmount.
  useEffect(() => {
    return () => {
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioUrl(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setError(null);
  }, [recipe.id, servings]);

  // Pause this player if another recipe starts speaking.
  useEffect(() => {
    function handleOtherPlay(event: Event) {
      const custom = event as CustomEvent<{ id: string }>;
      if (custom.detail?.id !== playerId && audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
    }

    window.addEventListener(AUDIO_PLAY_EVENT, handleOtherPlay);
    return () => window.removeEventListener(AUDIO_PLAY_EVENT, handleOtherPlay);
  }, [playerId]);

  function notifyPlaying() {
    window.dispatchEvent(new CustomEvent(AUDIO_PLAY_EVENT, { detail: { id: playerId } }));
  }

  async function generateAndPlay() {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/recipe-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: recipe.title,
          minutes: recipe.minutes,
          servings,
          usedIngredients: recipe.usedIngredients,
          missingIngredients: recipe.missingIngredients,
          steps: recipe.steps,
          whyItWorks: recipe.whyItWorks,
        }),
      });

      if (!response.ok) {
        let message = 'No se pudo generar el audio de esta receta. Intenta de nuevo.';
        try {
          const data = (await response.json()) as { error?: string };
          if (data?.error) message = data.error;
        } catch {
          // Keep default message if response isn't JSON
        }
        setError(message);
        return;
      }

      const blob = await response.blob();
      if (blob.size === 0) {
        setError('El audio recibido está vacío. Intenta nuevamente.');
        return;
      }

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }

      const nextUrl = URL.createObjectURL(blob);
      audioUrlRef.current = nextUrl;
      setAudioUrl(nextUrl);

      requestAnimationFrame(() => {
        const el = audioRef.current;
        if (!el) return;
        notifyPlaying();
        el.play().catch(() => {
          // Browser may prevent autoplay in rare cases; controls stay ready.
          setIsPlaying(false);
        });
      });
    } catch {
      setError('No fue posible conectar con el servidor para dictar la receta.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleTogglePlayPause() {
    const el = audioRef.current;
    if (!el || !audioUrl) return;

    if (el.paused) {
      if (el.ended) {
        el.currentTime = 0;
      }
      notifyPlaying();
      el.play().catch(() => setIsPlaying(false));
    } else {
      el.pause();
    }
  }

  function handleSkip(delta: number) {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    const maxTime = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration;
    const nextTime = Math.max(0, Math.min(maxTime || 0, el.currentTime + delta));
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  }

  function handleSeek(value: number) {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    el.currentTime = value;
    setCurrentTime(value);
  }

  if (!audioUrl) {
    return (
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={generateAndPlay}
          disabled={isLoading}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] border border-[#c8d5d0] bg-[#f7faf8] px-4 text-[14px] font-semibold text-[#0f2622] transition-colors hover:bg-[#edf4f1] hover:border-[#9eb1aa] disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2622] focus-visible:ring-offset-2"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#0f2622]" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4 text-[#0f5c46]" aria-hidden="true" />
          )}
          <span>{isLoading ? 'Preparando voz...' : 'Escuchar receta'}</span>
        </button>

        {error && (
          <div
            role="alert"
            className="rounded-[12px] border border-[#f2c8b6] bg-[#fff5f0] px-3.5 py-2.5 text-[13.5px] text-[#8a2e0b]"
          >
            {error}
          </div>
        )}
      </div>
    );
  }

  const sliderMax = duration > 0 ? duration : 1;

  return (
    <div className="rounded-[16px] border border-[#d1ddd8] bg-[#f6faf8] p-3.5 sm:p-4 space-y-3">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d)) setDuration(d);
        }}
        onDurationChange={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d)) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#0f2622]">
          <Volume2 className="h-4 w-4 text-[#0f5c46]" aria-hidden="true" />
          Receta dictada
        </span>
        <span className="text-[12.5px] font-medium text-[#4b615c] tabular-nums">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={sliderMax}
        step={0.1}
        value={Math.min(currentTime, sliderMax)}
        onChange={(e) => handleSeek(Number(e.target.value))}
        aria-label="Posición del audio de la receta"
        className="w-full h-2 rounded-full accent-[#0f2622] bg-[#d8e3df] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2622] focus-visible:ring-offset-2"
      />

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => handleSkip(-SKIP_SECONDS)}
          aria-label="Atrasar 10 segundos"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#c8d5d0] bg-white px-4 text-[13.5px] font-semibold text-[#0f2622] transition-colors hover:bg-[#edf4f1] hover:border-[#9eb1aa] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2622] focus-visible:ring-offset-2"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>-10 s</span>
        </button>

        <button
          type="button"
          onClick={handleTogglePlayPause}
          aria-label={isPlaying ? 'Pausar audio' : 'Reproducir audio'}
          className="inline-flex min-h-[46px] min-w-[132px] items-center justify-center gap-2 rounded-full bg-[#0f2622] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#193b35] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2622] focus-visible:ring-offset-2"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Pausar</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Reproducir</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSkip(SKIP_SECONDS)}
          aria-label="Adelantar 10 segundos"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#c8d5d0] bg-white px-4 text-[13.5px] font-semibold text-[#0f2622] transition-colors hover:bg-[#edf4f1] hover:border-[#9eb1aa] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f2622] focus-visible:ring-offset-2"
        >
          <span>+10 s</span>
          <RotateCw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

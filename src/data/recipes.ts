import type { DietOption, Recipe, SearchExample } from '../types/recipe';
import { MORE_RECIPES } from './moreRecipes';

export const TIME_OPTIONS = [15, 30, 45] as const;

export const DIET_OPTIONS: readonly DietOption[] = [
  'Cualquiera',
  'Vegetariana',
  'Sin lactosa',
  'Sin gluten',
];

export const SEARCH_EXAMPLES: SearchExample[] = [
  {
    label: 'Desayuno rápido',
    ingredients: ['Leche', 'Platano', ''],
    maxMinutes: 15,
    diet: 'Cualquiera',
    servings: 4,
    typicalDeliveryCop: 30000,
  },
  {
    label: 'Almuerzo casero',
    ingredients: ['Arroz', 'Pollo', 'Zanahoria'],
    maxMinutes: 30,
    diet: 'Sin gluten',
    servings: 4,
    typicalDeliveryCop: 30000,
  },
  {
    label: 'Cena económica',
    ingredients: ['Huevo', 'Tomate', 'Arepa'],
    maxMinutes: 15,
    diet: 'Vegetariana',
    servings: 2,
    typicalDeliveryCop: 28000,
  },
  {
    label: 'Olla rendidora',
    ingredients: ['Lentejas', 'Platano', 'Papa'],
    maxMinutes: 45,
    diet: 'Sin lactosa',
    servings: 4,
    typicalDeliveryCop: 32000,
  },
];

export const RECIPE_CATALOG: Recipe[] = [
  {
    id: 'avena-con-banano',
    title: 'Avena con banano',
    minutes: 10,
    costPerPersonCop: 1500,
    ingredients: ['leche', 'avena', 'banano'],
    steps: [
      'Pon la avena con la leche, o con agua, a fuego medio durante 5 minutos, revolviendo.',
      'Agrega el banano en rodajas y cocina 1 minuto más.',
      'Sirve caliente, con canela si tienes.',
    ],
    whyItWorks:
      'La avena aporta fibra que da saciedad, y el banano endulza sin azúcar añadida.',
    diets: ['Vegetariana'],
    source: 'catalog',
  },
  {
    id: 'huevos-pericos-con-arepa',
    title: 'Huevos pericos con arepa',
    minutes: 12,
    costPerPersonCop: 2800,
    ingredients: ['huevo', 'tomate', 'cebolla larga', 'arepa'],
    steps: [
      'Sofríe la cebolla larga y el tomate picados finos en una sartén con un chorrito de aceite y sal por 3 minutos.',
      'Añade los huevos batidos y revuelve suavemente a fuego bajo hasta que cuajen cremosos.',
      'Asa las arepas en otra sartén o plancha y sirve los pericos bien calientes.',
    ],
    whyItWorks:
      'Es el desayuno clásico más rendidor: proteína del huevo, frescura del tomate y energía rápida de la arepa.',
    diets: ['Vegetariana', 'Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'arroz-con-huevo-y-tomate',
    title: 'Arroz con huevo y hogao rápido',
    minutes: 15,
    costPerPersonCop: 2500,
    ingredients: ['arroz', 'huevo', 'tomate', 'cebolla'],
    steps: [
      'Prepara un hogao exprés salteando tomate y cebolla picados con ajo, sal y pimienta por 5 minutos.',
      'Fríe o cocina los huevos al gusto en la misma sartén o aparte.',
      'Sirve sobre el arroz caliente y baña con el hogao.',
    ],
    whyItWorks:
      'Resuelve un almuerzo o cena en quince minutos con ingredientes que casi siempre están en la alacena.',
    diets: ['Vegetariana', 'Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'patacones-con-hogao-y-queso',
    title: 'Patacones con hogao y queso',
    minutes: 25,
    costPerPersonCop: 4200,
    ingredients: ['plátano verde', 'tomate', 'cebolla', 'queso'],
    steps: [
      'Pela y corta el plátano verde en troncos gruesos; fríelos 4 minutos por lado hasta que ablanden.',
      'Aplástalos con una tabla o plato y vuelve a freír 2 minutos hasta que queden crocantes.',
      'Sofríe tomate y cebolla con sal para el hogao y sirve encima con queso rallado.',
    ],
    whyItWorks:
      'El plátano verde llena bastante y convierte un acompañamiento en plato completo por una fracción de un domicilio.',
    diets: ['Vegetariana', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'platano-maduro-con-queso',
    title: 'Plátano maduro asado con queso',
    minutes: 20,
    costPerPersonCop: 3400,
    ingredients: ['plátano', 'queso'],
    steps: [
      'Corta el plátano maduro a lo largo sin atravesarlo del todo.',
      'Ásalo en sartén tapada a fuego bajo por 7 minutos de cada lado, o 12 minutos en freidora de aire.',
      'Rellena con tajadas de queso y tapa 2 minutos más hasta que derrita.',
    ],
    whyItWorks:
      'Combina dulce y salado en pocos minutos, sin frituras pesadas ni compras largas.',
    diets: ['Vegetariana', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'batido-de-banano-y-avena',
    title: 'Batido cremoso de banano y avena',
    minutes: 5,
    costPerPersonCop: 2000,
    ingredients: ['leche', 'banano', 'avena'],
    steps: [
      'Lleva a la licuadora la leche fría, el banano en trozos y dos cucharadas de avena por persona.',
      'Licúa durante 45 segundos hasta lograr una mezcla espesa y suave.',
      'Sirve de inmediato, con hielo si hace calor.',
    ],
    whyItWorks:
      'Listo en cinco minutos, económico y con energía sostenida para empezar el día sin panadería cara.',
    diets: ['Vegetariana'],
    source: 'catalog',
  },
  {
    id: 'arroz-con-pollo-rapido',
    title: 'Arroz con pollo casero exprés',
    minutes: 30,
    costPerPersonCop: 6800,
    ingredients: ['arroz', 'pollo', 'zanahoria', 'arveja', 'cebolla'],
    steps: [
      'Corta la pechuga de pollo en cubos pequeños, salpimienta y dórala con cebolla picada en una olla por 6 minutos.',
      'Añade zanahoria en cuadritos, arveja y el arroz; mezcla un minuto para nacarar el grano.',
      'Agrega agua (el doble que arroz), tapa y cocina a fuego bajo 18 minutos hasta que seque.',
    ],
    whyItWorks:
      'Todo se cocina en una sola olla, rinde para repetir y sale menos de la cuarta parte de un domicilio.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'arroz-con-leche-casero',
    title: 'Arroz con leche cremoso',
    minutes: 35,
    costPerPersonCop: 2200,
    ingredients: ['arroz', 'leche', 'azúcar', 'canela'],
    steps: [
      'Lava el arroz y cocínalo en agua con la astilla de canela por 12 minutos hasta que ablande.',
      'Incorpora la leche poco a poco y cocina a fuego bajo revolviendo cada tanto durante 18 minutos.',
      'Endulza al gusto, cocina 3 minutos más hasta que espese y sirve tibio o frío.',
    ],
    whyItWorks:
      'Un postre tradicional que aprovecha ingredientes básicos y alcanza para toda la familia.',
    diets: ['Vegetariana', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'pasta-cremosa-con-atun',
    title: 'Pasta rápida con atún y tomate',
    minutes: 20,
    costPerPersonCop: 5200,
    ingredients: ['pasta', 'atún', 'tomate', 'cebolla'],
    steps: [
      'Cocina la pasta en agua hirviendo con sal hasta que esté al dente.',
      'En una sartén sofríe cebolla y tomate picados con ajo; agrega el atún escurrido y mezcla 3 minutos.',
      'Escurre la pasta, pásala a la sartén con un chorrito del agua de cocción y revuelve bien.',
    ],
    whyItWorks:
      'Proteína práctica de despensa sin refrigeración, perfecta para días en que no hubo tiempo de mercar.',
    diets: ['Sin lactosa'],
    source: 'catalog',
  },
  {
    id: 'tortitas-de-atun-y-avena',
    title: 'Tortitas de atún y avena',
    minutes: 20,
    costPerPersonCop: 4500,
    ingredients: ['atún', 'huevo', 'avena', 'cebolla'],
    steps: [
      'Escurre muy bien el atún y mézclalo con huevo batido, avena, cebolla fina, sal y pimienta.',
      'Forma tortitas medianas y déjalas reposar 2 minutos para que la avena absorba humedad.',
      'Dóralas en sartén con un poco de aceite 3 minutos por lado hasta que queden firmes.',
    ],
    whyItWorks:
      'Tienen proteína y fibra sin necesitar fritura profunda; van bien con arroz o ensalada fresca.',
    diets: ['Sin lactosa'],
    source: 'catalog',
  },
  {
    id: 'arroz-salteado-con-verduras',
    title: 'Arroz salteado con huevo y verduras',
    minutes: 18,
    costPerPersonCop: 3600,
    ingredients: ['arroz', 'huevo', 'zanahoria', 'cebolla'],
    steps: [
      'Calienta una sartén amplia con aceite y saltea la zanahoria rallada y la cebolla por 4 minutos.',
      'Haz espacio en el centro, añade el huevo batido y revuelve hasta que cuaje.',
      'Suma el arroz cocido del día anterior, salpimienta y saltea 4 minutos a fuego alto.',
    ],
    whyItWorks:
      'Ideal para rescatar arroz que sobró en la nevera y transformarlo en una comida fresca y rendidora.',
    diets: ['Vegetariana', 'Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'sopa-de-papa-y-cilantro',
    title: 'Sopa reconfortante de papa y cilantro',
    minutes: 25,
    costPerPersonCop: 3100,
    ingredients: ['papa', 'cebolla', 'cilantro', 'huevo'],
    steps: [
      'Hierve las papas en cubos con cebolla picada, ajo y sal durante 15 minutos hasta que estén suaves.',
      'Aplasta unos cuantos trozos de papa con la cuchara para espesar naturalmente el caldo.',
      'Casca un huevo por persona dentro de la olla, cocina 3 minutos y termina con cilantro fresco.',
    ],
    whyItWorks:
      'Reconforta en noches frías, sale muy económica y solo necesita una olla.',
    diets: ['Vegetariana', 'Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'lentejas-guisadas-rapidas',
    title: 'Lentejas guisadas con plátano y papa',
    minutes: 40,
    costPerPersonCop: 3900,
    ingredients: ['lentejas', 'papa', 'plátano', 'tomate', 'cebolla'],
    steps: [
      'Enjuaga las lentejas y ponlas a hervir en agua con sal por 15 minutos.',
      'Agrega la papa y el plátano maduro en cubos pequeños junto con un sofrito de tomate, cebolla y ajo.',
      'Cocina 20 minutos más a fuego medio hasta que el caldo espese y todo quede tierno.',
    ],
    whyItWorks:
      'Legumbre cargada de hierro y proteína vegetal; el plátano le da un toque dulce casero sin azúcar.',
    diets: ['Vegetariana', 'Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'sudado-de-pollo-expres',
    title: 'Sudado de pollo con papa y yuca',
    minutes: 40,
    costPerPersonCop: 7200,
    ingredients: ['pollo', 'papa', 'tomate', 'cebolla'],
    steps: [
      'Haz una cama de tomate y cebolla picados con ajo en una olla; acomoda las presas de pollo y salpimienta.',
      'Agrega agua hasta cubrir a medias y cocina tapado a fuego medio por 15 minutos.',
      'Incorpora las papas peladas en mitades y cocina 20 minutos más hasta que el guiso reduzca.',
    ],
    whyItWorks:
      'Clásico de casa que sabe mejor al día siguiente y rinde bastante con arroz blanco.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'tortilla-de-papa-y-cebolla',
    title: 'Tortilla española de papa en sartén',
    minutes: 30,
    costPerPersonCop: 3300,
    ingredients: ['papa', 'huevo', 'cebolla'],
    steps: [
      'Corta la papa en láminas delgadas y la cebolla en plumas; cocínalas tapadas en sartén con aceite por 15 minutos.',
      'Mézclalas con los huevos batidos, sal y pimienta; deja reposar 2 minutos.',
      'Vierte en la sartén antiadherente, cocina 5 minutos por lado y sirve en cuñas.',
    ],
    whyItWorks:
      'Tres ingredientes básicos que se vuelven una comida sustanciosa para almuerzo o cena.',
    diets: ['Vegetariana', 'Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'pechuga-con-tajadas',
    title: 'Pechuga a la plancha con tajadas',
    minutes: 25,
    costPerPersonCop: 7500,
    ingredients: ['pollo', 'plátano', 'tomate'],
    steps: [
      'Sazona la pechuga con ajo, limón, sal y pimienta; ásala 4 minutos por lado en plancha caliente.',
      'Corta el plátano maduro en tajadas y dóralas con poco aceite hasta caramelizar.',
      'Acompaña con rodajas de tomate con limón y sal.',
    ],
    whyItWorks:
      'Balance claro entre proteína magra, carbohidrato de energía y frescura sin salsas procesadas.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'arepas-con-pollo-y-aguacate',
    title: 'Arepas rellenas de pollo y aguacate',
    minutes: 25,
    costPerPersonCop: 6200,
    ingredients: ['arepa', 'pollo', 'aguacate', 'cilantro'],
    steps: [
      'Desmecha el pollo cocido y mézclalo con aguacate triturado, limón, cilantro, sal y pimienta.',
      'Asa las arepas en plancha caliente hasta que doren ligeramente.',
      'Ábrelas por la mitad o sirve el relleno generoso por encima.',
    ],
    whyItWorks:
      'Grasa saludable del aguacate y proteína del pollo sin depender de mayonesa ni comidas rápidas.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'carne-molida-con-arroz',
    title: 'Carne molida guisada con arroz',
    minutes: 30,
    costPerPersonCop: 7900,
    ingredients: ['carne molida de res', 'arroz', 'tomate', 'cebolla', 'papa'],
    steps: [
      'Sofríe cebolla y tomate con ajo en una sartén profunda; agrega la carne molida de res y desmenúzala hasta dorar.',
      'Suma papa en cubos muy pequeños y medio pocillo de agua; tapa y cocina 12 minutos.',
      'Sirve bien caliente sobre arroz blanco recién hecho.',
    ],
    whyItWorks:
      'Rinde muchísimo: una libra alcanza para cuatro porciones generosas con el arroz.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'crema-de-zanahoria-y-papa',
    title: 'Crema casera de zanahoria y leche',
    minutes: 30,
    costPerPersonCop: 2900,
    ingredients: ['zanahoria', 'papa', 'leche', 'cebolla'],
    steps: [
      'Sofríe cebolla con ajo en una olla; agrega zanahoria y papa picadas, cubre con agua y cocina 18 minutos.',
      'Licúa con cuidado hasta lograr una textura sedosa y devuelve a la olla.',
      'Añade un chorrito de leche, ajusta sal y pimienta, y calienta 3 minutos sin hervir fuerte.',
    ],
    whyItWorks:
      'Aprovecha verduras económicas y rinde para una cena ligera y cremosa.',
    diets: ['Vegetariana', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'sartén-de-huevos-con-espinaca-y-queso',
    title: 'Huevos revueltos con espinaca y queso',
    minutes: 10,
    costPerPersonCop: 3200,
    ingredients: ['huevo', 'espinaca', 'queso'],
    steps: [
      'Saltea las hojas de espinaca lavadas en una sartén con un hilo de aceite por 1 minuto.',
      'Agrega los huevos batidos con sal y pimienta, y mueve suavemente.',
      'Antes de que sequen del todo, apaga el fuego y esparce el queso para que se funda.',
    ],
    whyItWorks:
      'Desayuno o cena exprés con buen aporte de hierro, proteína y casi nada para lavar.',
    diets: ['Vegetariana', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'frijoles-rapidos-en-olla',
    title: 'Fríjoles rápidos con hogao',
    minutes: 45,
    costPerPersonCop: 4300,
    ingredients: ['fríjoles', 'tomate', 'cebolla', 'plátano', 'arroz'],
    steps: [
      'Hierve los fríjoles previamente remojados (o de lata enjuagados) con plátano en cubos y agua por 25 minutos.',
      'Aparte prepara un hogao con tomate, cebolla, ajo y sal, y mézclalo en la olla.',
      'Deja espesar 10 minutos a fuego bajo y acompaña con arroz blanco.',
    ],
    whyItWorks:
      'Una de las comidas más nutritivas y económicas del país, ideal para cocinar en lote.',
    diets: ['Vegetariana', 'Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'arroz-con-atun-y-limon',
    title: 'Arroz frío con atún, tomate y limón',
    minutes: 12,
    costPerPersonCop: 4600,
    ingredients: ['arroz', 'atún', 'tomate', 'cebolla', 'cilantro'],
    steps: [
      'En un bol mezcla arroz cocido frío o tibio con atún escurrido.',
      'Agrega tomate y cebolla picados finos, cilantro, jugo de limón, aceite, sal y pimienta.',
      'Revuelve suavemente y sirve sin encender la estufa.',
    ],
    whyItWorks:
      'Perfecta cuando no quieres cocinar con calor ni gastar gas; lista en doce minutos.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'migas-de-arepa-con-huevo',
    title: 'Migas de arepa con huevo y leche',
    minutes: 15,
    costPerPersonCop: 2900,
    ingredients: ['arepa', 'huevo', 'leche', 'queso'],
    steps: [
      'Desmenuza las arepas (incluso del día anterior) y humedécelas con un chorrito de leche tibia.',
      'Saltea las migas en sartén 3 minutos con un poco de aceite y añade los huevos batidos.',
      'Mezcla hasta que cuajen y termina con queso rallado por encima.',
    ],
    whyItWorks:
      'Rescata arepas duras en minutos y queda cremoso, cálido y muy llenador.',
    diets: ['Vegetariana', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'calentado-paisa-sencillo',
    title: 'Calentado casero de arroz y fríjoles',
    minutes: 15,
    costPerPersonCop: 4100,
    ingredients: ['arroz', 'fríjoles', 'huevo', 'tomate', 'cebolla'],
    steps: [
      'Prepara un sofrito rápido con tomate y cebolla picados en una sartén amplia.',
      'Incorpora el arroz y los fríjoles cocidos; mezcla y cocina 5 minutos hasta que se integren bien.',
      'Sirve caliente coronado con un huevo frito encima.',
    ],
    whyItWorks:
      'Aprovecha sobras de ayer y entrega carbohidrato + legumbre + proteína en un solo plato.',
    diets: ['Vegetariana', 'Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'carne-de-res-salteada-rapida',
    title: 'Carne de res salteada con cebolla y tomate',
    minutes: 15,
    costPerPersonCop: 8200,
    ingredients: ['carne de res', 'cebolla', 'tomate'],
    steps: [
      'Corta la carne de res en tiras delgadas y sazónala con ajo, sal y pimienta.',
      'Dórala a fuego alto en sartén bien caliente con un chorrito de aceite durante 4 minutos.',
      'Añade cebolla en plumas y tomate en cascos; saltea 3 minutos más para que quede jugosa y sirve.',
    ],
    whyItWorks:
      'Al cortar la carne en tiras se cocina en minutos y queda suave sin necesidad de olla a presión.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'bistec-a-caballo-colombiano',
    title: 'Bistec de res a caballo con arroz',
    minutes: 25,
    costPerPersonCop: 8900,
    ingredients: ['carne de res', 'huevo', 'tomate', 'cebolla', 'arroz'],
    steps: [
      'Prepara un hogao con tomate y cebolla picados, ajo, sal y pimienta en una sartén amplia.',
      'Sella los bistecs de carne de res 3 minutos por lado y luego báñalos con el hogao tapados por 5 minutos.',
      'Fríe un huevo por persona y sírvelo encima de cada bistec junto con arroz blanco.',
    ],
    whyItWorks:
      'Un clásico de corrientazo casero que sale mucho más barato y fresco que pedirlo a domicilio.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'carne-en-tiras-con-papa',
    title: 'Estofado rápido de carne de res con papa',
    minutes: 40,
    costPerPersonCop: 8600,
    ingredients: ['carne de res', 'papa', 'zanahoria', 'tomate', 'cebolla'],
    steps: [
      'Dora la carne de res en cubos con ajo, sal y pimienta dentro de una olla con poco aceite.',
      'Agrega tomate y cebolla picados junto con un vaso de agua y cocina tapado 18 minutos.',
      'Incorpora papa y zanahoria en trozos; cocina 15 minutos más hasta que la salsa espese.',
    ],
    whyItWorks:
      'Plato de olla bien sustancioso que rinde para repetir al día siguiente.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'lomo-de-res-con-arroz-y-platano',
    title: 'Carne de res con arroz y tajadas',
    minutes: 30,
    costPerPersonCop: 9200,
    ingredients: ['carne de res', 'arroz', 'plátano', 'cebolla'],
    steps: [
      'Asa la carne de res en filetes delgados con ajo, limón, sal y pimienta, unos 3 minutos por lado.',
      'Corta el plátano maduro en tajadas y dóralas en sartén con poco aceite.',
      'Sirve la carne con cebolla salteada, arroz caliente y las tajadas.',
    ],
    whyItWorks:
      'Comida completa balanceada en media hora con el sabor tradicional de casa.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'chuleta-de-cerdo-con-papa',
    title: 'Cerdo a la plancha con papa y ensalada de tomate',
    minutes: 25,
    costPerPersonCop: 7800,
    ingredients: ['cerdo', 'papa', 'tomate', 'cebolla'],
    steps: [
      'Cocina las papas en agua con sal por 15 minutos hasta que estén tiernas.',
      'Sazona el cerdo con ajo, limón, sal y pimienta y ásalo 4 minutos por lado en plancha caliente.',
      'Acompaña con tomate y cebolla fresca con limón.',
    ],
    whyItWorks:
      'El cerdo magro es más económico que otros cortes y queda jugoso en pocos minutos.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  {
    id: 'pescado-al-limon-con-arroz',
    title: 'Filete de pescado al limón con arroz',
    minutes: 20,
    costPerPersonCop: 8500,
    ingredients: ['pescado', 'arroz', 'tomate', 'cilantro'],
    steps: [
      'Sazona los filetes de pescado con limón, ajo, sal y pimienta.',
      'Cocínalos en sartén antiadherente con un hilo de aceite 3 minutos por lado hasta que se desmenucen fácil.',
      'Sirve con arroz blanco y rodajas de tomate con cilantro fresco.',
    ],
    whyItWorks:
      'Proteína ligera de cocción muy rápida, ideal para cenas frescas entre semana.',
    diets: ['Sin lactosa', 'Sin gluten'],
    source: 'catalog',
  },
  ...MORE_RECIPES,
];

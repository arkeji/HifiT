export const BRAND_NAME = "HIFIT" as const;
export const BRAND_TAGLINE = "SISTEMA DE ENTRENAMIENTO INTEGRAL" as const;
export const BRAND_CREATOR = "Iván Hamilton" as const;

export const HIFIT_TECHNIQUES = [
  {
    name: "Altres",
    subtitle: "Resistencia Alterna",
    summary:
      "Alterna repeticiones 1:1 con carga y sin carga para reclutar fibras rápidas y lentas y potenciar la coordinación intramuscular.",
  },
  {
    name: "Relay",
    subtitle: "Contracción Auxotónica Asimétrica",
    summary:
      "Mientras una extremidad sostiene contracción isométrica máxima, la opuesta ejecuta repeticiones dinámicas en relevos continuos.",
  },
  {
    name: "Raping",
    subtitle: "Acción y Pausa Repetida",
    summary:
      "Combina bloques dinámicos con pausas isométricas sin soltar la carga (ej. 10+10\"×3) para llevar el músculo al fallo estático.",
  },
  {
    name: "4 All",
    subtitle: "Contracción Máxima Sostenida",
    summary:
      "Pausa isométrica de 4 segundos en el pico de contracción de cada repetición para provocar máxima eyección sanguínea.",
  },
  {
    name: "Bionic",
    subtitle: "Tiempo Bajo Tensión Controlado",
    summary:
      "Ejecución lenta de 8s concéntricos y 8s excéntricos (10 en 8\") que multiplica los puentes cruzados y el control motor.",
  },
  {
    name: "Sempli",
    subtitle: "Semi Pliométrico",
    summary:
      "Fase excéntrica lenta de 7 segundos para acumular energía elástica seguida de una fase concéntrica explosiva de 1 segundo sin impacto articular.",
  },
  {
    name: "Steel",
    subtitle: "Variación de Velocidad Intra-Serie",
    summary:
      "Ciclos continuos de 1 repetición lenta (8s/8s) más 4 repeticiones a velocidad controlada, adaptables según madurez muscular.",
  },
] as const;

export const UNIPODAL_BALANCES = [
  {
    name: "Frontal Balance",
    plane: "Plano Sagital / Eje Transversal",
    description:
      "Apoyo unipodal con elevación de rodilla al frente hacia el pecho y torso perpendicular al piso.",
  },
  {
    name: "Lateral Balance",
    plane: "Plano Frontal / Eje Anteroposterior",
    description:
      "Torsión lateral controlada con elevación lateral de pierna buscando paralelo al suelo para retar estabilizadores.",
  },
  {
    name: "Sagital Balance",
    plane: "Cadena Cruzada Posterior",
    description:
      "Inclinación del tronco al frente con elevación de pierna extendida atrás en línea recta de hombro a tobillo.",
  },
] as const;

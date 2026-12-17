// apps/web/data/barra.ts

import type { DemoConfig, Service } from "@/data/types";

/**
 * Bar La Esquina · bar de barrio en Embajadores.
 * La carta se abre con el QR de la mesa. No hay pedidos online.
 *
 * Para cambiar el día a día, edita `barraMenuDia` y `barraHoy`.
 * Las fotos van en public/images/barra/<id>.jpg
 * y el vídeo del inicio en public/videos/barra-hero.mp4.
 */

export const barraHeroVideo = "/videos/barra-hero.mp4";

export const barraTableCount = 12;

export const barraWhatsappNumber = "34910448217";

export const barraAllergens = {
  gluten: "Gluten",
  crustaceos: "Crustáceos",
  huevo: "Huevo",
  pescado: "Pescado",
  cacahuetes: "Cacahuetes",
  soja: "Soja",
  lacteos: "Lácteos",
  frutos: "Frutos de cáscara",
  apio: "Apio",
  mostaza: "Mostaza",
  sesamo: "Sésamo",
  sulfitos: "Sulfitos",
  altramuces: "Altramuces",
  moluscos: "Moluscos",
} as const;

export type BarraAllergenId = keyof typeof barraAllergens;

export type BarraTone =
  | "wood"
  | "brass"
  | "bottle"
  | "tile"
  | "tomato"
  | "amber"
  | "cream"
  | "ink";

export type BarraDish = {
  id: string;
  name: string;
  description: string;
  price: string;
  allergens: readonly BarraAllergenId[];
  tone: BarraTone;
  image: string;
};

export type BarraCategory = {
  id: string;
  label: string;
  dishes: readonly BarraDish[];
};

export type BarraMenuDia = {
  label: string;
  service: string;
  price: string;
  primero: string;
  segundo: string;
  postre: string;
  bebida: string;
  note: string;
};

export type BarraHoy = {
  label: string;
  hours: string;
  hoursNote: string;
  kitchen: string;
  tapa: {
    name: string;
    description: string;
    price: string;
  };
  match: {
    competition: string;
    home: string;
    away: string;
    kickoff: string;
    channel: string;
  };
};

/** Pizarra del mediodía. Un sitio, cuatro platos y el precio. */
export const barraMenuDia: BarraMenuDia = {
  label: "Menú del día",
  service: "Lunes a viernes · 13:00 — 16:00",
  price: "14,50 €",
  primero: "Lentejas de la casa",
  segundo: "Merluza en adobo",
  postre: "Flan o fruta del tiempo",
  bebida: "Caña, vino de la casa o refresco",
  note: "El pan va incluido. No se pide por la web.",
};

/** Lo que el bar escribe en la pizarra de hoy. */
export const barraHoy: BarraHoy = {
  label: "Hoy en La Esquina",
  hours: "12:00 — 00:30",
  hoursNote: "Hoy cerramos un poco más tarde: hay partido.",
  kitchen: "Cocina hasta las 23:30",
  tapa: {
    name: "Tortilla de patata",
    description: "Con cebolla, hecha esta mañana. Se acaba cuando se acaba.",
    price: "3,50 €",
  },
  match: {
    competition: "LaLiga",
    home: "Atlético de Madrid",
    away: "Real Betis",
    kickoff: "21:00",
    channel: "Movistar+",
  },
};

function dish(
  id: string,
  name: string,
  description: string,
  price: string,
  allergens: readonly BarraAllergenId[],
  tone: BarraTone,
): BarraDish {
  return {
    id,
    name,
    description,
    price,
    allergens,
    tone,
    image: `/images/barra/${id}.jpg`,
  };
}

export const barraMenu: readonly BarraCategory[] = [
  {
    id: "picar",
    label: "Para picar",
    dishes: [
      dish("aceitunas", "Aceitunas aliñadas", "Verdes, con naranja y un poco de comino.", "3,00 €", ["sulfitos"], "bottle"),
      dish("altramuces", "Altramuces", "Del bote de la barra. Salen con la caña.", "3,00 €", ["altramuces"], "cream"),
      dish("bravas", "Patatas bravas", "Patata gruesa y salsa brava. La alioli, si la pides.", "5,50 €", [], "tomato"),
      dish("padron", "Pimientos de Padrón", "Unos pican y otros no. Como siempre.", "6,50 €", [], "bottle"),
      dish("pan-tomate", "Pan con tomate", "Pan de barra, tomate rallado y aceite.", "3,50 €", ["gluten"], "tomato"),
      dish("boquerones", "Boquerones en vinagre", "Con ajo y perejil. Pide pan.", "7,00 €", ["pescado", "sulfitos"], "brass"),
    ],
  },
  {
    id: "tapas",
    label: "Tapas",
    dishes: [
      dish("tortilla", "Tortilla de patata", "Con cebolla. Se corta al momento.", "4,50 €", ["huevo"], "amber"),
      dish("croqueta", "Croqueta de jamón", "Cremosa, de jamón. Van de dos en dos.", "4,00 €", ["gluten", "lacteos", "huevo"], "cream"),
      dish("jamon", "Jamón ibérico", "De cebo, un plato para picar sin prisa.", "8,50 €", [], "wood"),
      dish("gambas", "Gambas al ajillo", "Con guindilla. El pan luego no se perdona.", "9,50 €", ["crustaceos"], "tomato"),
      dish("champinones", "Champiñones al ajillo", "Con jamón y perejil.", "6,50 €", [], "wood"),
      dish("ensaladilla", "Ensaladilla rusa", "La de siempre, con su aceituna.", "5,50 €", ["huevo", "pescado", "mostaza"], "cream"),
    ],
  },
  {
    id: "raciones",
    label: "Raciones",
    dishes: [
      dish("huevos-rotos", "Huevos rotos con jamón", "Patata, huevo y jamón. Para compartir, o no.", "12,00 €", ["huevo"], "amber"),
      dish("calamares", "Calamares a la andaluza", "Rebozados, con limón. Recién hechos.", "11,50 €", ["gluten", "moluscos"], "brass"),
      dish("sepia", "Sepia a la plancha", "Con ajo y perejil. Punto justo.", "13,50 €", ["moluscos"], "ink"),
      dish("oreja", "Oreja a la plancha", "Crujiente, con sal gorda.", "10,50 €", [], "wood"),
      dish("alitas", "Alitas al horno", "Con un toque dulce. Para la mesa del partido.", "9,50 €", ["soja"], "tomato"),
      dish("quesos", "Tabla de quesos", "Manchego, cabra y uno azul. Con pan.", "14,00 €", ["lacteos", "gluten"], "cream"),
      dish("ensalada", "Ensalada de la casa", "Lechuga, tomate, atún, aceituna y un palito de apio.", "8,50 €", ["pescado", "apio", "mostaza"], "bottle"),
    ],
  },
  {
    id: "bocatas",
    label: "Bocatas",
    dishes: [
      dish("bocata-calamares", "Bocata de calamares", "El de la esquina. Calamares y limón, nada más.", "7,50 €", ["gluten", "moluscos"], "brass"),
      dish("bocata-tortilla", "Bocata de tortilla", "Tortilla gruesa y pan crujiente.", "6,50 €", ["gluten", "huevo"], "amber"),
      dish("bocata-lomo", "Lomo con pimientos", "Lomo a la plancha y pimientos del piquillo.", "7,00 €", ["gluten"], "tomato"),
      dish("bocata-bacon", "Bacon y queso", "Bacon, queso y un poco de tomate.", "7,00 €", ["gluten", "lacteos"], "wood"),
      dish("serranito", "Serranito", "Lomo, jamón serrano y pimiento, en pan con sésamo.", "8,00 €", ["gluten", "sesamo"], "tomato"),
      dish("bocata-vegetal", "Vegetal", "Lechuga, tomate, queso y atún.", "6,50 €", ["gluten", "lacteos", "pescado"], "bottle"),
    ],
  },
  {
    id: "postres",
    label: "Postres",
    dishes: [
      dish("flan", "Flan de la casa", "De huevo, con su caramelo.", "4,50 €", ["huevo", "lacteos"], "amber"),
      dish("arroz-leche", "Arroz con leche", "Con canela. Frío de la nevera.", "4,50 €", ["lacteos"], "cream"),
      dish("tarta-queso", "Tarta de queso", "Crema de queso, sin adornos.", "5,50 €", ["gluten", "lacteos", "huevo"], "cream"),
      dish("turron", "Turrón del barrio", "Un taco de Jijona, de la casa.", "5,00 €", ["gluten", "huevo", "frutos", "cacahuetes"], "brass"),
      dish("fruta", "Fruta del tiempo", "Lo que haya: manzana, naranja o plátano.", "3,50 €", [], "bottle"),
    ],
  },
  {
    id: "canas",
    label: "Cañas y cervezas",
    dishes: [
      dish("cana", "Caña", "Bien tirada. Mahou, o la que toque esa semana.", "2,50 €", ["gluten"], "amber"),
      dish("cana-doble", "Caña doble", "La misma, un poco más generosa.", "3,50 €", ["gluten"], "amber"),
      dish("tercio", "Tercio", "Botellín frío.", "3,00 €", ["gluten"], "brass"),
      dish("jarra", "Jarra", "Medio litro para la mesa.", "5,50 €", ["gluten"], "amber"),
      dish("clara", "Clara", "Con limón, si no dices otra cosa.", "2,80 €", ["gluten"], "cream"),
      dish("cana-singluten", "Caña sin gluten", "La tenemos. Pregunta cuál hay hoy.", "3,00 €", [], "bottle"),
      dish("tostada", "Tostada", "Más cuerpo y menos frío.", "3,00 €", ["gluten"], "wood"),
      dish("sin-alcohol", "Cerveza sin alcohol", "Para quien conduce.", "2,80 €", ["gluten"], "brass"),
    ],
  },
  {
    id: "vinos",
    label: "Vinos",
    dishes: [
      dish("tinto-casa", "Tinto de la casa", "Copa. El de la semana, honesto.", "3,00 €", ["sulfitos"], "wood"),
      dish("blanco-casa", "Blanco de la casa", "Frío, de la casa.", "3,00 €", ["sulfitos"], "cream"),
      dish("rosado", "Rosado", "Copa, si apetece algo más ligero.", "3,00 €", ["sulfitos"], "tomato"),
      dish("rioja", "Rioja crianza", "En copa.", "3,80 €", ["sulfitos"], "ink"),
      dish("rueda", "Rueda", "Verdejo, en copa.", "3,50 €", ["sulfitos"], "brass"),
      dish("vermut", "Vermut de grifo", "Con naranja y aceituna.", "3,50 €", ["sulfitos"], "bottle"),
    ],
  },
  {
    id: "refrescos",
    label: "Refrescos",
    dishes: [
      dish("cola", "Coca-Cola", "Botellín.", "2,60 €", [], "ink"),
      dish("cola-zero", "Coca-Cola Zero", "Botellín.", "2,60 €", [], "ink"),
      dish("naranja", "Naranja", "Con gas.", "2,60 €", [], "tomato"),
      dish("limon", "Limón", "Con gas.", "2,60 €", [], "bottle"),
      dish("tonica", "Tónica", "Botellín.", "2,60 €", [], "cream"),
      dish("aquarius", "Aquarius", "Limón.", "2,60 €", [], "brass"),
      dish("agua", "Agua mineral", "Medio litro, con gas o sin gas.", "2,00 €", [], "tile"),
      dish("mosto", "Mosto", "Vaso. El de la barrica, sin alcohol.", "2,40 €", [], "wood"),
    ],
  },
  {
    id: "cafes",
    label: "Cafés",
    dishes: [
      dish("solo", "Café solo", "Corto, de la máquina de la barra.", "1,50 €", [], "ink"),
      dish("cortado", "Cortado", "Un hilo de leche. También con desnatada.", "1,70 €", ["lacteos"], "cream"),
      dish("con-leche", "Café con leche", "Taza de desayuno, si es por la mañana.", "1,90 €", ["lacteos"], "cream"),
      dish("bombon", "Bombón", "Con leche condensada.", "2,10 €", ["lacteos"], "amber"),
      dish("carajillo", "Carajillo", "Café y un chorro de brandy.", "2,20 €", ["sulfitos"], "wood"),
      dish("infusion", "Infusión", "Manzanilla, poleo o té.", "1,80 €", [], "bottle"),
      dish("descafeinado", "Descafeinado", "De sobre, sin leche.", "1,60 €", [], "tile"),
    ],
  },
];

export function barraCartaUrl(mesa: number) {
  const origin = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"
  ).replace(/\/$/, "");

  return `${origin}/carta/?mesa=${mesa}`;
}

export function barraWhatsappHref(
  intent: "waiter" | "bill",
  mesa: number | null,
) {
  const text =
    intent === "waiter"
      ? mesa
        ? `Hola, soy la mesa ${mesa} de Bar La Esquina. ¿Podéis pasar cuando podáis?`
        : "Hola, estamos en Bar La Esquina. ¿Podéis pasar cuando podáis?"
      : mesa
        ? `Hola, soy la mesa ${mesa} de Bar La Esquina. Cuando podáis, nos traéis la cuenta. Gracias.`
        : "Hola, estamos en Bar La Esquina. Cuando podáis, nos traéis la cuenta. Gracias.";

  return `https://wa.me/${barraWhatsappNumber}?text=${encodeURIComponent(text)}`;
}

const barraServices: Service[] = barraMenu.flatMap((category, categoryIndex) =>
  category.dishes.map((item, index) => ({
    id: item.id,
    number: String(categoryIndex * 10 + index + 1).padStart(2, "0"),
    name: item.name,
    description: item.description,
    duration: category.label,
    price: item.price,
    category: category.label,
    featured: item.id === "tortilla" || item.id === "cana",
  })),
);

export const barraConfig: DemoConfig = {
  slug: "barra",
  theme: "barra",
  brandSuffix: "Bar de barrio",

  imageAlts: {
    hero: "Barra de madera de Bar La Esquina, con cañas, azulejo y la tele del partido al fondo",
    experience:
      "Comedor de Bar La Esquina, con mesas de madera, latón y la pizarra del menú del día",
  },

  vocabulary: {
    service: "carta",
    services: "cartas",
    serviceTitle: "Carta",
  },

  header: {
    bookingCta: "Ver la carta",
  },

  legal: {
    legalName: "[RAZÓN SOCIAL]",
    taxId: "[NIF / CIF]",
    address: "[DOMICILIO FISCAL / SOCIAL]",
    registry: "[DATOS REGISTRALES]",
    privacyEmail: "hola@laesquina.demo",
    hostingProvider: "[PROVEEDOR DE HOSTING]",
    hostingCountry: "[PAÍS DEL HOSTING]",
    emailProvider: "[PROVEEDOR DE EMAIL]",
    retention: "[PLAZO DE CONSERVACIÓN]",
  },

  bookingExtraFields: [],

  legalCopy: {
    noticeObject:
      "El sitio web tiene como finalidad ofrecer la carta digital de Bar La Esquina, el menú del día, el horario y la forma de avisar al camarero desde la mesa.",
    noticeClosing:
      "No hay pedidos ni reservas online. Llamar al camarero y pedir la cuenta se hace por WhatsApp, con el número de mesa.",
    privacyClosing:
      "Si escribes por WhatsApp, el mensaje sale de tu teléfono hacia el del bar. Esta demo no lo guarda en un servidor.",
    demoNotices: {
      legal:
        "Bar La Esquina es un bar ficticio utilizado como demostración del Modelo 01 · Appointments de WAC DS. Los datos jurídicos que aparecen entre corchetes deben sustituirse por los datos reales del titular antes de publicar este proyecto para un cliente.",
      privacy:
        "Bar La Esquina es un bar ficticio utilizado como demostración comercial. Los datos jurídicos indicados entre corchetes deben sustituirse por los datos reales del responsable del tratamiento antes de publicar esta web para un cliente.",
      cookies:
        "Bar La Esquina es un bar ficticio utilizado como demostración del Modelo 01 · Appointments de WAC DS. Esta política deberá adaptarse a las cookies, proveedores y servicios realmente utilizados por cada cliente antes de publicar la web.",
    },
  },

  booking: {
    eyebrow: "Carta",
    titleLead: "Mira la",
    titleAccent: "carta.",
    description:
      "En Essentials la carta se abre con el QR de la mesa. No hay pedidos online.",
    backPrefix: "Volver a",
    steps: ["Mesa", "Carta", "Camarero"],
    stepHeadings: ["Paso 1 de 3", "Paso 2 de 3", "Paso 3 de 3"],
    chooseServiceTitle: "Carta",
    chooseServiceDescription: "La carta se lee en el móvil. Se pide al camarero.",
    loadingServices: "Abriendo la carta...",
    emptyServicesTitle: "La carta no está publicada",
    emptyServicesBody: "En este momento no hay platos para mostrar.",
    changeService: "← Cambiar",
    chooseProfessionalTitle: "Barra",
    chooseProfessionalDescription: "El camarero pasa por la mesa.",
    loadingProfessionals: "Preparando la barra...",
    emptyProfessionalsTitle: "Sin barra",
    emptyProfessionalsBody: "No hay un servicio de sala publicado.",
    changeProfessional: "← Cambiar",
    dateTimeTitle: "Hoy",
    withProfessional: "con",
    dateTimePrompt: "El horario, la tapa y el partido están en la pizarra.",
    chooseDateLabel: "Hoy",
    chooseDateHint: "La pizarra cambia cada día.",
    timesLabel: "Turno",
    slotSingular: "turno",
    slotPlural: "turnos",
    selectDateTitle: "Hoy",
    selectDateHint: "Se pide al camarero.",
    loadingAvailability: "Consultando...",
    emptyTimesTitle: "Cocina cerrada",
    emptyTimesHint: "Pregunta en la barra qué queda.",
    selectTimeHint: "Se pide al camarero.",
    selectedTimeLabel: "Hoy",
    continueLabel: "Ver la carta",
    changeDateTime: "← Volver",
    previousMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    selectDay: "Hoy",
    today: "Hoy",
    noDate: "Sin fecha",
    customerTitle: "La mesa",
    customerDescription: "El número de mesa viaja en el enlace del QR.",
    firstNameLabel: "Nombre",
    lastNameLabel: "Apellidos",
    emailLabel: "Email",
    phoneLabel: "Teléfono",
    contactHint: "Para avisar al camarero basta el WhatsApp de la mesa.",
    notesLabel: "Notas",
    notesPlaceholder: "Una alergia, si hace falta, se la dices al camarero.",
    submitting: "Abriendo...",
    submit: "Ver la carta",
    summaryEyebrow: "Tu mesa",
    summaryProfessional: "Barra",
    summaryDate: "Hoy",
    summaryTime: "Turno",
    summaryDuration: "Servicio",
    summaryPrice: "Precio",
    minuteShort: "min",
    minutes: "minutos",
    successEyebrow: "Carta",
    successTitle: "La carta está en la mesa",
    successFallback: "Pide al camarero. No hay pedido online.",
    successService: "Carta",
    successProfessional: "Barra",
    successDateTime: "Hoy",
    successStatus: "Estado",
    successReference: "Mesa",
    appointmentRef: "Mesa ",
    manageCta: "Ver la carta",
    bookAnother: "Ver la carta",
    errorLoadServices: "No se pudo mostrar la carta.",
    errorLoadProfessionals: "No se pudo preparar la barra.",
    errorLoadAvailabilityDate: "No se pudo consultar ese día.",
    errorLoadAvailability: "No se pudo consultar.",
    errorMissingSelection: "Falta la mesa.",
    errorFirstName: "Díselo al camarero.",
    errorContact: "El aviso sale por WhatsApp.",
    errorCreate: "Esta demo no envía pedidos a un servidor.",
    statuses: {
      CONFIRMED: "En la mesa",
      PENDING: "En barra",
      COMPLETED: "Cuenta pedida",
      CANCELLED: "Cancelada",
      NO_SHOW: "Mesa libre",
    },
  },

  manageBooking: {
    backToBooking: "← Ver la carta",
    eyebrow: "La mesa",
    titleLead: "Se pide",
    titleAccent: "en la mesa.",
    description:
      "Essentials no guarda pedidos. Llamar al camarero y pedir la cuenta se hace por WhatsApp.",
    loading: "Cargando...",
    missingTitle: "No hay un pedido guardado",
    invalidTitle: "Este enlace abre la carta",
    errorTitle: "No hay pedido online",
    invalidBody: "Bar La Esquina no publica pedidos por la web.",
    missingBody: "Para ver la carta, escanea el QR de la mesa.",
    credentialNote: "No se emiten credenciales de pedido en esta demo.",
    bookCta: "Ver la carta",
    summaryEyebrow: "Tu mesa",
    withProfessional: "con",
    dateTimeLabel: "Hoy",
    durationLabel: "Servicio",
    minutes: "minutos",
    customerLabel: "Mesa",
    referenceLabel: "Mesa",
    appointmentRef: "Mesa ",
    rescheduleEyebrow: "Cambio",
    rescheduleTitle: "Cambiar el pedido",
    rescheduleBody: "Se lo dices al camarero.",
    rescheduleDisabled: "No hay cambio online.",
    rescheduleClosed: "Esta demo no cambia pedidos en un servidor.",
    rescheduleCta: "Llamar al camarero",
    cancelEyebrow: "Cuenta",
    cancelTitle: "Pedir la cuenta",
    cancelBody: "La cuenta se pide por WhatsApp, con el número de mesa.",
    cancelDisabled: "No hay cancelación online.",
    cancelClosed: "Esta demo no cierra cuentas en un servidor.",
    cancelCta: "Pedir la cuenta",
    confirmCancelTitle: "¿Pedir la cuenta?",
    confirmCancelBody: "El aviso llega por WhatsApp.",
    cancelling: "Avisando...",
    confirmCancel: "Pedir la cuenta",
    back: "Volver",
    newDateEyebrow: "Hoy",
    rescheduleFlowTitle: "Hablar con la barra",
    dateLabel: "Hoy",
    timesLabel: "Turno",
    pickDateHint: "La pizarra está en la home.",
    loadingAvailability: "Consultando...",
    emptyTimes: "Cocina cerrada.",
    cancelChange: "Volver",
    confirmNewTime: "Llamar al camarero",
    cancelledEyebrow: "Mesa",
    cancelledTitle: "No hay un pedido activo en esta demo",
    cancelledBody: "Si quieres comer, mira la carta y pídeselo al camarero.",
    backHomePrefix: "Volver a",
    bookAnother: "Ver la carta",
    errorLoad: "No hay un pedido que recuperar.",
    errorCredentialMismatch: "No hay credencial de pedido.",
    errorAvailabilityMismatch: "No hay un libro de mesas.",
    errorAvailability: "No hay disponibilidad online.",
    errorSession: "No hay sesión de pedido.",
    errorCancel: "No se puede anular online.",
    errorRescheduleVerify: "No hay un cambio que verificar.",
    errorRescheduleMismatch: "No hay una mesa que coincida.",
    errorReschedule: "No se puede cambiar online.",
    invalidDate: "Hoy",
    rescheduleRegionLabel: "Avisar a la barra",
  },

  demo: {
    enabled: true,
    label: "Demo comercial WAC DS",
    legalNotice:
      "Bar La Esquina es un bar ficticio utilizado como demostración del Modelo 01 · Appointments de WAC DS.",
  },

  brand: {
    name: "Bar La Esquina",
    shortName: "La Esquina",
    monogram: "E",
    tagline: "Cañas, tapas y el partido en la tele",
    description:
      "Bar de barrio en Embajadores. Cañas, tapas, menú del día y la tele del partido. La carta, en el QR de la mesa.",
    locationLabel: "Embajadores · Madrid",
    signature: {
      eyebrow: "La Esquina",
      title: "La barra de siempre.",
    },
  },

  seo: {
    siteName: "Bar La Esquina",
    defaultTitle: "Bar La Esquina · Cañas, tapas y menú del día en Madrid",
    titleTemplate: "%s · Bar La Esquina",
    description:
      "Bar La Esquina, bar de barrio en Embajadores, Madrid. Carta digital en el QR de la mesa, menú del día, tapas, cañas y el partido en la tele.",
    locale: "es_ES",
    language: "es",
    ogImage: "/images/barra/og.svg",
    category: "bar",
    keywords: [
      "Bar La Esquina",
      "bar de barrio",
      "tapas Madrid",
      "menú del día",
      "cañas",
      "carta QR",
      "Embajadores",
    ],
    themeColor: "#F3E7D3",
    backgroundColor: "#F3E7D3",
    schemaType: "BarOrPub",
    priceRange: "€",
    areaServed: "Madrid",
    geo: {
      latitude: 40.4068,
      longitude: -3.7032,
    },
    robots: {
      index: false,
      follow: false,
    },
  },

  assets: {
    hero: barraHeroVideo,
    experience: "/images/barra/og.svg",
    openGraph: "/images/barra/og.svg",
    team: {
      "rafa-soler": "/images/barra/team/rafa-soler.jpg",
      "loli-amenabar": "/images/barra/team/loli-amenabar.jpg",
      "nico-herrera": "/images/barra/team/nico-herrera.jpg",
    },
  },

  navigation: [
    { label: "Inicio", href: "/#inicio" },
    { label: "La carta", href: "/carta" },
    { label: "Hoy", href: "/#hoy" },
    { label: "Menú del día", href: "/#menu-del-dia" },
  ],

  hero: {
    eyebrow: "Embajadores · Madrid",
    title: "Bar",
    highlightedTitle: "La Esquina",
    description:
      "Cañas, tapas y menú del día. La tele, cuando hay partido. La carta, en el móvil, con el QR de la mesa.",
    primaryCta: { label: "Ver la carta", href: "/carta" },
    secondaryCta: {
      label: "Llamar al camarero",
      href: barraWhatsappHref("waiter", null),
    },
  },

  stats: [
    { value: "12", label: "Mesas" },
    { value: "1", label: "Caña bien tirada" },
    { value: "14,50", unit: "€", label: "Menú del día" },
  ],

  philosophy: {
    eyebrow: "El bar",
    title: "La barra de siempre.",
    highlightedTitle: "La carta, en el móvil.",
    description:
      "Se pide como toda la vida, al camarero. El QR solo abre la carta de la mesa.",
  },

  servicesIntro: {
    eyebrow: "La carta",
    title: "Lo que hay en la barra.",
    description:
      "Para picar, tapas, raciones, bocatas, postres y lo de beber. Los precios son de carta.",
    featuredLabel: "De la barra",
    cta: { label: "Ver la carta", href: "/carta" },
  },

  services: barraServices,

  experience: {
    eyebrow: "La casa",
    title: "Madera, latón y azulejo.",
    description:
      "Un bar de barrio con la carta en el móvil. Sin pedido online: se lo dices a quien lleva la bandeja.",
    visualTitle: "La esquina de siempre.",
    visualDescription: "Embajadores. La tele encendida si hay partido.",
    badge: "Barrio",
    note: "La carta se abre con el QR. La comanda, con el camarero.",
  },

  benefits: [
    { id: "carta", label: "Carta en el QR" },
    { id: "menu", label: "Menú del día" },
    { id: "partido", label: "Partido en la tele" },
    { id: "barra", label: "Se pide al camarero" },
  ],

  teamIntro: {
    eyebrow: "La casa",
    title: "Quien está en la barra.",
    description: "Se pide hablando. El móvil solo enseña la carta.",
  },

  professionals: [
    {
      id: "rafa-soler",
      name: "Rafa Soler",
      role: "La barra",
      initials: "RS",
      description: "Tira las cañas y apunta lo que se pide en voz alta.",
      specialties: ["Cañas", "Barra", "Partido"],
      image: "/images/barra/team/rafa-soler.jpg",
    },
    {
      id: "loli-amenabar",
      name: "Loli Amenábar",
      role: "Cocina",
      initials: "LA",
      description: "La tortilla, el menú del día y lo que salga de la plancha.",
      specialties: ["Tapas", "Menú", "Plancha"],
      image: "/images/barra/team/loli-amenabar.jpg",
    },
    {
      id: "nico-herrera",
      name: "Nico Herrera",
      role: "Sala",
      initials: "NH",
      description: "Lleva las mesas y acerca la cuenta cuando se la piden.",
      specialties: ["Mesas", "Cuenta", "Sala"],
      image: "/images/barra/team/nico-herrera.jpg",
    },
  ],

  reviewsIntro: {
    eyebrow: "La barra",
    title: "Lo que se dice en la mesa de al lado.",
    aside: "Ejemplos de demostración. En el bar, esto lo diría quien se toma la caña.",
  },

  reviews: [
    {
      id: "pepa-g",
      author: "Pepa G.",
      quote: "La tortilla estaba en su punto y la caña, fría. Como tiene que ser.",
      rating: 5,
    },
    {
      id: "andres-l",
      author: "Andrés L.",
      quote: "Vimos el partido sin que nadie nos metiera prisa con la jarra.",
      rating: 5,
    },
    {
      id: "nuria-v",
      author: "Nuria V.",
      quote: "El menú del día, de cuchara, y el flan de verdad.",
      rating: 5,
    },
  ],

  contact: {
    phoneDisplay: "+34 910 448 217",
    phoneHref: "+34910448217",
    whatsappNumber: barraWhatsappNumber,
    email: "hola@laesquina.madrid",
    addressLine1: "Calle de Embajadores, 47",
    addressLine2: "28012 Madrid",
    city: "Madrid",
    country: "España",
  },

  openingHours: [
    { days: "Lunes — Jueves", hours: "12:00 — 00:00" },
    { days: "Viernes y sábado", hours: "12:00 — 01:30" },
    { days: "Domingo", hours: "12:00 — 00:00" },
  ],

  contactSection: {
    eyebrow: "La mesa",
    title: "Escanea y pide en la barra.",
    description:
      "La carta está en el QR de la mesa. El camarero pasa si le escribes. No hay pedido online.",
    whatsappCta: { label: "Llamar al camarero" },
    phoneCta: { label: "Llamar al camarero" },
    phoneLabel: "Teléfono",
    emailLabel: "Email",
    addressLabel: "Dirección",
    hoursLabel: "Horario",
    directContactLabel: "Barra",
    closingNote: "Se pide hablando. El móvil solo abre la carta.",
    guidanceTitle: "Grupos",
    guidanceBody:
      "Si venís muchos, avisad a la barra. Las mesas son las de siempre, no hay reserva online.",
    guidanceCta: "Llamar al camarero",
  },

  socialLinks: [
    { name: "Instagram", href: "#" },
    { name: "TikTok", href: "#" },
  ],

  legalLinks: [
    { label: "Aviso legal", href: "/aviso-legal" },
    { label: "Privacidad", href: "/privacidad" },
    { label: "Cookies", href: "/cookies" },
  ],

  footer: {
    copyright: `© ${new Date().getFullYear()} Bar La Esquina. Todos los derechos reservados.`,
    credit: "Digital experience by WAC DS",
  },
};

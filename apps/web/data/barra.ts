// apps/web/data/barra.ts

import type { DemoConfig } from "@/data/types";

/**
 * Bar La Esquina Business · bar de barrio en Embajadores.
 * La carta es digital. La mesa se reserva contra el API público.
 */

export const barraHeroImage = "/images/barra/team/rafa-soler.jpg";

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

export type BarraDish = {
  id: string;
  name: string;
  description: string;
  price: string;
  allergens: readonly BarraAllergenId[];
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
    image: string;
  };
  match: {
    competition: string;
    home: string;
    away: string;
    kickoff: string;
    channel: string;
  };
};

export const barraMenuDia: BarraMenuDia = {
  label: "Menú del día",
  service: "Lunes a viernes · 13:00 — 16:00",
  price: "14,50 €",
  primero: "Lentejas de la casa",
  segundo: "Merluza en adobo",
  postre: "Flan o fruta del tiempo",
  bebida: "Caña, vino de la casa o refresco",
  note: "El pan va incluido. La mesa se reserva; el menú se pide al sentarse.",
};

export const barraHoy: BarraHoy = {
  label: "Hoy en La Esquina",
  hours: "12:00 — 00:30",
  hoursNote: "Hoy cerramos un poco más tarde: hay partido.",
  kitchen: "Cocina hasta las 23:30",
  tapa: {
    name: "Tortilla de patata",
    description: "Con cebolla, hecha esta mañana. Se acaba cuando se acaba.",
    price: "3,50 €",
    image: "/images/barra/tortilla.jpg",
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
): BarraDish {
  return {
    id,
    name,
    description,
    price,
    allergens,
    image: `/images/barra/${id}.jpg`,
  };
}

export const barraMenu: readonly BarraCategory[] = [
  {
    id: "tapas",
    label: "Tapas y raciones",
    dishes: [
      dish("aceitunas", "Aceitunas aliñadas", "Verdes, con naranja y un poco de comino.", "3,00 €", ["sulfitos"]),
      dish("altramuces", "Altramuces", "Del bote de la barra. Salen con la caña.", "3,00 €", ["altramuces"]),
      dish("bravas", "Patatas bravas", "Patata gruesa y salsa brava. La alioli, si la pides.", "5,50 €", []),
      dish("padron", "Pimientos de Padrón", "Unos pican y otros no. Como siempre.", "6,50 €", []),
      dish("pan-tomate", "Pan con tomate", "Pan de barra, tomate rallado y aceite.", "3,50 €", ["gluten"]),
      dish("boquerones", "Boquerones en vinagre", "Con ajo y perejil. Pide pan.", "7,00 €", ["pescado", "sulfitos"]),
      dish("tortilla", "Tortilla de patata", "Con cebolla. Se corta al momento.", "4,50 €", ["huevo"]),
      dish("croqueta", "Croqueta de jamón", "Cremosa, de jamón. Van de dos en dos.", "4,00 €", ["gluten", "lacteos", "huevo"]),
      dish("jamon", "Jamón ibérico", "De cebo, un plato para picar sin prisa.", "8,50 €", []),
      dish("gambas", "Gambas al ajillo", "Con guindilla. El pan luego no se perdona.", "9,50 €", ["crustaceos"]),
      dish("champinones", "Champiñones al ajillo", "Con jamón y perejil.", "6,50 €", []),
      dish("ensaladilla", "Ensaladilla rusa", "La de siempre, con su aceituna.", "5,50 €", ["huevo", "pescado", "mostaza"]),
      dish("huevos-rotos", "Huevos rotos con jamón", "Patata, huevo y jamón. Para compartir, o no.", "12,00 €", ["huevo"]),
      dish("calamares", "Calamares a la andaluza", "Rebozados, con limón. Recién hechos.", "11,50 €", ["gluten", "moluscos"]),
      dish("sepia", "Sepia a la plancha", "Con ajo y perejil. Punto justo.", "13,50 €", ["moluscos"]),
      dish("oreja", "Oreja a la plancha", "Crujiente, con sal gorda.", "10,50 €", []),
      dish("alitas", "Alitas al horno", "Con un toque dulce. Para la mesa del partido.", "9,50 €", ["soja"]),
      dish("quesos", "Tabla de quesos", "Manchego, cabra y uno azul. Con pan.", "14,00 €", ["lacteos", "gluten"]),
      dish("ensalada", "Ensalada de la casa", "Lechuga, tomate, atún, aceituna y un palito de apio.", "8,50 €", ["pescado", "apio", "mostaza"]),
      dish("bocata-calamares", "Bocata de calamares", "El de la esquina. Calamares y limón, nada más.", "7,50 €", ["gluten", "moluscos"]),
      dish("bocata-tortilla", "Bocata de tortilla", "Tortilla gruesa y pan crujiente.", "6,50 €", ["gluten", "huevo"]),
      dish("bocata-lomo", "Lomo con pimientos", "Lomo a la plancha y pimientos del piquillo.", "7,00 €", ["gluten"]),
      dish("bocata-bacon", "Bacon y queso", "Bacon, queso y un poco de tomate.", "7,00 €", ["gluten", "lacteos"]),
      dish("serranito", "Serranito", "Lomo, jamón serrano y pimiento, en pan con sésamo.", "8,00 €", ["gluten", "sesamo"]),
      dish("bocata-vegetal", "Vegetal", "Lechuga, tomate, queso y atún.", "6,50 €", ["gluten", "lacteos", "pescado"]),
    ],
  },
  {
    id: "menu-dia",
    label: "Menú del día",
    dishes: [
      {
        id: "menu-completo",
        name: "Menú del día",
        description:
          "Lentejas de la casa, merluza en adobo, flan o fruta, y caña, vino o refresco. El pan va incluido.",
        price: "14,50 €",
        allergens: ["gluten", "pescado", "huevo", "lacteos", "sulfitos"],
        image: "/images/barra/flan.jpg",
      },
      dish("tortilla", "Tortilla de patata", "La tapa de hoy, si el menú no te llena.", "4,50 €", ["huevo"]),
      dish("flan", "Flan de la casa", "De huevo, con su caramelo. También fuera de menú.", "4,50 €", ["huevo", "lacteos"]),
      dish("fruta", "Fruta del tiempo", "Lo que haya: manzana, naranja o plátano.", "3,50 €", []),
    ],
  },
  {
    id: "bebidas",
    label: "Cañas y vinos",
    dishes: [
      dish("cana", "Caña", "Bien tirada. Mahou, o la que toque esa semana.", "2,50 €", ["gluten"]),
      dish("cana-doble", "Caña doble", "La misma, un poco más generosa.", "3,50 €", ["gluten"]),
      dish("tercio", "Tercio", "Botellín frío.", "3,00 €", ["gluten"]),
      dish("jarra", "Jarra", "Medio litro para la mesa.", "5,50 €", ["gluten"]),
      dish("clara", "Clara", "Con limón, si no dices otra cosa.", "2,80 €", ["gluten"]),
      dish("cana-singluten", "Caña sin gluten", "La tenemos. Pregunta cuál hay hoy.", "3,00 €", []),
      dish("tostada", "Tostada", "Más cuerpo y menos frío.", "3,00 €", ["gluten"]),
      dish("sin-alcohol", "Cerveza sin alcohol", "Para quien conduce.", "2,80 €", ["gluten"]),
      dish("tinto-casa", "Tinto de la casa", "Copa. El de la semana, honesto.", "3,00 €", ["sulfitos"]),
      dish("blanco-casa", "Blanco de la casa", "Frío, de la casa.", "3,00 €", ["sulfitos"]),
      dish("rosado", "Rosado", "Copa, si apetece algo más ligero.", "3,00 €", ["sulfitos"]),
      dish("rioja", "Rioja crianza", "En copa.", "3,80 €", ["sulfitos"]),
      dish("rueda", "Rueda", "Verdejo, en copa.", "3,50 €", ["sulfitos"]),
      dish("vermut", "Vermut de grifo", "Con naranja y aceituna.", "3,50 €", ["sulfitos"]),
      dish("cola", "Coca-Cola", "Botellín.", "2,60 €", []),
      dish("agua", "Agua mineral", "Medio litro, con gas o sin gas.", "2,00 €", []),
      dish("solo", "Café solo", "Corto, de la máquina de la barra.", "1,50 €", []),
      dish("cortado", "Cortado", "Un hilo de leche. También con desnatada.", "1,70 €", ["lacteos"]),
    ],
  },
  {
    id: "postres",
    label: "Postres",
    dishes: [
      dish("flan", "Flan de la casa", "De huevo, con su caramelo.", "4,50 €", ["huevo", "lacteos"]),
      dish("arroz-leche", "Arroz con leche", "Con canela. Frío de la nevera.", "4,50 €", ["lacteos"]),
      dish("tarta-queso", "Tarta de queso", "Crema de queso, sin adornos.", "5,50 €", ["gluten", "lacteos", "huevo"]),
      dish("turron", "Turrón del barrio", "Un taco de Jijona, de la casa.", "5,00 €", ["gluten", "huevo", "frutos", "cacahuetes"]),
      dish("fruta", "Fruta del tiempo", "Lo que haya: manzana, naranja o plátano.", "3,50 €", []),
    ],
  },
];

export const barraZones = [
  {
    slug: "mesa-salon",
    name: "Mesa en Salón",
    detail: "Madera, azulejo y la tele si hay partido.",
  },
  {
    slug: "mesa-terraza",
    name: "Mesa en Terraza",
    detail: "En Embajadores, si el tiempo acompaña.",
  },
  {
    slug: "barra-tardeo",
    name: "Barra / Tardeo",
    detail: "Caña, tapa y el tardeo de siempre.",
  },
  {
    slug: "menu-grupo",
    name: "Menú del día / Grupo",
    detail: "Mediodía de cuchara, o mesa larga.",
  },
] as const;

export const barraConfig: DemoConfig = {
  slug: "barra",
  theme: "barra",
  brandSuffix: "Business",

  imageAlts: {
    hero: "Rafa Soler tira una caña en la barra de Bar La Esquina, con azulejo y latón al fondo",
    experience: "Barra y mesas de Bar La Esquina en Embajadores",
  },

  vocabulary: {
    service: "mesa",
    services: "mesas",
    serviceTitle: "Reserva",
  },

  header: {
    bookingCta: "Reservar mesa",
  },

  legal: {
    legalName: "[RAZÓN SOCIAL]",
    taxId: "[NIF / CIF]",
    address: "[DOMICILIO FISCAL / SOCIAL]",
    registry: "[DATOS REGISTRALES]",
    privacyEmail: "hola@barra.wacds.es",
    hostingProvider: "[PROVEEDOR DE HOSTING]",
    hostingCountry: "[PAÍS DEL HOSTING]",
    emailProvider: "[PROVEEDOR DE EMAIL]",
    retention: "[PLAZO DE CONSERVACIÓN]",
  },

  bookingExtraFields: [
    {
      id: "party",
      label: "Comensales",
      placeholder: "2",
      notesLabel: "Comensales",
    },
    {
      id: "zone",
      label: "Zona",
      placeholder: "Salón, terraza, barra o grupo",
      notesLabel: "Zona",
    },
  ],

  legalCopy: {
    noticeObject:
      "El sitio web tiene como finalidad ofrecer información sobre Bar La Esquina, la carta, el menú del día, los horarios, las reservas de mesa y otras cuestiones relacionadas con su actividad.",
    noticeClosing:
      "La mesa se confirma con la reserva. Si cambia el número de comensales, escríbenos antes del turno.",
    privacyClosing:
      "Tus datos se usan para confirmar la mesa y avisarte si hay algún cambio en el servicio.",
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
    eyebrow: "Reserva de mesa",
    titleLead: "Reserva tu",
    titleAccent: "mesa.",
    description:
      "Salón, terraza, barra o menú de grupo. Elige día y hora. Te confirmamos la mesa y te recordamos el turno.",
    backPrefix: "Volver a",
    steps: ["Zona", "Comensales", "Fecha", "Hora", "Tus datos"],
    stepHeadings: [
      "Paso 1 de 5",
      "Paso 2 de 5",
      "Paso 3 de 5",
      "Paso 4 de 5",
      "Paso 5 de 5",
    ],
    chooseServiceTitle: "Zona de la mesa",
    chooseServiceDescription:
      "La reserva se guarda sobre el servicio publicado en el bar.",
    loadingServices: "Preparando la reserva...",
    emptyServicesTitle: "La reserva online no está publicada",
    emptyServicesBody:
      "En este momento no hay un servicio de mesa habilitado para reservar.",
    changeService: "← Cambiar",
    chooseProfessionalTitle: "Barra",
    chooseProfessionalDescription: "El bar asigna quién recibe la reserva.",
    loadingProfessionals: "Preparando la barra...",
    emptyProfessionalsTitle: "Sin barra disponible",
    emptyProfessionalsBody:
      "No hay un profesional habilitado para recibir la reserva.",
    changeProfessional: "← Cambiar",
    dateTimeTitle: "Fecha y hora",
    withProfessional: "con",
    dateTimePrompt: "Elige el día y la hora de la mesa.",
    chooseDateLabel: "Elige fecha",
    chooseDateHint: "Selecciona el día de la mesa.",
    timesLabel: "Horas libres",
    slotSingular: "hora libre",
    slotPlural: "horas libres",
    selectDateTitle: "Selecciona una fecha",
    selectDateHint: "Las horas del bar aparecerán aquí.",
    loadingAvailability: "Consultando el libro...",
    emptyTimesTitle: "Sin horas en este día",
    emptyTimesHint: "Prueba otra zona o elige otro día.",
    selectTimeHint: "Selecciona una hora para continuar.",
    selectedTimeLabel: "Hora seleccionada",
    continueLabel: "Continuar",
    changeDateTime: "← Cambiar fecha u hora",
    previousMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    selectDay: "Selecciona un día",
    today: "Hoy",
    noDate: "Sin fecha seleccionada",
    customerTitle: "Tus datos",
    customerDescription:
      "Nombre y un teléfono o un email. Con eso confirmamos la mesa.",
    firstNameLabel: "Nombre *",
    lastNameLabel: "Apellidos",
    emailLabel: "Email",
    phoneLabel: "Teléfono",
    contactHint: "Con uno basta. Te enviamos la confirmación de la mesa.",
    notesLabel: "Notas para la barra",
    notesPlaceholder:
      "Opcional. Una celebración, una alergia o una silla para un bebé.",
    submitting: "Reservando mesa...",
    submit: "Confirmar mesa",
    summaryEyebrow: "Tu mesa",
    summaryProfessional: "Barra",
    summaryDate: "Fecha",
    summaryTime: "Hora",
    summaryDuration: "Duración",
    summaryPrice: "Precio",
    minuteShort: "min",
    minutes: "minutos",
    successEyebrow: "Mesa reservada",
    successTitle: "La mesa está anotada",
    successFallback: "Hemos registrado la reserva de tu mesa.",
    successService: "Reserva",
    successProfessional: "Barra",
    successDateTime: "Fecha y hora",
    successStatus: "Estado",
    successReference: "Referencia",
    appointmentRef: "Mesa #",
    manageCta: "Gestionar mi mesa",
    bookAnother: "Reservar otra mesa",
    errorLoadServices: "No se pudo preparar la reserva de mesa.",
    errorLoadProfessionals: "No se pudo preparar la barra.",
    errorLoadAvailabilityDate: "No se pudo consultar el libro para esa fecha.",
    errorLoadAvailability: "No se pudo consultar la disponibilidad.",
    errorMissingSelection:
      "Faltan datos de la mesa. Vuelve a elegir zona, fecha y hora.",
    errorFirstName: "Introduce tu nombre para continuar.",
    errorContact:
      "Introduce al menos un email o un teléfono para confirmar la mesa.",
    errorCreate: "No se pudo crear la reserva.",
    statuses: {
      CONFIRMED: "Confirmada",
      PENDING: "Pendiente de confirmación",
      COMPLETED: "Completada",
      CANCELLED: "Cancelada",
      NO_SHOW: "No asistió",
    },
  },

  manageBooking: {
    backToBooking: "← Volver a reservas",
    eyebrow: "Tu mesa",
    titleLead: "Gestiona tu",
    titleAccent: "mesa.",
    description:
      "Consulta la reserva y, cuando esté permitido, cambia la hora o cancela la mesa.",
    loading: "Recuperando tu mesa...",
    missingTitle: "No encontramos una reserva accesible",
    invalidTitle: "El acceso a esta mesa no está disponible",
    errorTitle: "No pudimos cargar tu reserva",
    invalidBody:
      "El enlace de gestión puede haber caducado, haber sido revocado o no corresponder a esta mesa. Por seguridad, no podemos mostrar otra reserva.",
    missingBody:
      "Para gestionar una mesa necesitas acceder desde su enlace privado o desde el navegador donde hiciste la reserva, siempre que la credencial siga vigente.",
    credentialNote:
      "Cada credencial permite acceder únicamente a la mesa para la que fue emitida.",
    bookCta: "Reservar una mesa",
    summaryEyebrow: "Tu mesa",
    withProfessional: "con",
    dateTimeLabel: "Fecha y hora",
    durationLabel: "Duración",
    minutes: "minutos",
    customerLabel: "A nombre de",
    referenceLabel: "Referencia",
    appointmentRef: "Mesa #",
    rescheduleEyebrow: "Cambiar hora",
    rescheduleTitle: "Cambiar fecha y hora",
    rescheduleBody:
      "Puedes elegir otro hueco del libro manteniendo la misma reserva.",
    rescheduleDisabled:
      "El cambio de hora online no está habilitado para este bar.",
    rescheduleClosed: "Esta mesa ya no puede cambiarse online.",
    rescheduleCta: "Cambiar horario",
    cancelEyebrow: "Cancelación",
    cancelTitle: "Cancelar la mesa",
    cancelBody: "La cancelación es definitiva. La mesa vuelve a quedar libre.",
    cancelDisabled: "La cancelación online no está habilitada.",
    cancelClosed: "Esta mesa ya no puede cancelarse online.",
    cancelCta: "Cancelar mesa",
    confirmCancelTitle: "¿Cancelar esta mesa?",
    confirmCancelBody: "Esta acción no se puede deshacer desde esta página.",
    cancelling: "Cancelando...",
    confirmCancel: "Sí, cancelar",
    back: "Volver",
    newDateEyebrow: "Nueva fecha",
    rescheduleFlowTitle: "Cambiar la hora de tu mesa",
    dateLabel: "Fecha",
    timesLabel: "Horarios",
    pickDateHint: "Selecciona una fecha para consultar el libro.",
    loadingAvailability: "Consultando...",
    emptyTimes: "No hay horas disponibles para esta fecha.",
    cancelChange: "Cancelar cambio",
    confirmNewTime: "Confirmar nueva hora",
    cancelledEyebrow: "Mesa cancelada",
    cancelledTitle: "Esta reserva ya no está activa",
    cancelledBody:
      "La mesa ha quedado libre. Si quieres volver, puedes reservar de nuevo.",
    backHomePrefix: "Volver a",
    bookAnother: "Reservar otra mesa",
    errorLoad: "No se pudo recuperar la reserva.",
    errorCredentialMismatch:
      "La credencial no corresponde a la mesa solicitada.",
    errorAvailabilityMismatch:
      "La disponibilidad recibida no corresponde a la selección.",
    errorAvailability: "No se pudo consultar la disponibilidad.",
    errorSession: "La sesión de gestión no corresponde a esta mesa.",
    errorCancel: "No se pudo cancelar la mesa.",
    errorRescheduleVerify:
      "El cambio se ha enviado, pero no se pudo verificar la información actualizada. Recarga la página antes de intentarlo de nuevo.",
    errorRescheduleMismatch: "La respuesta no corresponde a la mesa solicitada.",
    errorReschedule: "No se pudo cambiar la hora.",
    invalidDate: "Fecha no disponible",
    rescheduleRegionLabel: "Cambiar la hora de la mesa",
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
    tagline: "Cañas, tapas y reserva de mesa",
    description:
      "Bar de barrio en Embajadores. Cañas, tapas, menú del día y la tele del partido. La mesa se reserva online.",
    locationLabel: "Embajadores · Madrid",
    signature: {
      eyebrow: "La Esquina",
      title: "La barra de siempre.",
    },
  },

  seo: {
    siteName: "Bar La Esquina",
    defaultTitle: "Bar La Esquina · Reserva de mesa en Embajadores, Madrid",
    titleTemplate: "%s · Bar La Esquina",
    description:
      "Bar La Esquina, bar de barrio en Calle de Embajadores, 47, Madrid. Carta, menú del día, cañas y reserva de mesa online.",
    locale: "es_ES",
    language: "es",
    ogImage: "/images/barra/og.svg",
    category: "bar",
    keywords: [
      "Bar La Esquina",
      "bar de barrio",
      "tapas Madrid",
      "menú del día",
      "reserva de mesa",
      "Embajadores",
      "barra.wacds.es",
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
    hero: barraHeroImage,
    experience: "/images/barra/cana.jpg",
    openGraph: "/images/barra/og.svg",
    team: {
      "rafa-soler": "/images/barra/team/rafa-soler.jpg",
      "loli-amenabar": "/images/barra/team/loli-amenabar.jpg",
      "nico-herrera": "/images/barra/team/nico-herrera.jpg",
    },
  },

  navigation: [
    { label: "La carta", href: "/#carta" },
    { label: "Hoy", href: "/#hoy" },
    { label: "Equipo", href: "/#equipo" },
    { label: "Opiniones", href: "/#opiniones" },
    { label: "Contacto", href: "/#contacto" },
  ],

  hero: {
    eyebrow: "Embajadores · Madrid",
    title: "La mesa,",
    highlightedTitle: "en la barra de siempre.",
    description:
      "Cañas, tapas y menú del día en Calle de Embajadores, 47. Reserva salón, terraza, barra o grupo.",
    primaryCta: { label: "Reservar mesa", href: "/reservar" },
    secondaryCta: { label: "Ver la carta", href: "#carta" },
  },

  /**
   * 120 fotogramas. El scroll mueve el lienzo, como Salvia.
   * Si falta frame_0001.webp, la home mantiene el hero fotográfico.
   */
  scrollSequence: {
    basePath: "/images/barra/sequence",
    frameCount: 120,
    fileExtension: "webp",
    heightVh: 360,
    holdVh: 12,
  },

  stats: [
    { value: "12", label: "Mesas" },
    { value: "1", label: "Caña bien tirada" },
    { value: "14,50", unit: "€", label: "Menú del día" },
  ],

  philosophy: {
    eyebrow: "El bar",
    title: "La barra de siempre.",
    highlightedTitle: "La mesa, reservada.",
    description:
      "Se pide como toda la vida, al camarero. La web guarda la mesa y enseña la carta.",
  },

  servicesIntro: {
    eyebrow: "La reserva",
    title: "Cuatro formas de sentarse.",
    description:
      "Salón, terraza, barra o menú de grupo. El libro del bar abre de 12:00 a 00:30.",
    featuredLabel: "De la barra",
    cta: { label: "Reservar mesa", href: "/reservar" },
  },

  services: [
    {
      id: "mesa-salon",
      number: "01",
      name: "Mesa en Salón",
      description: "Madera, azulejo y la tele si hay partido.",
      duration: "90 min",
      price: "Según carta",
      category: "Salón",
      featured: true,
      bookingSlug: "mesa-salon",
      image: "/images/barra/huevos-rotos.jpg",
    },
    {
      id: "mesa-terraza",
      number: "02",
      name: "Mesa en Terraza",
      description: "En Embajadores, si el tiempo acompaña.",
      duration: "90 min",
      price: "Según carta",
      category: "Terraza",
      featured: true,
      bookingSlug: "mesa-terraza",
      image: "/images/barra/vermut.jpg",
    },
    {
      id: "barra-tardeo",
      number: "03",
      name: "Barra / Tardeo",
      description: "Caña, tapa y el tardeo de siempre.",
      duration: "60 min",
      price: "Según carta",
      category: "Barra",
      featured: true,
      bookingSlug: "barra-tardeo",
      image: "/images/barra/cana.jpg",
    },
    {
      id: "menu-grupo",
      number: "04",
      name: "Menú del día / Grupo",
      description: "Mediodía de cuchara, o mesa larga a partir de seis.",
      duration: "120 min",
      price: "14,50 €",
      category: "Grupo",
      featured: true,
      bookingSlug: "menu-grupo",
      image: "/images/barra/quesos.jpg",
    },
  ],

  experience: {
    eyebrow: "El bar",
    title: "Madera, latón y azulejo.",
    description:
      "Un bar de barrio con carta digital y reserva de mesa. Embajadores, la tele encendida si hay partido.",
    visualTitle: "La esquina de siempre.",
    visualDescription: "Calle de Embajadores, 47.",
    badge: "Barrio",
    note: "La reserva guarda la mesa. La carta se pide al llegar.",
  },

  benefits: [
    { id: "carta", label: "Carta digital" },
    { id: "menu", label: "Menú del día" },
    { id: "partido", label: "Partido en la tele" },
    { id: "reserva", label: "Reserva de mesa" },
  ],

  teamIntro: {
    eyebrow: "El equipo",
    title: "Quien está en la barra.",
    description:
      "Barra, cocina y sala. Tres oficios, el mismo ritmo: la caña fría y la mesa a tiempo.",
  },

  professionals: [
    {
      id: "rafa-soler",
      name: "Rafa Soler",
      role: "La barra",
      initials: "RS",
      description: "Tira las cañas, apunta el tardeo y recibe la barra reservada.",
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
      description: "Reparte salón y terraza, y cierra la mesa cuando toca.",
      specialties: ["Mesas", "Terraza", "Sala"],
      image: "/images/barra/team/nico-herrera.jpg",
    },
  ],

  reviewsIntro: {
    eyebrow: "La barra",
    title: "Lo que se dice en la mesa de al lado.",
    aside:
      "Ejemplos de demostración. En el bar, esto lo diría quien se toma la caña.",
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
    {
      id: "mario-s",
      author: "Mario S.",
      quote:
        "Reservamos terraza para cuatro. La mesa estaba puesta y la caña llegó al momento.",
      rating: 5,
    },
  ],

  contact: {
    phoneDisplay: "+34 910 448 217",
    phoneHref: "+34910448217",
    whatsappNumber: "34910448217",
    email: "hola@barra.wacds.es",
    addressLine1: "Calle de Embajadores, 47",
    addressLine2: "28012 Madrid",
    city: "Madrid",
    country: "España",
  },

  openingHours: [{ days: "Lunes — Domingo", hours: "12:00 — 00:30" }],

  contactSection: {
    eyebrow: "Mesa y contacto",
    title: "Reserva la mesa o pasa a la barra.",
    description:
      "Abrimos de 12:00 a 00:30. El menú del día sale de 13:00 a 16:00. Si vienes en grupo, reserva.",
    whatsappCta: { label: "Escribir por WhatsApp" },
    phoneCta: { label: "Llamar al bar" },
    phoneLabel: "Teléfono",
    emailLabel: "Email",
    addressLabel: "Dirección",
    hoursLabel: "Horario",
    directContactLabel: "Contacto directo",
    closingNote: "La reserva confirma la mesa. La carta se pide al sentarse.",
    guidanceTitle: "Grupos y el partido",
    guidanceBody:
      "A partir de seis, o si hay partido, reserva Menú del día / Grupo y déjanos el recado en las notas.",
    guidanceCta: "Reservar mesa",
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

  ownerPanel: {
    eyebrow: "El panel",
    title: "El libro, en la barra.",
    description:
      "Reservas, comensales y carta viven en el mismo panel. El bar ve el turno sin salir de La Esquina.",
    shots: [],
  },

  footer: {
    copyright: `© ${new Date().getFullYear()} Bar La Esquina. Todos los derechos reservados.`,
    credit: "Digital experience by WAC DS",
  },
};

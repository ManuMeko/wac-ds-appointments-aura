// apps/web/data/salvia.ts

import type { DemoConfig } from "@/data/types";

/**
 * Salvia · Cocina mediterránea y café de especialidad.
 * Misma forma que Aura y Motorline. La reserva de mesa usa el API público.
 */

export type SalviaMenuTag = "Vegano" | "Sin gluten";

export type SalviaMenuItem = {
  id: string;
  name: string;
  description: string;
  price: string;
  tags?: readonly SalviaMenuTag[];
  allergens?: readonly string[];
};

export type SalviaMenuCategory = {
  id: string;
  label: string;
  items: readonly SalviaMenuItem[];
};

export type SalviaChapter = {
  id: string;
  number: string;
  title: string;
  text: string;
};

export const salviaMenu: readonly SalviaMenuCategory[] = [
  {
    id: "desayunos",
    label: "Desayunos & Café",
    items: [
      {
        id: "tostada-tomate",
        name: "Tostada de tomate y AOVE",
        description: "Pan de masa madre, tomate rallado y aceite de la cosecha.",
        price: "4,50 €",
        tags: ["Vegano"],
        allergens: ["Gluten"],
      },
      {
        id: "huevos-plancha",
        name: "Huevos a la plancha",
        description: "Dos huevos, pan tostado y sal en escamas.",
        price: "8,50 €",
        allergens: ["Huevo", "Gluten"],
      },
      {
        id: "granola-pistacho",
        name: "Granola de pistacho",
        description: "Yogur de oveja, miel de romero y fruta de temporada.",
        price: "7,80 €",
        allergens: ["Lácteos", "Frutos secos"],
      },
      {
        id: "filtro",
        name: "Café de filtro",
        description: "Origen de la semana, en V60 o de batch.",
        price: "2,80 €",
        tags: ["Vegano", "Sin gluten"],
      },
      {
        id: "cortado",
        name: "Cortado",
        description: "Espresso y un hilo de leche.",
        price: "2,20 €",
        allergens: ["Lácteos"],
      },
      {
        id: "flat-white",
        name: "Flat white",
        description: "Doble espresso y leche texturizada. También con avena.",
        price: "3,40 €",
        allergens: ["Lácteos"],
      },
    ],
  },
  {
    id: "entrantes",
    label: "Entrantes",
    items: [
      {
        id: "burrata",
        name: "Burrata, tomate asado y albahaca",
        description: "Tomate de horno, albahaca y aceite de oliva.",
        price: "14 €",
        allergens: ["Lácteos"],
      },
      {
        id: "croquetas",
        name: "Croquetas de jamón ibérico",
        description: "Cuatro piezas, bechamel ligera y jamón de bellota.",
        price: "12 €",
        allergens: ["Gluten", "Lácteos", "Huevo"],
      },
      {
        id: "hinojo",
        name: "Hinojo, naranja y aceituna",
        description: "Ensalada fría, cítrico y oliva arbequina.",
        price: "11 €",
        tags: ["Vegano", "Sin gluten"],
      },
      {
        id: "tartar-atun",
        name: "Tartar de atún rojo",
        description: "Cítricos, sésamo y aceite de oliva.",
        price: "16 €",
        tags: ["Sin gluten"],
        allergens: ["Pescado", "Sésamo"],
      },
      {
        id: "hummus-habas",
        name: "Hummus de habas",
        description: "Pan de cristal, limón y comino.",
        price: "9,50 €",
        tags: ["Vegano"],
        allergens: ["Gluten"],
      },
    ],
  },
  {
    id: "principales",
    label: "Principales",
    items: [
      {
        id: "arroz-marisco",
        name: "Arroz de marisco",
        description: "Caldo corto, gambas y almejas. Para compartir o no.",
        price: "22 €",
        tags: ["Sin gluten"],
        allergens: ["Crustáceos", "Moluscos"],
      },
      {
        id: "lubina",
        name: "Lubina a la brasa",
        description: "Hinojo, limón y aceite. Piel crujiente.",
        price: "24 €",
        tags: ["Sin gluten"],
        allergens: ["Pescado"],
      },
      {
        id: "pollo",
        name: "Pollo de corral",
        description: "Ajo negro, patata asada y hierbas.",
        price: "19 €",
        tags: ["Sin gluten"],
      },
      {
        id: "gnocchi",
        name: "Gnocchi de ricotta",
        description: "Guisantes, menta y mantequilla noisette.",
        price: "17 €",
        allergens: ["Gluten", "Lácteos", "Huevo"],
      },
      {
        id: "berenjena",
        name: "Berenjena asada",
        description: "Tahini, granada y hierbabuena.",
        price: "16 €",
        tags: ["Vegano", "Sin gluten"],
        allergens: ["Sésamo"],
      },
    ],
  },
  {
    id: "postres",
    label: "Postres",
    items: [
      {
        id: "tarta-queso",
        name: "Tarta de queso y miel",
        description: "Horneada, con miel de azahar.",
        price: "8 €",
        allergens: ["Lácteos", "Huevo", "Gluten"],
      },
      {
        id: "olive-oil-cake",
        name: "Olive oil cake",
        description: "Bizcocho de aceite y cítricos confitados.",
        price: "7,50 €",
        allergens: ["Gluten", "Huevo"],
      },
      {
        id: "helado",
        name: "Helado de vainilla y aceite",
        description: "Vainilla, un hilo de AOVE y sal.",
        price: "6,50 €",
        tags: ["Sin gluten"],
        allergens: ["Lácteos", "Huevo"],
      },
      {
        id: "fruta",
        name: "Fruta de temporada",
        description: "Lo que haya esa mañana, sin más.",
        price: "6 €",
        tags: ["Vegano", "Sin gluten"],
      },
    ],
  },
  {
    id: "bebidas",
    label: "Bebidas",
    items: [
      {
        id: "vino-casa",
        name: "Vino de la casa",
        description: "Copa. Blanco o tinto del Mediterráneo, según el día.",
        price: "4,50 €",
        tags: ["Vegano"],
        allergens: ["Sulfitos"],
      },
      {
        id: "vermut",
        name: "Vermut de grifo",
        description: "Con naranja y aceituna.",
        price: "4 €",
        allergens: ["Sulfitos"],
      },
      {
        id: "agua",
        name: "Agua con gas",
        description: "Botella de 50 cl.",
        price: "3 €",
        tags: ["Vegano", "Sin gluten"],
      },
      {
        id: "kombucha",
        name: "Kombucha de jengibre",
        description: "Fermentada en casa, poco dulce.",
        price: "4,20 €",
        tags: ["Vegano", "Sin gluten"],
      },
      {
        id: "zumo",
        name: "Zumo de naranja",
        description: "Exprimido al momento.",
        price: "3,80 €",
        tags: ["Vegano", "Sin gluten"],
      },
    ],
  },
];

export const salviaChapters: readonly SalviaChapter[] = [
  {
    id: "espacio",
    number: "01",
    title: "El Espacio",
    text: "Piedra, lino y una mesa larga junto a la ventana. La luz entra antes que el servicio.",
  },
  {
    id: "cocina",
    number: "02",
    title: "La Cocina",
    text: "Fuego, aceite y producto de temporada. El pase sale cuando el plato está, no cuando el reloj lo pide.",
  },
  {
    id: "cafe",
    number: "03",
    title: "El Café",
    text: "Un origen a la semana, molido al momento. El mismo cuidado que en el fuego, en una taza.",
  },
  {
    id: "sobremesa",
    number: "04",
    title: "La Sobremesa",
    text: "La mesa no se levanta con el postre. Aquí el tiempo de después también forma parte de la comida.",
  },
];

export const salviaConfig: DemoConfig = {
  slug: "salvia",
  theme: "salvia",
  brandSuffix: "Cocina",

  imageAlts: {
    hero: "Comedor de Salvia con luz de mañana, mesas de lino y la barra de café al fondo",
    experience: "Cocina y sala de Salvia a lo largo del servicio",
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
    privacyEmail: "hola@salvia.wacds.es",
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
      id: "shift",
      label: "Turno",
      placeholder: "Comida o cena",
      notesLabel: "Turno",
    },
    {
      id: "zone",
      label: "Zona",
      placeholder: "Sala o terraza",
      notesLabel: "Zona",
    },
  ],

  legalCopy: {
    noticeObject:
      "El sitio web tiene como finalidad ofrecer información sobre Salvia, su cocina, la carta, los horarios, las reservas de mesa y otras cuestiones relacionadas con su actividad.",
    noticeClosing:
      "La mesa se confirma con la reserva. Si cambia el número de comensales, escríbenos antes del turno.",
    privacyClosing:
      "Tus datos se usan para confirmar la mesa y avisarte si hay algún cambio en el servicio.",
    demoNotices: {
      legal:
        "Salvia es un restaurante ficticio utilizado como demostración del Modelo 01 · Appointments de WAC DS. Los datos jurídicos que aparecen entre corchetes deben sustituirse por los datos reales del titular antes de publicar este proyecto para un cliente.",
      privacy:
        "Salvia es un restaurante ficticio utilizado como demostración comercial. Los datos jurídicos indicados entre corchetes deben sustituirse por los datos reales del responsable del tratamiento antes de publicar esta web para un cliente.",
      cookies:
        "Salvia es un restaurante ficticio utilizado como demostración del Modelo 01 · Appointments de WAC DS. Esta política deberá adaptarse a las cookies, proveedores y servicios realmente utilizados por cada cliente antes de publicar la web.",
    },
  },

  booking: {
    eyebrow: "Reserva de mesa",
    titleLead: "Reserva tu",
    titleAccent: "mesa.",
    description:
      "Comensales, fecha, turno de comida o cena, y sala o terraza. Te confirmamos la mesa antes de que llegues.",
    backPrefix: "Volver a",
    steps: ["Comensales", "Fecha", "Turno", "Zona", "Tus datos"],
    stepHeadings: [
      "Paso 1 de 5",
      "Paso 2 de 5",
      "Paso 3 de 5",
      "Paso 4 de 5",
      "Paso 5 de 5",
    ],
    chooseServiceTitle: "Reserva de mesa",
    chooseServiceDescription:
      "La mesa se guarda sobre el servicio de reserva publicado en el negocio.",
    loadingServices: "Preparando la reserva...",
    emptyServicesTitle: "La reserva online no está publicada",
    emptyServicesBody:
      "En este momento no hay un servicio de mesa habilitado para reservar.",
    changeService: "← Cambiar",
    chooseProfessionalTitle: "Sala",
    chooseProfessionalDescription: "La casa asigna la recepción de la reserva.",
    loadingProfessionals: "Preparando la sala...",
    emptyProfessionalsTitle: "Sin sala disponible",
    emptyProfessionalsBody:
      "No hay un profesional habilitado para recibir la reserva.",
    changeProfessional: "← Cambiar",
    dateTimeTitle: "Fecha y turno",
    withProfessional: "con",
    dateTimePrompt: "Elige el día y el turno de comida o cena.",
    chooseDateLabel: "Elige fecha",
    chooseDateHint: "Selecciona el día de la mesa.",
    timesLabel: "Horas del turno",
    slotSingular: "hora libre",
    slotPlural: "horas libres",
    selectDateTitle: "Selecciona una fecha",
    selectDateHint: "Las horas del turno aparecerán aquí.",
    loadingAvailability: "Consultando el libro...",
    emptyTimesTitle: "Sin horas en este turno",
    emptyTimesHint: "Prueba el otro turno o elige otro día.",
    selectTimeHint: "Selecciona una hora para continuar.",
    selectedTimeLabel: "Hora seleccionada",
    continueLabel: "Continuar",
    changeDateTime: "← Cambiar fecha o turno",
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
    notesLabel: "Notas para la sala",
    notesPlaceholder:
      "Opcional. Una celebración, una alergia o una silla para un bebé.",
    submitting: "Reservando mesa...",
    submit: "Confirmar mesa",
    summaryEyebrow: "Tu mesa",
    summaryProfessional: "Sala",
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
    successProfessional: "Sala",
    successDateTime: "Fecha y hora",
    successStatus: "Estado",
    successReference: "Referencia",
    appointmentRef: "Mesa #",
    manageCta: "Gestionar mi mesa",
    bookAnother: "Reservar otra mesa",
    errorLoadServices: "No se pudo preparar la reserva de mesa.",
    errorLoadProfessionals: "No se pudo preparar la sala.",
    errorLoadAvailabilityDate: "No se pudo consultar el libro para esa fecha.",
    errorLoadAvailability: "No se pudo consultar la disponibilidad.",
    errorMissingSelection:
      "Faltan datos de la mesa. Vuelve a elegir fecha, turno y zona.",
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
      "El cambio de hora online no está habilitado para este restaurante.",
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
      "Salvia es un restaurante ficticio utilizado como demostración del Modelo 01 · Appointments de WAC DS.",
  },

  brand: {
    name: "Salvia",
    shortName: "Salvia",
    monogram: "S",
    tagline: "Cocina mediterránea & café de especialidad",
    description:
      "Cocina mediterránea y café de especialidad. Mesas a la luz, producto de temporada y sobremesa larga.",
    locationLabel: "Madrid · España",
    signature: {
      eyebrow: "Salvia",
      title: "La mesa, a la luz del día.",
    },
  },

  seo: {
    siteName: "Salvia",
    defaultTitle: "Salvia · Cocina mediterránea y café de especialidad",
    titleTemplate: "%s · Salvia",
    description:
      "Salvia, cocina mediterránea y café de especialidad en Madrid. Carta, experiencia y reserva de mesa online.",
    locale: "es_ES",
    language: "es",
    ogImage: "/images/salvia/og.svg",
    category: "restaurant",
    keywords: [
      "Salvia",
      "cocina mediterránea",
      "café de especialidad",
      "restaurante Madrid",
      "reserva de mesa",
      "carta",
      "salvia.wacds.es",
    ],
    themeColor: "#F7F4EE",
    backgroundColor: "#F7F4EE",
    schemaType: ["Restaurant", "CafeOrCoffeeShop"],
    priceRange: "€€",
    areaServed: "Madrid",
    geo: {
      latitude: 40.4168,
      longitude: -3.7038,
    },
    robots: {
      index: false,
      follow: false,
    },
  },

  assets: {
    hero: "/images/salvia/og.svg",
    experience: "/images/salvia/og.svg",
    openGraph: "/images/salvia/og.svg",
    team: {},
  },

  navigation: [
    { label: "La carta", href: "/#carta" },
    { label: "Experiencia", href: "/#experiencia" },
    { label: "Equipo", href: "/#equipo" },
    { label: "Opiniones", href: "/#opiniones" },
    { label: "Contacto", href: "/#contacto" },
  ],

  hero: {
    eyebrow: "Madrid · Cocina mediterránea",
    title: "La mesa,",
    highlightedTitle: "a la luz del día.",
    description:
      "Cocina mediterránea y café de especialidad. Producto de temporada, una barra corta y tiempo para quedarse.",
    primaryCta: { label: "Reservar mesa", href: "/reservar" },
    secondaryCta: { label: "Ver la carta", href: "#carta" },
  },

  /**
   * 120 fotogramas, 12 s. El scroll mueve el lienzo, como Defiéndeme.
   * El vídeo queda para el acceso negocio. Si falta frame_0001.webp,
   * la home mantiene el hero de vídeo.
   */
  scrollSequence: {
    basePath: "/images/salvia/sequence",
    frameCount: 120,
    fileExtension: "webp",
    video: "/videos/salvia-hero.mp4",
    heightVh: 360,
    holdVh: 12,
  },

  stats: [
    { value: "2", label: "Turnos al día" },
    { value: "48", label: "Cubiertos" },
    { value: "1", label: "Origen de café por semana" },
    { value: "4", label: "Capítulos en la sala" },
  ],

  philosophy: {
    eyebrow: "La casa",
    title: "Poco en la carta.",
    highlightedTitle: "Mucho en el plato.",
    description:
      "Cocinamos lo que llega bien esa semana. El café se trata con el mismo criterio: un origen, bien extraído, sin carta infinita.",
  },

  servicesIntro: {
    eyebrow: "La carta",
    title: "Lo que hay hoy.",
    description:
      "Desayuno, mediodía y noche. Precios de carta, para ver el modelo con un restaurante real.",
    featuredLabel: "De la casa",
    cta: { label: "Reservar mesa", href: "/reservar" },
  },

  services: [
    {
      id: "reserva-mesa",
      number: "01",
      name: "Reserva de mesa",
      description: "Comida o cena, en sala o terraza.",
      duration: "90 min",
      price: "Según carta",
      category: "Mesa",
      featured: true,
      bookingSlug: "reserva-mesa",
    },
  ],

  experience: {
    eyebrow: "La experiencia",
    title: "Del café a la sobremesa.",
    description:
      "Cuatro momentos de la casa, en el mismo recorrido: el espacio, la cocina, el café y el tiempo de después.",
    visualTitle: "La sala, en cuatro tiempos.",
    visualDescription: "Diecisiete segundos de servicio, leídos con el scroll.",
    badge: "17 s",
    note: "La reserva guarda la mesa. La carta se pide al llegar.",
  },

  benefits: [
    { id: "producto", label: "Producto de temporada" },
    { id: "cafe", label: "Café de especialidad" },
    { id: "sala", label: "Sala y terraza" },
    { id: "sobremesa", label: "Sobremesa sin prisa" },
  ],

  teamIntro: {
    eyebrow: "La casa",
    title: "Quien cocina y quien recibe.",
    description:
      "Cocina, café y sala. Tres oficios, el mismo ritmo: explicar el plato y dejar la mesa en paz.",
  },

  professionals: [
    {
      id: "ines-valls",
      name: "Inés Valls",
      role: "Cocina",
      initials: "IV",
      description:
        "Lleva el fuego y la carta corta. Compra por la mañana y decide el pase según lo que ha llegado.",
      specialties: ["Mediterráneo", "Fuego", "Temporada"],
    },
    {
      id: "marc-soler",
      name: "Marc Soler",
      role: "Café",
      initials: "MS",
      description:
        "Elige el origen de la semana y ajusta la extracción. El filtro de la mañana y el espresso del mediodía.",
      specialties: ["Filtro", "Espresso", "Origen"],
    },
    {
      id: "nuria-bel",
      name: "Nuria Bel",
      role: "Sala",
      initials: "NB",
      description:
        "Recibe la reserva, reparte la sala y la terraza, y se queda en la sobremesa si hace falta.",
      specialties: ["Reservas", "Sala", "Terraza"],
    },
  ],

  reviewsIntro: {
    eyebrow: "Opiniones",
    title: "Lo que se queda es la sobremesa.",
    aside:
      "Ejemplos de demostración. En el restaurante, estas notas serían de quien se sentó a la mesa.",
  },

  reviews: [
    {
      id: "clara-m",
      author: "Clara M.",
      quote:
        "Pedimos la lubina y nos quedamos al café. La sala no nos apuró cuando el comedor ya se vaciaba.",
      rating: 5,
    },
    {
      id: "hugo-r",
      author: "Hugo R.",
      quote:
        "El filtro de la mañana estaba limpio, sin amargor. La tostada de tomate, con un aceite que se nota.",
      rating: 5,
    },
    {
      id: "leire-a",
      author: "Leire A.",
      quote:
        "Terraza en la cena, cuatro comensales, y el arroz llegó caliente. La reserva online coincidió con la mesa.",
      rating: 5,
    },
    {
      id: "pau-d",
      author: "Pau D.",
      quote:
        "Carta corta, todo con sentido. La berenjena y el vino de la casa fueron suficientes.",
      rating: 5,
    },
  ],

  contact: {
    phoneDisplay: "+34 910 120 412",
    phoneHref: "+34910120412",
    whatsappNumber: "34910120412",
    email: "hola@salvia.wacds.es",
    addressLine1: "Calle del Olivo, 12",
    addressLine2: "28012 Madrid",
    city: "Madrid",
    country: "España",
  },

  openingHours: [
    { days: "Lunes — Viernes", hours: "8:30 — 23:30" },
    { days: "Sábado", hours: "9:30 — 23:30" },
    { days: "Domingo", hours: "9:30 — 16:30" },
  ],

  contactSection: {
    eyebrow: "Mesa y contacto",
    title: "Reserva la mesa o pasa a desayunar.",
    description:
      "Comida de 13:00 a 16:00. Cena de 20:00 a 23:00. El café abre con la casa. Si vienes en grupo, reserva.",
    whatsappCta: { label: "Escribir por WhatsApp" },
    phoneCta: { label: "Llamar a la sala" },
    phoneLabel: "Teléfono",
    emailLabel: "Email",
    addressLabel: "Dirección",
    hoursLabel: "Horario",
    directContactLabel: "Contacto directo",
    closingNote:
      "La reserva confirma la mesa. La carta se pide al sentarse.",
    guidanceTitle: "Grupos y celebraciones",
    guidanceBody:
      "A partir de ocho comensales, cuéntanos el motivo y si preferís sala o terraza. Os confirmamos por teléfono.",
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
    title: "El libro, en la casa.",
    description:
      "Reservas, comensales y carta viven en el mismo panel. La sala ve el turno sin salir de Salvia.",
    shots: [],
  },

  footer: {
    copyright: `© ${new Date().getFullYear()} Salvia. Todos los derechos reservados.`,
    credit: "Digital experience by WAC DS",
  },
};

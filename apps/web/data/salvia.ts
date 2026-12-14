// apps/web/data/salvia.ts

import type { DemoConfig, Service } from "@/data/types";

/**
 * Salvia · Cocina mediterránea de temporada y café de especialidad.
 * Misma forma que Aura y Motorline. La mesa se pide en #contacto:
 * teléfono, WhatsApp y un formulario que no sale del navegador.
 */

export type SalviaMenuTag = "Vegano" | "Sin gluten";

export type SalviaMenuItem = {
  id: string;
  name: string;
  description: string;
  price: string;
  tags?: readonly SalviaMenuTag[];
  highlight?: "De temporada" | "De la casa";
};

export type SalviaMenuCategory = {
  id: string;
  label: string;
  items: readonly SalviaMenuItem[];
};

export const salviaHeroVideo = "/videos/salvia-hero.mp4";

/** Still from the hero film. The dining room, not a second video. */
export const salviaCasaImage = "/images/salvia/casa.jpg";

export const salviaMenu: readonly SalviaMenuCategory[] = [
  {
    id: "desayunos",
    label: "Desayunos & café",
    items: [
      {
        id: "tostada-tomate",
        name: "Tostada de tomate y AOVE",
        description: "Pan de masa madre, tomate rallado y aceite de la cosecha.",
        price: "4,50 €",
        tags: ["Vegano"],
        highlight: "De la casa",
      },
      {
        id: "huevos-plancha",
        name: "Huevos a la plancha",
        description: "Dos huevos, pan tostado y sal en escamas.",
        price: "8,50 €",
      },
      {
        id: "granola-pistacho",
        name: "Granola de pistacho",
        description: "Yogur de oveja, miel de romero y fruta de temporada.",
        price: "7,80 €",
      },
      {
        id: "filtro",
        name: "Café de filtro",
        description: "Origen de la semana, en V60 o de batch.",
        price: "2,80 €",
        tags: ["Vegano", "Sin gluten"],
        highlight: "De temporada",
      },
      {
        id: "cortado",
        name: "Cortado",
        description: "Espresso y un hilo de leche.",
        price: "2,20 €",
      },
      {
        id: "flat-white",
        name: "Flat white",
        description: "Doble espresso y leche texturizada. También con avena.",
        price: "3,40 €",
      },
    ],
  },
  {
    id: "temporada",
    label: "Platos de temporada",
    items: [
      {
        id: "burrata",
        name: "Burrata, tomate asado y albahaca",
        description: "Tomate de horno, albahaca y aceite de oliva.",
        price: "14 €",
        highlight: "De la casa",
      },
      {
        id: "hinojo",
        name: "Hinojo, naranja y aceituna",
        description: "Ensalada fría, cítrico y oliva arbequina.",
        price: "11 €",
        tags: ["Vegano", "Sin gluten"],
        highlight: "De temporada",
      },
      {
        id: "lubina",
        name: "Lubina a la brasa",
        description: "Hinojo, limón y aceite. Piel crujiente.",
        price: "24 €",
        tags: ["Sin gluten"],
        highlight: "De la casa",
      },
      {
        id: "berenjena",
        name: "Berenjena asada",
        description: "Tahini, granada y hierbabuena.",
        price: "16 €",
        tags: ["Vegano", "Sin gluten"],
        highlight: "De temporada",
      },
      {
        id: "arroz-marisco",
        name: "Arroz de marisco",
        description: "Caldo corto, gambas y almejas. Para compartir o no.",
        price: "22 €",
        tags: ["Sin gluten"],
      },
      {
        id: "fruta",
        name: "Fruta de temporada",
        description: "Lo que haya esa mañana, sin más.",
        price: "6 €",
        tags: ["Vegano", "Sin gluten"],
        highlight: "De temporada",
      },
    ],
  },
  {
    id: "bodega",
    label: "Bebidas / bodega",
    items: [
      {
        id: "vino-casa",
        name: "Vino de la casa",
        description: "Copa. Blanco o tinto del Mediterráneo, según el día.",
        price: "4,50 €",
        tags: ["Vegano"],
        highlight: "De la casa",
      },
      {
        id: "vermut",
        name: "Vermut de grifo",
        description: "Con naranja y aceituna.",
        price: "4 €",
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
        highlight: "De temporada",
      },
    ],
  },
];

const salviaServices: Service[] = salviaMenu.flatMap((category, categoryIndex) =>
  category.items.map((item, index) => ({
    id: item.id,
    number: String(categoryIndex * 10 + index + 1).padStart(2, "0"),
    name: item.name,
    description: item.description,
    duration: category.label,
    price: item.price,
    category: category.label,
    featured: item.highlight === "De temporada",
  })),
);

export const salviaConfig: DemoConfig = {
  slug: "salvia",
  theme: "salvia",
  brandSuffix: "Cocina",

  imageAlts: {
    hero: "Comedor de Salvia con luz de mañana, mesas de lino y la barra de café al fondo",
    experience:
      "Sala de Salvia en servicio, con piedra clara, lino y la luz de la ventana",
  },

  vocabulary: {
    service: "mesa",
    services: "mesas",
    serviceTitle: "Mesa",
  },

  header: {
    bookingCta: "Pedir mesa",
  },

  legal: {
    legalName: "[RAZÓN SOCIAL]",
    taxId: "[NIF / CIF]",
    address: "[DOMICILIO FISCAL / SOCIAL]",
    registry: "[DATOS REGISTRALES]",
    privacyEmail: "hola@salvia.demo",
    hostingProvider: "[PROVEEDOR DE HOSTING]",
    hostingCountry: "[PAÍS DEL HOSTING]",
    emailProvider: "[PROVEEDOR DE EMAIL]",
    retention: "[PLAZO DE CONSERVACIÓN]",
  },

  bookingExtraFields: [],

  legalCopy: {
    noticeObject:
      "El sitio web tiene como finalidad ofrecer información sobre Salvia, su cocina de temporada, el café, la carta, los horarios y la petición de mesa.",
    noticeClosing:
      "La mesa se confirma por teléfono o WhatsApp. Esta demo no guarda la petición en un servidor.",
    privacyClosing:
      "Si escribes o llamas, tus datos se usan solo para confirmar la mesa.",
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
    eyebrow: "Petición de mesa",
    titleLead: "Pide tu",
    titleAccent: "mesa.",
    description:
      "En Essentials la mesa se pide desde el contacto. No hay reserva online.",
    backPrefix: "Volver a",
    steps: ["Comensales", "Turno", "Tus datos"],
    stepHeadings: ["Paso 1 de 3", "Paso 2 de 3", "Paso 3 de 3"],
    chooseServiceTitle: "Mesa",
    chooseServiceDescription: "La petición se deja en el contacto de la casa.",
    loadingServices: "Preparando la carta...",
    emptyServicesTitle: "La carta no está publicada",
    emptyServicesBody: "En este momento no hay platos para mostrar.",
    changeService: "← Cambiar",
    chooseProfessionalTitle: "Sala",
    chooseProfessionalDescription: "La casa recibe la petición.",
    loadingProfessionals: "Preparando la sala...",
    emptyProfessionalsTitle: "Sin sala",
    emptyProfessionalsBody: "No hay un servicio de sala publicado.",
    changeProfessional: "← Cambiar",
    dateTimeTitle: "Día y turno",
    withProfessional: "con",
    dateTimePrompt: "Indica el día y si vienes a comer o a cenar.",
    chooseDateLabel: "Elige fecha",
    chooseDateHint: "Selecciona el día de la mesa.",
    timesLabel: "Turno",
    slotSingular: "turno",
    slotPlural: "turnos",
    selectDateTitle: "Selecciona una fecha",
    selectDateHint: "El turno se confirma con la sala.",
    loadingAvailability: "Consultando...",
    emptyTimesTitle: "Sin turno",
    emptyTimesHint: "Escríbenos y te proponemos otro día.",
    selectTimeHint: "Selecciona un turno para continuar.",
    selectedTimeLabel: "Turno",
    continueLabel: "Continuar",
    changeDateTime: "← Cambiar día o turno",
    previousMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    selectDay: "Selecciona un día",
    today: "Hoy",
    noDate: "Sin fecha",
    customerTitle: "Tus datos",
    customerDescription: "Nombre y un teléfono. Con eso la sala puede confirmar.",
    firstNameLabel: "Nombre *",
    lastNameLabel: "Apellidos",
    emailLabel: "Email",
    phoneLabel: "Teléfono",
    contactHint: "Con un teléfono basta.",
    notesLabel: "Notas para la sala",
    notesPlaceholder: "Opcional. Una celebración, una alergia o una silla para un bebé.",
    submitting: "Anotando...",
    submit: "Pedir mesa",
    summaryEyebrow: "Tu mesa",
    summaryProfessional: "Sala",
    summaryDate: "Fecha",
    summaryTime: "Turno",
    summaryDuration: "Duración",
    summaryPrice: "Precio",
    minuteShort: "min",
    minutes: "minutos",
    successEyebrow: "Petición lista",
    successTitle: "La petición queda en el contacto",
    successFallback: "Confirma la mesa por teléfono o WhatsApp.",
    successService: "Mesa",
    successProfessional: "Sala",
    successDateTime: "Fecha y turno",
    successStatus: "Estado",
    successReference: "Referencia",
    appointmentRef: "Mesa #",
    manageCta: "Volver al contacto",
    bookAnother: "Pedir otra mesa",
    errorLoadServices: "No se pudo mostrar la carta.",
    errorLoadProfessionals: "No se pudo preparar la sala.",
    errorLoadAvailabilityDate: "No se pudo consultar ese día.",
    errorLoadAvailability: "No se pudo consultar.",
    errorMissingSelection: "Faltan el día y el turno.",
    errorFirstName: "Introduce tu nombre para continuar.",
    errorContact: "Introduce un teléfono para que la sala pueda confirmar.",
    errorCreate: "Esta demo no envía la petición a un servidor.",
    statuses: {
      CONFIRMED: "Confirmada",
      PENDING: "Pendiente de confirmación",
      COMPLETED: "Completada",
      CANCELLED: "Cancelada",
      NO_SHOW: "No asistió",
    },
  },

  manageBooking: {
    backToBooking: "← Volver al contacto",
    eyebrow: "Tu mesa",
    titleLead: "La mesa se confirma",
    titleAccent: "con la sala.",
    description:
      "Essentials no guarda reservas. La petición se hace por teléfono, WhatsApp o el formulario de contacto.",
    loading: "Cargando...",
    missingTitle: "No hay una mesa guardada",
    invalidTitle: "Este enlace no abre una reserva",
    errorTitle: "No hay reserva online",
    invalidBody: "Salvia Essentials no publica un libro de reservas.",
    missingBody: "Para pedir mesa, usa el teléfono, WhatsApp o el formulario de contacto.",
    credentialNote: "No se emiten credenciales de reserva en esta demo.",
    bookCta: "Pedir mesa",
    summaryEyebrow: "Tu mesa",
    withProfessional: "con",
    dateTimeLabel: "Fecha y turno",
    durationLabel: "Duración",
    minutes: "minutos",
    customerLabel: "A nombre de",
    referenceLabel: "Referencia",
    appointmentRef: "Mesa #",
    rescheduleEyebrow: "Cambiar",
    rescheduleTitle: "Cambiar la mesa",
    rescheduleBody: "El cambio se hace llamando o escribiendo a la sala.",
    rescheduleDisabled: "No hay cambio online.",
    rescheduleClosed: "Esta demo no reprograma mesas.",
    rescheduleCta: "Escribir a la sala",
    cancelEyebrow: "Cancelación",
    cancelTitle: "Cancelar la mesa",
    cancelBody: "La cancelación se hace con la sala, por teléfono o WhatsApp.",
    cancelDisabled: "No hay cancelación online.",
    cancelClosed: "Esta demo no cancela mesas en un servidor.",
    cancelCta: "Llamar a la sala",
    confirmCancelTitle: "¿Cancelar esta mesa?",
    confirmCancelBody: "Confírmalo con la sala.",
    cancelling: "Cancelando...",
    confirmCancel: "Sí, avisar a la sala",
    back: "Volver",
    newDateEyebrow: "Otro día",
    rescheduleFlowTitle: "Pedir otro turno",
    dateLabel: "Fecha",
    timesLabel: "Turno",
    pickDateHint: "Cuéntale el día a la sala.",
    loadingAvailability: "Consultando...",
    emptyTimes: "Sin turno publicado.",
    cancelChange: "Volver",
    confirmNewTime: "Confirmar con la sala",
    cancelledEyebrow: "Mesa",
    cancelledTitle: "No hay una reserva activa en esta demo",
    cancelledBody: "Si quieres venir, pide mesa desde el contacto.",
    backHomePrefix: "Volver a",
    bookAnother: "Pedir mesa",
    errorLoad: "No hay una reserva que recuperar.",
    errorCredentialMismatch: "No hay credencial de reserva.",
    errorAvailabilityMismatch: "No hay un libro de mesas.",
    errorAvailability: "No hay disponibilidad online.",
    errorSession: "No hay sesión de reserva.",
    errorCancel: "No se puede cancelar online.",
    errorRescheduleVerify: "No hay un cambio que verificar.",
    errorRescheduleMismatch: "No hay una mesa que coincida.",
    errorReschedule: "No se puede cambiar la hora online.",
    invalidDate: "Fecha no disponible",
    rescheduleRegionLabel: "Pedir otro turno a la sala",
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
    tagline: "Cocina mediterránea de temporada & Café de especialidad",
    description:
      "Cocina mediterránea de temporada y café de especialidad. Mesas a la luz, producto corto y sobremesa larga.",
    locationLabel: "Madrid · España",
    signature: {
      eyebrow: "Salvia",
      title: "La mesa, a la luz del día.",
    },
  },

  seo: {
    siteName: "Salvia",
    defaultTitle: "Salvia · Cocina mediterránea de temporada & Café de especialidad",
    titleTemplate: "%s · Salvia",
    description:
      "Salvia, cocina mediterránea de temporada y café de especialidad en Madrid. Carta, equipo y petición de mesa por teléfono, WhatsApp o formulario.",
    locale: "es_ES",
    language: "es",
    ogImage: "/images/salvia/og.svg",
    category: "restaurant",
    keywords: [
      "Salvia",
      "cocina mediterránea",
      "café de especialidad",
      "restaurante Madrid",
      "pedir mesa",
      "carta de temporada",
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
    hero: salviaHeroVideo,
    experience: salviaCasaImage,
    openGraph: "/images/salvia/og.svg",
    team: {
      "ines-valls": "/images/salvia/team/ines-valls.jpg",
      "marc-soler": "/images/salvia/team/marc-soler.jpg",
      "nuria-bel": "/images/salvia/team/nuria-bel.jpg",
    },
  },

  navigation: [
    { label: "La carta", href: "/#carta" },
    { label: "La casa", href: "/#experiencia" },
    { label: "Equipo", href: "/#equipo" },
    { label: "Opiniones", href: "/#opiniones" },
    { label: "Contacto", href: "/#contacto" },
  ],

  hero: {
    eyebrow: "Madrid · Cocina de temporada",
    title: "La mesa,",
    highlightedTitle: "a la luz del día.",
    description:
      "Cocina mediterránea de temporada y café de especialidad. Un origen a la semana, fuego corto y tiempo para quedarse.",
    primaryCta: { label: "Pedir mesa", href: "#contacto" },
    secondaryCta: { label: "Ver la carta", href: "#carta" },
  },

  stats: [
    { value: "2", label: "Turnos al día" },
    { value: "48", label: "Cubiertos" },
    { value: "1", label: "Origen de café" },
    { value: "3", label: "Oficios en casa" },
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
    title: "Lo que hay en la mesa.",
    description:
      "Desayunos y café, platos de temporada, bebidas y bodega. Los precios son de carta. La mesa se pide al contactar.",
    featuredLabel: "De temporada",
    cta: { label: "Pedir mesa", href: "#contacto" },
  },

  services: salviaServices,

  experience: {
    eyebrow: "La casa",
    title: "Del café a la sobremesa.",
    description:
      "La mañana abre con el filtro. Al mediodía y a la noche, el fuego. La mesa no se levanta con el postre.",
    visualTitle: "Piedra, lino y luz.",
    visualDescription: "La sala se queda en silencio cuando el plato sale.",
    badge: "Temporada",
    note: "La carta se pide al sentarse. La mesa, antes, por teléfono o WhatsApp.",
  },

  benefits: [
    { id: "producto", label: "Producto de temporada" },
    { id: "cafe", label: "Café de especialidad" },
    { id: "sala", label: "Sala y terraza" },
    { id: "sobremesa", label: "Sobremesa sin prisa" },
  ],

  teamIntro: {
    eyebrow: "El equipo",
    title: "Quien cocina, quien extrae y quien recibe.",
    description:
      "Tres oficios y el mismo ritmo: explicar el plato y dejar la mesa en paz.",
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
      image: "/images/salvia/team/ines-valls.jpg",
    },
    {
      id: "marc-soler",
      name: "Marc Soler",
      role: "Café",
      initials: "MS",
      description:
        "Elige el origen de la semana y ajusta la extracción. El filtro de la mañana y el espresso del mediodía.",
      specialties: ["Filtro", "Espresso", "Origen"],
      image: "/images/salvia/team/marc-soler.jpg",
    },
    {
      id: "nuria-bel",
      name: "Nuria Bel",
      role: "Sala",
      initials: "NB",
      description:
        "Recibe la petición de mesa, reparte la sala y la terraza, y se queda en la sobremesa si hace falta.",
      specialties: ["Sala", "Terraza", "Sobremesa"],
      image: "/images/salvia/team/nuria-bel.jpg",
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
        "Terraza en la cena, cuatro comensales, y el arroz llegó caliente. La mesa coincidió con lo que habíamos pedido.",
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
    email: "hola@salvia.madrid",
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
    title: "Pide la mesa o pasa a desayunar.",
    description:
      "Comida de 13:00 a 16:00. Cena de 20:00 a 23:00. El café abre con la casa. Te confirmamos la mesa por teléfono o WhatsApp en menos de 2 horas.",
    whatsappCta: { label: "Escribir por WhatsApp" },
    phoneCta: { label: "Llamar a la sala" },
    phoneLabel: "Teléfono",
    emailLabel: "Email",
    addressLabel: "Dirección",
    hoursLabel: "Horario",
    directContactLabel: "Contacto directo",
    closingNote: "La carta se pide al sentarse. La mesa, antes de llegar.",
    guidanceTitle: "Grupos y celebraciones",
    guidanceBody:
      "A partir de ocho comensales, cuéntanos el motivo y si preferís sala o terraza. Os confirmamos por teléfono.",
    guidanceCta: "Escribir por WhatsApp",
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
    copyright: `© ${new Date().getFullYear()} Salvia. Todos los derechos reservados.`,
    credit: "Digital experience by WAC DS",
  },
};

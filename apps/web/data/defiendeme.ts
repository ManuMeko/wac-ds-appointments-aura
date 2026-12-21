import type { DemoConfig } from "@/data/types";

import { appointmentCopy } from "@/data/appointmentCopy";

/**
 * Defiéndeme Abogados · demo Business.
 * Hero fijo. La consulta se reserva online, con huecos en directo.
 * Las fotos viven en public/images/defiendeme/.
 */

const copy = appointmentCopy({
  eyebrow: "Consulta en el despacho",
  titleLead: "Reserva tu",
  titleAccent: "consulta.",
  description:
    "Elige el área de práctica, el abogado y una hora libre. La primera valoración queda anotada en la agenda del despacho.",
  serviceWord: "área de práctica",
  professionalWord: "abogado",
  professionalHint:
    "Reservas al abogado que lleva esa área. El hueco queda en su agenda.",
  notesPlaceholder: "El motivo, el plazo o si prefieres videollamada.",
});

const shots = [
  ["01", "Recepción luminosa de Defiéndeme Abogados, mostrador de piedra y luz de día"],
  ["02", "Sala de juntas de cristal y piedra en Defiéndeme Abogados"],
  ["03", "Biblioteca jurídica minimalista de Defiéndeme Abogados"],
  ["04", "Despacho de consultas privadas en Defiéndeme Abogados"],
] as const;

export const defiendemeConfig: DemoConfig = {
  slug: "defiendeme-abogados",
  theme: "defiendeme",
  brandSuffix: "Abogados",

  imageAlts: {
    hero: "Despacho de Defiéndeme Abogados, mesa de consulta y luz de día",
    experience: "Sala de trabajo de Defiéndeme Abogados durante el estudio de un caso",
  },

  vocabulary: {
    service: "área",
    services: "áreas",
    serviceTitle: "Área",
  },

  header: {
    bookingCta: "Reservar consulta",
  },

  legal: {
    legalName: "[RAZÓN SOCIAL]",
    taxId: "[NIF / CIF]",
    address: "[DOMICILIO FISCAL / SOCIAL]",
    registry: "[DATOS REGISTRALES]",
    privacyEmail: "hola@defiendeme-demo.es",
    hostingProvider: "[PROVEEDOR DE HOSTING]",
    hostingCountry: "[PAÍS DEL HOSTING]",
    emailProvider: "[PROVEEDOR DE EMAIL]",
    retention: "[PLAZO DE CONSERVACIÓN]",
  },

  bookingExtraFields: [],

  legalCopy: {
    noticeObject:
      "El sitio web tiene como finalidad ofrecer información sobre Defiéndeme Abogados, sus áreas de práctica, el equipo, el horario y los medios para reservar consulta.",
    noticeClosing:
      "La consulta se reserva online. El abogado elegido es quien lleva la primera valoración.",
    privacyClosing:
      "Si escribes por WhatsApp, el mensaje sale de tu teléfono. Esta demo no lo guarda en un servidor.",
    demoNotices: {
      legal:
        "Defiéndeme Abogados es un despacho ficticio utilizado como demostración del Modelo 01 · Appointments de WAC DS. Los datos jurídicos que aparecen entre corchetes deben sustituirse por los datos reales del titular antes de publicar este proyecto para un cliente.",
      privacy:
        "Defiéndeme Abogados es un despacho ficticio utilizado como demostración comercial. Los datos jurídicos indicados entre corchetes deben sustituirse por los datos reales del responsable del tratamiento antes de publicar esta web para un cliente.",
      cookies:
        "Defiéndeme Abogados es un despacho ficticio utilizado como demostración del Modelo 01 · Appointments de WAC DS. Esta política deberá adaptarse a las cookies, proveedores y servicios realmente utilizados por cada cliente antes de publicar la web.",
    },
  },

  booking: copy.booking,
  manageBooking: copy.manageBooking,

  demo: {
    enabled: true,
    label: "Demo comercial WAC DS",
    legalNotice:
      "Defiéndeme Abogados es un despacho ficticio utilizado como demostración del Modelo 01 · Appointments de WAC DS.",
  },

  brand: {
    name: "Defiéndeme Abogados",
    shortName: "Defiéndeme",
    monogram: "D",
    tagline: "Reclamaciones · Laboral · Civil",
    description:
      "Despacho de abogados especializado en reclamaciones, laboral, indemnizaciones y defensa civil. Transparencia total, primera valoración clara y seguimiento directo con tu abogado. Reserva online.",
    locationLabel: "Madrid · España",
    signature: {
      eyebrow: "La consulta",
      title: "Primero se lee el caso. Después se dice el camino.",
    },
  },

  seo: {
    siteName: "Defiéndeme Abogados",
    defaultTitle: "Defiéndeme Abogados · Reclamaciones y defensa civil",
    titleTemplate: "%s · Defiéndeme Abogados",
    description:
      "Despacho de demostración en Madrid. Reclamaciones, laboral, indemnizaciones y defensa civil, con primera valoración y reserva online por abogado y área.",
    locale: "es_ES",
    language: "es",
    ogImage: "/images/defiendeme/og.webp",
    category: "legal",
    keywords: [
      "Defiéndeme Abogados",
      "despacho de abogados",
      "reclamaciones",
      "derecho laboral",
      "indemnizaciones",
      "reservar consulta",
      "Madrid",
    ],
    themeColor: "#FAF8F4",
    backgroundColor: "#FAF8F4",
    schemaType: "LegalService",
    areaServed: "España",
    geo: {
      latitude: 40.4286,
      longitude: -3.6854,
    },
    robots: { index: false, follow: false },
  },

  assets: {
    hero: "/images/defiendeme/hero.webp",
    experience: "/images/defiendeme/experiencia.webp",
    openGraph: "/images/defiendeme/og.webp",
    team: {
      "javier-mendoza": "/images/defiendeme/equipo/01.webp",
      "clara-dominguez": "/images/defiendeme/equipo/02.webp",
      "ruben-alcaraz": "/images/defiendeme/equipo/03.webp",
    },
  },

  navigation: [
    { label: "Áreas", href: "/#servicios" },
    { label: "Método", href: "/#experiencia" },
    { label: "Equipo", href: "/#equipo" },
    { label: "Despacho", href: "/#gabinete" },
    { label: "Contacto", href: "/#contacto" },
  ],

  scrollSequence: {
    basePath: "/images/defiendeme/sequence",
    frameCount: 120,
    fileExtension: "webp",
    video: "/videos/defiendeme-hero.mp4",
    heightVh: 280,
    holdVh: 10,
    overlays: [
      {
        from: 0,
        to: 0.34,
        align: "start",
        level: "h1",
        title: "Defensa jurídica,",
        italic: "sin letra pequeña.",
        text: "Despacho en Madrid y videollamada en toda España. Reserva directamente con el abogado de tu área.",
        primaryCta: { label: "Reservar consulta", href: "/reservar" },
        secondaryCta: { label: "Ver áreas", href: "#servicios" },
      },
      {
        from: 0.36,
        to: 0.68,
        align: "end",
        title: "Primero se lee el caso.",
        italic: "Después se dice el camino.",
        text: "Un plano continuo de la primera valoración a la estrategia. Plazos, viabilidad y honorarios por escrito.",
      },
      {
        from: 0.7,
        to: 1,
        align: "start",
        title: "Un abogado. Tu expediente.",
        text: "Sin centralitas ni intermediarios: quien dirige la consulta es quien lleva tu procedimiento.",
        primaryCta: { label: "Reservar consulta", href: "/reservar" },
      },
    ],
  },

  experienceSequence: {
    basePath: "/images/defiendeme/experiencia",
    frameCount: 96,
    fileExtension: "webp",
    heightVh: 260,
    holdVh: 8,
    overlays: [
      {
        from: 0,
        to: 0.32,
        align: "start",
        title: "La documentación",
        text: "Revisamos contratos, nóminas o pólizas antes de recomendar cualquier paso.",
      },
      {
        from: 0.34,
        to: 0.66,
        align: "end",
        title: "La estrategia",
        text: "Te decimos si compensa reclamar, qué plazo corre y cuánto cuesta desde el primer día.",
      },
      {
        from: 0.68,
        to: 1,
        align: "start",
        title: "El seguimiento",
        text: "Presencial en Velázquez o por videollamada, siempre con el mismo abogado al frente.",
      },
    ],
  },

  hero: {
    eyebrow: "Despacho de abogados · Madrid",
    title: "Tu caso,",
    highlightedTitle: "dicho con claridad.",
    description:
      "Reclamaciones, laboral, indemnizaciones y defensa civil. Primera valoración clara, hoja de encargo cerrada y seguimiento directo con tu abogado. Atención en Madrid y en toda España por videollamada. La consulta se reserva online.",
    primaryCta: { label: "Reservar consulta", href: "/reservar" },
    secondaryCta: { label: "Reservar valoración", href: "/reservar" },
  },

  stats: [
    { value: "6", label: "Áreas" },
    { value: "3", label: "Abogados" },
    { value: "Lun—Vie", label: "Despacho" },
    { value: "España", label: "También por videollamada" },
  ],

  philosophy: {
    eyebrow: "El método",
    title: "Tres pasos, dichos antes de empezar.",
    highlightedTitle: "Sin sorpresas en el camino.",
    description:
      "Estudiamos tu caso y la documentación. Cerramos la hoja de encargo. Defendemos hasta la resolución, con el mismo abogado al otro lado del mensaje.",
    steps: [
      {
        number: "01",
        title: "Estudiamos tu caso y documentación",
        text: "Leemos lo que aportas, pedimos lo que falta y te decimos si hay recorrido, plazos y riesgos.",
        icon: "diagnosis",
      },
      {
        number: "02",
        title: "Hoja de encargo cerrada sin sorpresas",
        text: "Honorarios, alcance y siguientes pasos quedan por escrito antes de actuar.",
        icon: "quote",
      },
      {
        number: "03",
        title: "Defensa integral hasta resolución",
        text: "El mismo abogado sigue el expediente, te informa y cierra el asunto cuando hay resolución.",
        icon: "schedule",
      },
    ],
  },

  servicesIntro: {
    eyebrow: "Áreas",
    title: "Seis prácticas, con la primera valoración a la vista.",
    description:
      "Áreas de demostración. No hay tarifa publicada: el importe se concreta en la hoja de encargo, después de la primera valoración. Cada área abre su hueco en la agenda.",
    featuredLabel: "Habitual",
    cta: { label: "Reservar valoración", href: "/reservar" },
  },

  services: [
    {
      id: "bancarias",
      number: "01",
      image: "/images/defiendeme/servicios/01.webp",
      name: "Reclamaciones Bancarias y Cláusulas",
      description:
        "Gastos hipotecarios, tarjetas revolving, comisiones indebidas e IRPH. Incluye lectura de contratos, cálculo orientativo y hoja de encargo antes de reclamar. Honorarios cerrados por escrito.",
      duration: "45 min",
      price: "",
      category: "Primera valoración",
      featured: true,
      bookingSlug: "bancarias",
    },
    {
      id: "laboral",
      number: "02",
      image: "/images/defiendeme/servicios/02.webp",
      name: "Derecho Laboral y Despidos",
      description:
        "Despidos improcedentes, reclamación de cantidades, incapacidades y finiquitos. Incluye revisión de carta, plazos y una primera lectura de lo que se puede pedir. Te decimos el alcance antes de firmar.",
      duration: "40 min",
      price: "",
      category: "Primera valoración",
      featured: true,
      bookingSlug: "laboral",
    },
    {
      id: "accidentes",
      number: "03",
      image: "/images/defiendeme/servicios/03.webp",
      name: "Accidentes e Indemnizaciones",
      description:
        "Accidentes de tráfico, lesiones, negligencias y responsabilidad civil. Incluye orden de informes, baremo orientativo y siguientes pasos. El criterio de honorarios se entrega por escrito.",
      duration: "45 min",
      price: "",
      category: "Primera valoración",
      featured: true,
      bookingSlug: "accidentes",
    },
    {
      id: "consumo",
      number: "04",
      image: "/images/defiendeme/servicios/04.webp",
      name: "Consumo y Seguros",
      description:
        "Reclamaciones a aseguradoras, vuelos, suministros y contratos abusivos. Incluye revisión de póliza o contrato y una vía de reclamación dicha en claro. Sin letra pequeña en el encargo.",
      duration: "35 min",
      price: "",
      category: "Primera valoración",
      featured: false,
      bookingSlug: "consumo",
    },
    {
      id: "civil-familia",
      number: "05",
      image: "/images/defiendeme/servicios/05.webp",
      name: "Derecho Civil y Familia",
      description:
        "Herencias, divorcios, convenios, contratos y arrendamientos. Incluye mapa del procedimiento, documentación necesaria y plazos. Sabes qué se va a hacer y qué no entra en el encargo.",
      duration: "50 min",
      price: "",
      category: "Primera valoración",
      featured: false,
      bookingSlug: "civil-familia",
    },
    {
      id: "segunda-oportunidad",
      number: "06",
      image: "/images/defiendeme/servicios/06.webp",
      name: "Ley de Segunda Oportunidad y Deudas",
      description:
        "Cancelación legal de deudas, acuerdos y defensa frente a embargos. Incluye inventario de deudas, requisitos y una primera lectura de viabilidad. El plan y los honorarios se cierran antes de presentar nada.",
      duration: "50 min",
      price: "",
      category: "Primera valoración",
      featured: false,
      bookingSlug: "segunda-oportunidad",
    },
  ],

  experience: {
    eyebrow: "El despacho",
    title: "Una mesa, un caso, un abogado.",
    description:
      "La consulta cabe en el tiempo dicho. Se lee la documentación, se explica el recorrido y se deja por escrito lo que entra en el encargo.",
    visualTitle: "La consulta, en calma.",
    visualDescription: "Sales sabiendo el siguiente paso y quién lo lleva.",
    badge: "Se explica antes",
    note: "Cada asunto tiene un abogado de referencia. La consulta se reserva online, con el hueco de esa persona.",
    image: "/images/defiendeme/experiencia.webp",
  },

  benefits: [
    { id: "estudio", label: "Estudiamos tu caso y documentación" },
    { id: "encargo", label: "Hoja de encargo cerrada sin sorpresas" },
    { id: "defensa", label: "Defensa integral hasta resolución" },
    { id: "contacto", label: "Reserva online y también por contacto" },
  ],

  teamIntro: {
    eyebrow: "Equipo",
    title: "Quien lleva tu caso tiene nombre.",
    description:
      "Tres abogados de la demo. Cada uno con su área. El seguimiento es directo, sin un intermediario de más.",
  },

  professionals: [
    {
      id: "javier-mendoza",
      name: "Javier Mendoza",
      role: "Socio Director · Reclamaciones Bancarias y Civil",
      initials: "JM",
      description:
        "Reclamaciones bancarias, cláusulas y defensa civil. Explica el recorrido y cierra la hoja de encargo antes de actuar.",
      specialties: ["Bancarias", "Civil", "Contratos"],
      image: "/images/defiendeme/equipo/01.webp",
    },
    {
      id: "clara-dominguez",
      name: "Clara Domínguez",
      role: "Socia · Derecho Laboral y Seguridad Social",
      initials: "CD",
      description:
        "Despidos, cantidades e incapacidades. Revisa plazos y te dice qué se puede reclamar antes de presentar nada.",
      specialties: ["Laboral", "Despidos", "Seguridad Social"],
      image: "/images/defiendeme/equipo/02.webp",
    },
    {
      id: "ruben-alcaraz",
      name: "Rubén Alcaraz",
      role: "Abogado Senior · Indemnizaciones, Seguros y Segunda Oportunidad",
      initials: "RA",
      description:
        "Accidentes, seguros y deudas. Ordena informes y te acompaña hasta la resolución o el acuerdo.",
      specialties: ["Indemnizaciones", "Seguros", "Segunda Oportunidad"],
      image: "/images/defiendeme/equipo/03.webp",
    },
  ],

  reviewsIntro: {
    eyebrow: "Opiniones",
    title: "Lo que se valora es salir sabiendo qué se va a hacer.",
    aside: "Ejemplos de demostración. No son reseñas de un despacho real.",
  },

  reviews: [
    {
      id: "elena-r",
      author: "Elena R.",
      quote:
        "Me dijeron el plazo y los honorarios antes de reclamar los gastos de la hipoteca. El mismo abogado contestaba el WhatsApp.",
      rating: 5,
    },
    {
      id: "diego-m",
      author: "Diego M.",
      quote:
        "El despido se explicó con la carta delante. Firmé la hoja de encargo sabiendo qué se pedía y qué no.",
      rating: 5,
    },
    {
      id: "lucia-p",
      author: "Lucía P.",
      quote:
        "Hice la primera valoración por videollamada desde Valencia. Recibí el criterio por escrito al día siguiente.",
      rating: 5,
    },
  ],

  contact: {
    phoneDisplay: "+34 910 000 084",
    phoneHref: "+34910000084",
    whatsappNumber: "34910000084",
    email: "hola@defiendeme-demo.es",
    addressLine1: "Calle de Velázquez, 84",
    addressLine2: "28006 Madrid",
    city: "Madrid",
    country: "España",
  },

  openingHours: [
    { days: "Lunes — Jueves", hours: "09:00 — 19:00" },
    { days: "Viernes", hours: "09:00 — 15:00" },
  ],

  contactSection: {
    eyebrow: "Reservar o escribir",
    title: "Elige el área y el abogado.",
    description:
      "Reserva la primera valoración online, o escribe si prefieres otro canal. Te confirmamos el hueco y el recordatorio llega por correo. Atención en Madrid y en toda España por videollamada.",
    whatsappCta: { label: "Escribir por WhatsApp" },
    phoneCta: { label: "Llamar al despacho" },
    phoneLabel: "Teléfono",
    emailLabel: "Email",
    addressLabel: "Dirección",
    hoursLabel: "Horario",
    directContactLabel: "Contacto directo",
    closingNote:
      "Calle de Velázquez, 84 · 28006 Madrid. Sábado y domingo cerrado. La videollamada se acuerda al reservar la consulta.",
    guidanceTitle: "Primera valoración",
    guidanceBody:
      "Si ya tienes documentos, dilos al reservar. La duración orientativa está en cada área.",
    guidanceCta: "Reservar valoración",
  },

  socialLinks: [{ name: "LinkedIn", href: "#" }],

  legalLinks: [
    { label: "Aviso legal", href: "/aviso-legal" },
    { label: "Privacidad", href: "/privacidad" },
    { label: "Cookies", href: "/cookies" },
  ],

  gallery: shots.map(([number, alt]) => ({
    src: `/images/defiendeme/galeria/${number}.webp`,
    alt,
  })),

  ownerPanel: {
    eyebrow: "El panel",
    title: "El despacho, bajo control.",
    description:
      "La agenda se lee por abogado y por área. Cada primera consulta deja expediente, el correo confirma y recuerda, las reprogramaciones quedan a la vista y el equipo entra por un acceso privado.",
    shots: [],
  },

  footer: {
    copyright: `© ${new Date().getFullYear()} Defiéndeme Abogados. Todos los derechos reservados.`,
    credit: "Digital experience by WAC DS",
  },
};

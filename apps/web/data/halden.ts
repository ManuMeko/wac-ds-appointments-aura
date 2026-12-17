import type { DemoConfig } from "@/data/types";

import { appointmentCopy } from "@/data/appointmentCopy";

/**
 * Clínica Halden · demo Business.
 * La película y Experiencia solo se montan si existe frame_0001.webp.
 * Sin fotogramas, la home usa el hero fijo y el still.
 */

const copy = appointmentCopy({
  eyebrow: "Cita en la clínica",
  titleLead: "Reserva tu",
  titleAccent: "cita.",
  description:
    "Elige la visita, el profesional y el sillón que atiende, y una hora libre.",
  serviceWord: "Visita",
  professionalWord: "Profesional",
  professionalHint:
    "Cada profesional atiende un sillón. Reservar a esa persona reserva ese sillón.",
  notesPlaceholder: "El motivo, si quieres dejarlo escrito.",
});

const shots = [
  ["01", "Recepción de Clínica Halden, con luz fría y mostrador despejado"],
  ["02", "Gabinete de Clínica Halden, sillón y luz de trabajo"],
  ["03", "Detalle del instrumental ordenado en Clínica Halden"],
  ["04", "Sala de espera de Clínica Halden, asientos y luz de día"],
] as const;

export const haldenConfig: DemoConfig = {
  slug: "clinica-halden",
  theme: "halden",
  brandSuffix: "Clínica",

  imageAlts: {
    hero: "Gabinete de Clínica Halden, sillón dental y luz clínica",
    experience: "Consulta de Clínica Halden durante una visita",
  },

  vocabulary: {
    service: "visita",
    services: "visitas",
    serviceTitle: "Visita",
  },

  header: {
    bookingCta: "Reservar cita",
  },

  legal: {
    legalName: "[RAZÓN SOCIAL]",
    taxId: "[NIF / CIF]",
    address: "[DOMICILIO FISCAL / SOCIAL]",
    registry: "[DATOS REGISTRALES]",
    privacyEmail: "hola@clinica-halden.example",
    hostingProvider: "[PROVEEDOR DE HOSTING]",
    hostingCountry: "[PAÍS DEL HOSTING]",
    emailProvider: "[PROVEEDOR DE EMAIL]",
    retention: "[PLAZO DE CONSERVACIÓN]",
  },

  bookingExtraFields: [
    {
      id: "motivo",
      label: "Motivo",
      placeholder: "Revisión, molestia, higiene…",
      notesLabel: "Motivo",
    },
  ],

  legalCopy: {
    noticeObject:
      "El sitio web tiene como finalidad ofrecer información sobre Clínica Halden, sus visitas, el equipo, el horario y los medios para pedir cita.",
    noticeClosing:
      "La cita se reserva online. El profesional elegido es quien ocupa el sillón.",
    privacyClosing:
      "Si escribes por WhatsApp, el mensaje sale de tu teléfono. Esta demo no lo guarda en un servidor.",
    demoNotices: {
      legal:
        "Clínica Halden es una clínica ficticia utilizada como demostración del Modelo 01 · Appointments de WAC DS. Los datos jurídicos que aparecen entre corchetes deben sustituirse por los datos reales del titular antes de publicar este proyecto para un cliente.",
      privacy:
        "Clínica Halden es una clínica ficticia utilizada como demostración comercial. Los datos jurídicos indicados entre corchetes deben sustituirse por los datos reales del responsable del tratamiento antes de publicar esta web para un cliente.",
      cookies:
        "Clínica Halden es una clínica ficticia utilizada como demostración del Modelo 01 · Appointments de WAC DS. Esta política deberá adaptarse a las cookies, proveedores y servicios realmente utilizados por cada cliente antes de publicar la web.",
    },
  },

  booking: copy.booking,
  manageBooking: copy.manageBooking,

  demo: {
    enabled: true,
    label: "Demo comercial WAC DS",
    legalNotice:
      "Clínica Halden es una clínica ficticia utilizada como demostración del Modelo 01 · Appointments de WAC DS.",
  },

  brand: {
    name: "Clínica Halden",
    shortName: "Halden",
    monogram: "H",
    tagline: "Odontología · Claridad · Calma",
    description:
      "Una clínica dental de demostración. La visita se explica antes de empezar y la cita se reserva online.",
    locationLabel: "Madrid · España",
    signature: {
      eyebrow: "La visita",
      title: "Primero se escucha. Después se mira.",
    },
  },

  seo: {
    siteName: "Clínica Halden",
    defaultTitle: "Clínica Halden · Odontología",
    titleTemplate: "%s · Clínica Halden",
    description:
      "Clínica dental de demostración. Reserva online por profesional y sillón, con la duración de cada visita.",
    locale: "es_ES",
    language: "es",
    ogImage: "/images/halden/og.webp",
    category: "health",
    keywords: [
      "Clínica Halden",
      "clínica dental",
      "odontología",
      "pedir cita",
      "higiene dental",
      "Madrid",
    ],
    themeColor: "#F3F6F7",
    backgroundColor: "#F3F6F7",
    schemaType: "Dentist",
    areaServed: "Madrid",
    robots: { index: false, follow: false },
  },

  assets: {
    hero: "/images/halden/hero.webp",
    experience: "/images/halden/experiencia.webp",
    openGraph: "/images/halden/og.webp",
    team: {
      "elena-voss": "/images/halden/equipo/01.webp",
      "hugo-ferrer": "/images/halden/equipo/02.webp",
      "nuria-calvo": "/images/halden/equipo/03.webp",
    },
  },

  navigation: [
    { label: "Visitas", href: "/#servicios" },
    { label: "La visita", href: "/#experiencia" },
    { label: "Equipo", href: "/#equipo" },
    { label: "Gabinete", href: "/#gabinete" },
    { label: "Contacto", href: "/#contacto" },
  ],

  hero: {
    eyebrow: "Clínica dental · Madrid",
    title: "La visita,",
    highlightedTitle: "con tiempo para explicarla.",
    description:
      "Revisión, higiene y urgencias en un gabinete claro. La cita se reserva online, por profesional y sillón.",
    primaryCta: { label: "Reservar cita", href: "/reservar" },
    secondaryCta: { label: "Ver visitas", href: "#servicios" },
  },

  scrollSequence: {
    basePath: "/images/halden/sequence",
    frameCount: 120,
    fileExtension: "webp",
    video: "/videos/halden-hero.mp4",
    heightVh: 280,
    holdVh: 10,
    overlays: [
      {
        from: 0,
        to: 0.34,
        align: "start",
        level: "h1",
        title: "La visita, con tiempo para explicarla.",
        text: "Clínica dental en Madrid. Reserva el sillón de quien te atiende.",
        primaryCta: { label: "Reservar cita", href: "/reservar" },
        secondaryCta: { label: "Ver visitas", href: "#servicios" },
      },
      {
        from: 0.36,
        to: 0.68,
        align: "end",
        title: "De la recepción al gabinete.",
        text: "Un plano continuo. Primero el motivo, después la luz de trabajo.",
      },
      {
        from: 0.7,
        to: 1,
        align: "start",
        title: "Un sillón. Una persona.",
        text: "La cita reserva al profesional y, con él, su sillón.",
        primaryCta: { label: "Reservar cita", href: "/reservar" },
      },
    ],
  },

  experienceSequence: {
    basePath: "/images/halden/experiencia",
    frameCount: 96,
    fileExtension: "webp",
    heightVh: 260,
    holdVh: 8,
    overlays: [
      {
        from: 0,
        to: 0.32,
        align: "start",
        title: "La visita",
        text: "Se escucha el motivo antes de reclinar el sillón.",
      },
      {
        from: 0.34,
        to: 0.66,
        align: "end",
        title: "El sillón",
        text: "La luz es de trabajo. El instrumental está a la vista.",
      },
      {
        from: 0.68,
        to: 1,
        align: "start",
        title: "El detalle",
        text: "Se dice qué se ha hecho y si hace falta volver.",
      },
    ],
  },

  stats: [
    { value: "6", label: "Visitas" },
    { value: "3", label: "Sillones" },
    { value: "Mar—Sáb", label: "Consulta" },
    { value: "Madrid", label: "Ciudad de la demo" },
  ],

  philosophy: {
    eyebrow: "La visita",
    title: "Se explica lo que se va a hacer.",
    highlightedTitle: "Y lo que no hace falta.",
    description:
      "La primera parte de la cita es escuchar el motivo. La segunda es mirar. La tercera es decir qué corresponde y cuánto dura.",
  },

  servicesIntro: {
    eyebrow: "Visitas",
    title: "Cada cita tiene una duración.",
    description:
      "Seis visitas de demostración. No hay tarifa publicada: el importe se concreta al pedir la cita.",
    featuredLabel: "Habitual",
    cta: { label: "Reservar cita", href: "/reservar" },
  },

  services: [
    {
      id: "primera-visita",
      number: "01",
      image: "/images/halden/servicios/01.webp",
      name: "Primera visita",
      description: "Motivo, exploración y un plan dicho en claro, sin lista de más.",
      duration: "40 min",
      price: "",
      bookingSlug: "primera-visita",
      category: "Consulta",
      featured: true,
    },
    {
      id: "higiene",
      number: "02",
      image: "/images/halden/servicios/02.webp",
      name: "Higiene",
      description: "Limpieza y una indicación de qué vigilar hasta la siguiente visita.",
      duration: "45 min",
      price: "",
      bookingSlug: "higiene",
      category: "Prevención",
      featured: true,
    },
    {
      id: "empaste",
      number: "03",
      image: "/images/halden/servicios/03.webp",
      name: "Empaste",
      description: "Una caries, un empaste. Se dice qué pieza y cuánto dura antes de empezar.",
      duration: "50 min",
      price: "",
      bookingSlug: "empaste",
      category: "Conservadora",
      featured: false,
    },
    {
      id: "urgencia",
      number: "04",
      image: "/images/halden/servicios/04.webp",
      name: "Urgencia",
      description: "Dolor o un golpe. Se mira la pieza y se decide el siguiente paso.",
      duration: "30 min",
      price: "",
      bookingSlug: "urgencia",
      category: "Urgencia",
      featured: true,
    },
    {
      id: "blanqueamiento",
      number: "05",
      image: "/images/halden/servicios/05.webp",
      name: "Blanqueamiento en clínica",
      description: "Una sesión en gabinete, con el tono de partida y el de salida a la vista.",
      duration: "75 min",
      price: "",
      bookingSlug: "blanqueamiento",
      category: "Estética",
      featured: false,
    },
    {
      id: "endodoncia",
      number: "06",
      image: "/images/halden/servicios/06.webp",
      name: "Endodoncia, una sesión",
      description: "Una sesión de conductos. Si hace falta otra, se dice al terminar.",
      duration: "90 min",
      price: "",
      bookingSlug: "endodoncia",
      category: "Endodoncia",
      featured: false,
    },
  ],

  experience: {
    eyebrow: "El gabinete",
    title: "Un sillón, una persona, una visita.",
    description:
      "La luz es de trabajo. El instrumental está a la vista. Nadie empieza sin haber dicho qué se va a hacer.",
    visualTitle: "El sillón, en calma.",
    visualDescription: "La visita cabe en el tiempo que se ha reservado.",
    badge: "Se explica antes",
    note: "Cada profesional atiende su sillón. Reservar a esa persona reserva el sillón.",
    image: "/images/halden/experiencia.webp",
  },

  benefits: [
    { id: "motivo", label: "El motivo se escucha al empezar" },
    { id: "duracion", label: "La duración se dice antes" },
    { id: "sillon", label: "Un sillón por profesional" },
    { id: "contacto", label: "Reserva online y también por contacto" },
  ],

  teamIntro: {
    eyebrow: "Equipo",
    title: "Quien te atiende está en la puerta.",
    description:
      "Tres personas de la demo. Cada una con su sillón. El nombre del sillón va con la persona.",
  },

  professionals: [
    {
      id: "elena-voss",
      name: "Elena Voss",
      role: "Odontología general · Sillón 1",
      initials: "EV",
      description:
        "Primera visita, higiene, empastes y urgencias. Explica la pieza antes de tocarla.",
      specialties: ["Primera visita", "Empaste", "Urgencia"],
      image: "/images/halden/equipo/01.webp",
    },
    {
      id: "hugo-ferrer",
      name: "Hugo Ferrer",
      role: "Endodoncia · Sillón 2",
      initials: "HF",
      description:
        "Conductos y urgencias. Si la sesión no cabe en una cita, lo dice al terminar.",
      specialties: ["Endodoncia", "Urgencia"],
      image: "/images/halden/equipo/02.webp",
    },
    {
      id: "nuria-calvo",
      name: "Nuria Calvo",
      role: "Higienista · Sillón 3",
      initials: "NC",
      description:
        "Higiene y blanqueamiento en clínica. Deja por escrito qué vigilar.",
      specialties: ["Higiene", "Blanqueamiento"],
      image: "/images/halden/equipo/03.webp",
    },
  ],

  reviewsIntro: {
    eyebrow: "Opiniones",
    title: "Lo que se valora es salir sabiendo qué se ha hecho.",
    aside: "Ejemplos de demostración. No son reseñas de una clínica real.",
  },

  reviews: [
    {
      id: "marta-l",
      author: "Marta L.",
      quote: "Me dijeron la pieza y el tiempo antes de anestesiar. Salí a la hora.",
      rating: 5,
    },
    {
      id: "oscar-d",
      author: "Óscar D.",
      quote: "La higiene fue la higiene. Sin un plan de más al terminar.",
      rating: 5,
    },
    {
      id: "ines-p",
      author: "Inés P.",
      quote: "Pedí la cita por teléfono y el sillón coincidió con el nombre que me dieron.",
      rating: 5,
    },
  ],

  contact: {
    phoneDisplay: "+34 910 440 210",
    phoneHref: "+34910440210",
    whatsappNumber: "34910440210",
    email: "hola@clinica-halden.example",
    addressLine1: "Calle de la Clínica, 12",
    addressLine2: "28004 Madrid",
    city: "Madrid",
    country: "España",
  },

  openingHours: [
    { days: "Martes — Viernes", hours: "09:30 — 20:00" },
    { days: "Sábado", hours: "10:00 — 14:00" },
  ],

  contactSection: {
    eyebrow: "Reservar o escribir",
    title: "Escribe, llama o manda un mensaje.",
    description:
      "Di el motivo y si prefieres un profesional. Te confirmamos día y hora por el mismo canal.",
    whatsappCta: { label: "Escribir por WhatsApp" },
    phoneCta: { label: "Llamar a la clínica" },
    phoneLabel: "Teléfono",
    emailLabel: "Email",
    addressLabel: "Dirección",
    hoursLabel: "Horario",
    directContactLabel: "Contacto directo",
    closingNote: "Lunes cerrado. El sábado atiende el sillón 1 y el sillón 3.",
    guidanceTitle: "Urgencias del día",
    guidanceBody:
      "Si duele hoy, llama. El hueco de urgencia dura media hora y se confirma por teléfono.",
    guidanceCta: "Reservar urgencia",
  },

  socialLinks: [
    { name: "Instagram", href: "#" },
  ],

  legalLinks: [
    { label: "Aviso legal", href: "/aviso-legal" },
    { label: "Privacidad", href: "/privacidad" },
    { label: "Cookies", href: "/cookies" },
  ],

  gallery: shots.map(([number, alt]) => ({
    src: `/images/halden/galeria/${number}.webp`,
    alt,
  })),

  ownerPanel: {
    eyebrow: "El panel",
    title: "La agenda de los tres sillones.",
    description:
      "Visitas, pacientes y equipo viven en el mismo panel. Las capturas se añaden cuando el panel ya tiene el tema.",
    shots: [],
  },

  footer: {
    copyright: `© ${new Date().getFullYear()} Clínica Halden. Todos los derechos reservados.`,
    credit: "Digital experience by WAC DS",
  },
};

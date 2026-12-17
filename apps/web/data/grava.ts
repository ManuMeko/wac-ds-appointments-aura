import type { DemoConfig } from "@/data/types";

import { appointmentCopy } from "@/data/appointmentCopy";

/**
 * Grava · peluquería de demostración, Business.
 * La película y Experiencia solo se montan si existe frame_0001.webp.
 */

const copy = appointmentCopy({
  eyebrow: "Cita en el salón",
  titleLead: "Reserva tu",
  titleAccent: "cita.",
  description:
    "Elige el servicio y el estilista. El sillón va con esa persona.",
  serviceWord: "Servicio",
  professionalWord: "Estilista",
  professionalHint:
    "Reservas a quien te corta. El sillón de esa persona queda ocupado contigo.",
  notesPlaceholder: "El largo, el tono o el día del recogido.",
});

const shots = [
  ["01", "Salón Grava, espejo de pared y luz de calle"],
  ["02", "Sillón de corte en Grava, frente al ventanal"],
  ["03", "Detalle de color y peine sobre el tocador de Grava"],
  ["04", "Calle frente al salón Grava, al final de la tarde"],
] as const;

export const gravaConfig: DemoConfig = {
  slug: "grava",
  theme: "grava",
  brandSuffix: "Peluquería",

  imageAlts: {
    hero: "Salón Grava, sillón de corte y luz de calle en el espejo",
    experience: "Corte en Grava, manos, sillón y calle al fondo",
  },

  vocabulary: {
    service: "servicio",
    services: "servicios",
    serviceTitle: "Servicio",
  },

  header: {
    bookingCta: "Reservar cita",
  },

  legal: {
    legalName: "[RAZÓN SOCIAL]",
    taxId: "[NIF / CIF]",
    address: "[DOMICILIO FISCAL / SOCIAL]",
    registry: "[DATOS REGISTRALES]",
    privacyEmail: "hola@grava.example",
    hostingProvider: "[PROVEEDOR DE HOSTING]",
    hostingCountry: "[PAÍS DEL HOSTING]",
    emailProvider: "[PROVEEDOR DE EMAIL]",
    retention: "[PLAZO DE CONSERVACIÓN]",
  },

  bookingExtraFields: [],

  legalCopy: {
    noticeObject:
      "El sitio web tiene como finalidad ofrecer información sobre Grava, sus servicios, el equipo, el horario y los medios para pedir cita.",
    noticeClosing:
      "La cita se reserva online, con el estilista y el sillón que le corresponde.",
    privacyClosing:
      "Si escribes por WhatsApp, el mensaje sale de tu teléfono. Esta demo no lo guarda en un servidor.",
    demoNotices: {
      legal:
        "Grava es una peluquería ficticia utilizada como demostración del Modelo 01 · Appointments de WAC DS. Los datos jurídicos que aparecen entre corchetes deben sustituirse por los datos reales del titular antes de publicar este proyecto para un cliente.",
      privacy:
        "Grava es una peluquería ficticia utilizada como demostración comercial. Los datos jurídicos indicados entre corchetes deben sustituirse por los datos reales del responsable del tratamiento antes de publicar esta web para un cliente.",
      cookies:
        "Grava es una peluquería ficticia utilizada como demostración del Modelo 01 · Appointments de WAC DS. Esta política deberá adaptarse a las cookies, proveedores y servicios realmente utilizados por cada cliente antes de publicar la web.",
    },
  },

  booking: copy.booking,
  manageBooking: copy.manageBooking,

  demo: {
    enabled: true,
    label: "Demo comercial WAC DS",
    legalNotice:
      "Grava es una peluquería ficticia utilizada como demostración del Modelo 01 · Appointments de WAC DS.",
  },

  brand: {
    name: "Grava",
    shortName: "Grava",
    monogram: "G",
    tagline: "Corte · Color · Calle",
    description:
      "Peluquería de demostración. Corte, color y recogido, con reserva online.",
    locationLabel: "Madrid · España",
    signature: {
      eyebrow: "El salón",
      title: "El corte se ve en el espejo y en la calle.",
    },
  },

  seo: {
    siteName: "Grava",
    defaultTitle: "Grava · Peluquería",
    titleTemplate: "%s · Grava",
    description:
      "Peluquería de demostración. Reserva online por estilista, con la duración de cada servicio.",
    locale: "es_ES",
    language: "es",
    ogImage: "/images/grava/og.webp",
    category: "beauty",
    keywords: [
      "Grava",
      "peluquería",
      "corte",
      "color",
      "pedir cita",
      "Madrid",
    ],
    themeColor: "#F6F3EE",
    backgroundColor: "#141414",
    schemaType: "HairSalon",
    areaServed: "Madrid",
    robots: { index: false, follow: false },
  },

  assets: {
    hero: "/images/grava/hero.webp",
    experience: "/images/grava/experiencia.webp",
    openGraph: "/images/grava/og.webp",
    team: {
      "nuria-sol": "/images/grava/equipo/01.webp",
      "alex-riera": "/images/grava/equipo/02.webp",
      "carmen-paz": "/images/grava/equipo/03.webp",
    },
  },

  navigation: [
    { label: "Servicios", href: "/#servicios" },
    { label: "El salón", href: "/#gabinete" },
    { label: "Equipo", href: "/#equipo" },
    { label: "Opiniones", href: "/#opiniones" },
    { label: "Contacto", href: "/#contacto" },
  ],

  hero: {
    eyebrow: "Peluquería · Madrid",
    title: "El corte,",
    highlightedTitle: "como una página.",
    description:
      "Un salón de demostración entre el espejo y la calle. La cita se reserva online, por estilista y sillón.",
    primaryCta: { label: "Reservar cita", href: "/reservar" },
    secondaryCta: { label: "Ver servicios", href: "#servicios" },
  },

  scrollSequence: {
    basePath: "/images/grava/sequence",
    frameCount: 120,
    fileExtension: "webp",
    video: "/videos/grava-hero.mp4",
    heightVh: 280,
    holdVh: 10,
    overlays: [
      {
        from: 0,
        to: 0.34,
        align: "start",
        level: "h1",
        title: "El corte, como una página.",
        text: "Peluquería en Madrid. Reserva el sillón de quien te corta.",
        primaryCta: { label: "Reservar cita", href: "/reservar" },
        secondaryCta: { label: "Ver servicios", href: "#servicios" },
      },
      {
        from: 0.36,
        to: 0.68,
        align: "end",
        title: "Manos, sillón, espejo.",
        text: "Un plano continuo, de la tijera a la luz de la calle.",
      },
      {
        from: 0.7,
        to: 1,
        align: "start",
        title: "Se sale cuando el corte está.",
        text: "La cita es con el estilista. El sillón no se comparte.",
        primaryCta: { label: "Reservar cita", href: "/reservar" },
      },
    ],
  },

  experienceSequence: {
    basePath: "/images/grava/experiencia",
    frameCount: 96,
    fileExtension: "webp",
    heightVh: 280,
    holdVh: 8,
    overlays: [
      {
        from: 0,
        to: 0.24,
        align: "start",
        title: "El corte",
        text: "La forma se decide de pie, antes de sentarse.",
      },
      {
        from: 0.26,
        to: 0.5,
        align: "end",
        title: "El color",
        text: "El tono se dice antes de mezclar.",
      },
      {
        from: 0.52,
        to: 0.74,
        align: "start",
        title: "El sillón",
        text: "Quien te atiende no cambia a mitad del servicio.",
      },
      {
        from: 0.76,
        to: 1,
        align: "end",
        title: "La calle",
        text: "El último repaso es con la luz de la ventana.",
      },
    ],
  },

  stats: [
    { value: "6", label: "Servicios" },
    { value: "3", label: "Estilistas" },
    { value: "Mar—Sáb", label: "Salón abierto" },
    { value: "Madrid", label: "Ciudad de la demo" },
  ],

  philosophy: {
    eyebrow: "El salón",
    title: "Poco en la carta.",
    highlightedTitle: "El tiempo, en el sillón.",
    description:
      "Corte, color, mechas, tratamiento y recogido. Cada servicio tiene una duración. El sillón lo ocupa quien te atiende.",
  },

  servicesIntro: {
    eyebrow: "Servicios",
    title: "Seis trabajos, con su tiempo.",
    description:
      "Servicios de demostración. No hay tarifa publicada: el importe se concreta al pedir la cita.",
    featuredLabel: "De la casa",
    cta: { label: "Reservar cita", href: "/reservar" },
  },

  services: [
    {
      id: "corte",
      number: "01",
      image: "/images/grava/servicios/01.webp",
      name: "Corte",
      description: "Forma, seco y el espejo de frente. Sin un ritual de más.",
      duration: "45 min",
      price: "",
      category: "Corte",
      featured: true,
      bookingSlug: "corte",
    },
    {
      id: "corte-peinado",
      number: "02",
      image: "/images/grava/servicios/02.webp",
      name: "Corte y peinado",
      description: "El corte y el peinado de salida, listos para la calle.",
      duration: "60 min",
      price: "",
      category: "Corte",
      featured: true,
      bookingSlug: "corte-peinado",
    },
    {
      id: "color",
      number: "03",
      image: "/images/grava/servicios/03.webp",
      name: "Color",
      description: "Un color entero. El tiempo de pose va dentro de la cita.",
      duration: "120 min",
      price: "",
      category: "Color",
      featured: true,
      bookingSlug: "color",
    },
    {
      id: "mechas",
      number: "04",
      image: "/images/grava/servicios/04.webp",
      name: "Mechas",
      description: "Mechas y el tono de base. Se dice el resultado antes de sentarse.",
      duration: "150 min",
      price: "",
      category: "Color",
      featured: false,
      bookingSlug: "mechas",
    },
    {
      id: "tratamiento",
      number: "05",
      image: "/images/grava/servicios/05.webp",
      name: "Tratamiento",
      description: "Una pasada de tratamiento, sin convertirla en otra cita.",
      duration: "40 min",
      price: "",
      category: "Cuidado",
      featured: false,
      bookingSlug: "tratamiento",
    },
    {
      id: "recogido",
      number: "06",
      image: "/images/grava/servicios/06.webp",
      name: "Recogido",
      description: "Un recogido para un día concreto. Se prueba de frente al espejo.",
      duration: "75 min",
      price: "",
      category: "Peinado",
      featured: false,
      bookingSlug: "recogido",
    },
  ],

  experience: {
    eyebrow: "El salón",
    title: "Del espejo a la calle.",
    description:
      "El corte se comprueba de pie, con la luz de la ventana. El color se mira antes de salir.",
    visualTitle: "El sillón, de cara a la calle.",
    visualDescription: "Quien corta se queda hasta el último repaso.",
    badge: "Se mira de pie",
    note: "Cada estilista tiene su sillón. Reservar a esa persona reserva el sillón.",
    image: "/images/grava/experiencia.webp",
  },

  benefits: [
    { id: "corte", label: "El corte se ve en el espejo" },
    { id: "tiempo", label: "La duración se dice al pedirla" },
    { id: "sillon", label: "El sillón va con el estilista" },
    { id: "contacto", label: "Reserva online y también por contacto" },
  ],

  teamIntro: {
    eyebrow: "Equipo",
    title: "Tres sillones, tres maneras.",
    description:
      "Corte, color y peinado. El nombre del sillón va con la persona que lo ocupa.",
  },

  professionals: [
    {
      id: "nuria-sol",
      name: "Nuria Sol",
      role: "Corte · Sillón ventana",
      initials: "NS",
      description: "Corte, peinado y recogido. Trabaja de cara a la calle.",
      specialties: ["Corte", "Recogido", "Peinado"],
      image: "/images/grava/equipo/01.webp",
    },
    {
      id: "alex-riera",
      name: "Alex Riera",
      role: "Color · Sillón color",
      initials: "AR",
      description: "Color y mechas. Dice el tono antes de mezclar.",
      specialties: ["Color", "Mechas"],
      image: "/images/grava/equipo/02.webp",
    },
    {
      id: "carmen-paz",
      name: "Carmen Paz",
      role: "Corte y tratamiento · Sillón calle",
      initials: "CP",
      description: "Corte, peinado y tratamiento. Cierra el servicio de pie.",
      specialties: ["Corte", "Tratamiento", "Peinado"],
      image: "/images/grava/equipo/03.webp",
    },
  ],

  reviewsIntro: {
    eyebrow: "Opiniones",
    title: "Lo que se comenta es el corte al salir.",
    aside: "Ejemplos de demostración. No son reseñas de un salón real.",
  },

  reviews: [
    {
      id: "lena-s",
      author: "Lena S.",
      quote: "El corte duró lo que me dijeron. Salí sin un producto de más.",
      rating: 5,
    },
    {
      id: "raul-m",
      author: "Raúl M.",
      quote: "Pedí color con Alex. El sillón era el suyo y el tono, el que habíamos hablado.",
      rating: 5,
    },
    {
      id: "noa-v",
      author: "Noa V.",
      quote: "El recogido se probó de frente al espejo, con la luz de la ventana.",
      rating: 5,
    },
  ],

  contact: {
    phoneDisplay: "+34 910 440 318",
    phoneHref: "+34910440318",
    whatsappNumber: "34910440318",
    email: "hola@grava.example",
    addressLine1: "Calle del Peine, 9",
    addressLine2: "28004 Madrid",
    city: "Madrid",
    country: "España",
  },

  openingHours: [
    { days: "Martes — Viernes", hours: "10:00 — 20:00" },
    { days: "Sábado", hours: "10:00 — 15:00" },
  ],

  contactSection: {
    eyebrow: "Reservar o escribir",
    title: "Di el servicio y con quién.",
    description:
      "Corte, color o recogido, y el estilista si ya lo tienes. Te confirmamos el hueco por el mismo canal.",
    whatsappCta: { label: "Escribir por WhatsApp" },
    phoneCta: { label: "Llamar al salón" },
    phoneLabel: "Teléfono",
    emailLabel: "Email",
    addressLabel: "Dirección",
    hoursLabel: "Horario",
    directContactLabel: "Contacto directo",
    closingNote: "Lunes cerrado. El sábado el salón cierra a las tres.",
    guidanceTitle: "Color y mechas",
    guidanceBody:
      "Si es la primera vez, di el tono de partida en el mensaje. El tiempo de pose ya va en la duración.",
    guidanceCta: "Escribir",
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
    src: `/images/grava/galeria/${number}.webp`,
    alt,
  })),

  ownerPanel: {
    eyebrow: "El panel",
    title: "La agenda de los tres sillones.",
    description:
      "Servicios, clientes y estilistas viven en el mismo panel. Las capturas se añaden cuando el panel ya tiene el tema.",
    shots: [],
  },

  footer: {
    copyright: `© ${new Date().getFullYear()} Grava. Todos los derechos reservados.`,
    credit: "Digital experience by WAC DS",
  },
};

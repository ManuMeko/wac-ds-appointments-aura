import type { BookingCopy, ManageBookingCopy } from "@/data/types";

/**
 * La web Essentials no reserva online. El tipo pide estos textos
 * y no se pintan en la home. Aura, Motorline, Salvia y Barra
 * siguen con su propia copia.
 */
export function appointmentCopy(input: {
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  description: string;
  serviceWord: string;
  professionalWord: string;
  requestCta?: string;
  requestNoun?: string;
}): { booking: BookingCopy; manageBooking: ManageBookingCopy } {
  const { serviceWord, professionalWord } = input;
  const requestCta = input.requestCta ?? "Pedir cita";
  const requestNoun = input.requestNoun ?? "cita";
  const consulta = requestNoun === "consulta";
  const requestNounTitle = consulta ? "Consulta" : "Cita";
  const offlineTitle = consulta ? "Sin agenda online" : "Sin reserva online";
  const offlineError = consulta ? "No hay agenda online." : "No hay reserva online.";

  return {
    booking: {
      eyebrow: input.eyebrow,
      titleLead: input.titleLead,
      titleAccent: input.titleAccent,
      description: input.description,
      backPrefix: "Volver a",
      steps: ["Contacto"],
      stepHeadings: [requestCta],
      chooseServiceTitle: serviceWord,
      chooseServiceDescription: consulta
        ? "En Essentials la consulta se pide por WhatsApp, teléfono o email."
        : "En Essentials la cita se pide por WhatsApp, teléfono o email.",
      loadingServices: "Cargando...",
      emptyServicesTitle: offlineTitle,
      emptyServicesBody: consulta
        ? "Escribe o llama para pedir consulta."
        : "Escribe o llama para pedir cita.",
      changeService: "← Volver",
      chooseProfessionalTitle: professionalWord,
      chooseProfessionalDescription: consulta
        ? "Se concreta al pedir la consulta."
        : "Se concreta al pedir la cita.",
      loadingProfessionals: "Cargando...",
      emptyProfessionalsTitle: offlineTitle,
      emptyProfessionalsBody: consulta
        ? "Escribe o llama para pedir consulta."
        : "Escribe o llama para pedir cita.",
      changeProfessional: "← Volver",
      dateTimeTitle: "Horario",
      withProfessional: "con",
      dateTimePrompt: "El horario está en el contacto.",
      chooseDateLabel: "Día",
      chooseDateHint: "Se acuerda por mensaje o por teléfono.",
      timesLabel: "Horas",
      slotSingular: "hueco",
      slotPlural: "huecos",
      selectDateTitle: "Día",
      selectDateHint: consulta
        ? "Se acuerda al pedir la consulta."
        : "Se acuerda al pedir la cita.",
      loadingAvailability: "Consultando...",
      emptyTimesTitle: "Sin agenda online",
      emptyTimesHint: "Escribe o llama.",
      selectTimeHint: consulta
        ? "Se acuerda al pedir la consulta."
        : "Se acuerda al pedir la cita.",
      selectedTimeLabel: "Hora",
      continueLabel: requestCta,
      changeDateTime: "← Volver",
      previousMonth: "Mes anterior",
      nextMonth: "Mes siguiente",
      selectDay: "Día",
      today: "Hoy",
      noDate: "Sin fecha",
      customerTitle: "Contacto",
      customerDescription: "WhatsApp, teléfono o email.",
      firstNameLabel: "Nombre",
      lastNameLabel: "Apellidos",
      emailLabel: "Email",
      phoneLabel: "Teléfono",
      contactHint: consulta
        ? "La consulta no se envía a un servidor."
        : "La cita no se envía a un servidor.",
      notesLabel: "Notas",
      notesPlaceholder: "Cuéntalo en el mensaje.",
      submitting: "Abriendo...",
      submit: requestCta,
      summaryEyebrow: requestNounTitle,
      summaryProfessional: professionalWord,
      summaryDate: "Día",
      summaryTime: "Hora",
      summaryDuration: "Duración",
      summaryPrice: "Importe",
      minuteShort: "min",
      minutes: "minutos",
      successEyebrow: requestNounTitle,
      successTitle: consulta
        ? "Pide la consulta por contacto"
        : "Pide la cita por contacto",
      successFallback: consulta
        ? "Esta demo no guarda consultas en un servidor."
        : "Esta demo no guarda citas en un servidor.",
      successService: serviceWord,
      successProfessional: professionalWord,
      successDateTime: "Cuándo",
      successStatus: "Estado",
      successReference: "Referencia",
      appointmentRef: `${requestNounTitle} `,
      manageCta: "Contacto",
      bookAnother: requestCta,
      errorLoadServices: offlineError,
      errorLoadProfessionals: offlineError,
      errorLoadAvailabilityDate: "No hay agenda online.",
      errorLoadAvailability: "No hay agenda online.",
      errorMissingSelection: consulta
        ? "Pide la consulta por contacto."
        : "Pide la cita por contacto.",
      errorFirstName: "Dilo en el mensaje.",
      errorContact: "Usa WhatsApp, teléfono o email.",
      errorCreate: consulta
        ? "Esta demo no crea consultas en un servidor."
        : "Esta demo no crea citas en un servidor.",
      statuses: {
        CONFIRMED: "Pedida",
        PENDING: "Por confirmar",
        COMPLETED: "Hecha",
        CANCELLED: "Cancelada",
        NO_SHOW: "No presentado",
      },
    },
    manageBooking: {
      backToBooking: `← ${requestCta}`,
      eyebrow: requestNounTitle,
      titleLead: consulta ? "La consulta se pide" : "La cita se pide",
      titleAccent: "por contacto.",
      description: consulta
        ? "Essentials no guarda ni mueve consultas en un servidor."
        : "Essentials no guarda ni mueve citas en un servidor.",
      loading: "Cargando...",
      missingTitle: consulta
        ? "No hay una consulta guardada"
        : "No hay una cita guardada",
      invalidTitle: "No hay gestión online",
      errorTitle: "No hay gestión online",
      invalidBody: "Esta demo no publica un enlace de gestión.",
      missingBody: consulta
        ? "Para pedir consulta, usa el contacto de la home."
        : "Para pedir cita, usa el contacto de la home.",
      credentialNote: consulta
        ? "No se emiten credenciales de consulta."
        : "No se emiten credenciales de cita.",
      bookCta: requestCta,
      summaryEyebrow: requestNounTitle,
      withProfessional: "con",
      dateTimeLabel: "Cuándo",
      durationLabel: "Duración",
      minutes: "minutos",
      customerLabel: "Nombre",
      referenceLabel: "Referencia",
      appointmentRef: `${requestNounTitle} `,
      rescheduleEyebrow: "Cambio",
      rescheduleTitle: consulta ? "Mover la consulta" : "Mover la cita",
      rescheduleBody: "Se hace por teléfono o por mensaje.",
      rescheduleDisabled: "No hay cambio online.",
      rescheduleClosed: consulta
        ? "Esta demo no mueve consultas en un servidor."
        : "Esta demo no mueve citas en un servidor.",
      rescheduleCta: "Escribir",
      cancelEyebrow: "Cancelación",
      cancelTitle: "Cancelar",
      cancelBody: "Se avisa por teléfono o por mensaje.",
      cancelDisabled: "No hay cancelación online.",
      cancelClosed: consulta
        ? "Esta demo no cancela consultas en un servidor."
        : "Esta demo no cancela citas en un servidor.",
      cancelCta: "Escribir",
      confirmCancelTitle: "¿Avisar?",
      confirmCancelBody: "El aviso sale por WhatsApp, teléfono o email.",
      cancelling: "Avisando...",
      confirmCancel: "Escribir",
      back: "Volver",
      newDateEyebrow: "Otro día",
      rescheduleFlowTitle: "Hablar con el equipo",
      dateLabel: "Día",
      timesLabel: "Horas",
      pickDateHint: "El horario está en la home.",
      loadingAvailability: "Consultando...",
      emptyTimes: "No hay agenda online.",
      cancelChange: "Volver",
      confirmNewTime: "Escribir",
      cancelledEyebrow: requestNounTitle,
      cancelledTitle: consulta
        ? "No hay una consulta activa en esta demo"
        : "No hay una cita activa en esta demo",
      cancelledBody: consulta
        ? "Si quieres una consulta, usa el contacto."
        : "Si quieres una cita, usa el contacto.",
      backHomePrefix: "Volver a",
      bookAnother: requestCta,
      errorLoad: consulta
        ? "No hay una consulta que recuperar."
        : "No hay una cita que recuperar.",
      errorCredentialMismatch: consulta
        ? "No hay credencial de consulta."
        : "No hay credencial de cita.",
      errorAvailabilityMismatch: "No hay agenda online.",
      errorAvailability: "No hay agenda online.",
      errorSession: consulta ? "No hay sesión de consulta." : "No hay sesión de cita.",
      errorCancel: "No hay cancelación online.",
      errorRescheduleVerify: "No hay cambio online.",
      errorRescheduleMismatch: "No hay cambio online.",
      errorReschedule: "No hay cambio online.",
      invalidDate: "Sin fecha",
      rescheduleRegionLabel: "Contacto",
    },
  };
}

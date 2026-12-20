-- Defiéndeme Abogados. Development catalog for the law-firm demo.
-- Outside Flyway. Does not create users, passwords, tokens or memberships.
-- Idempotent. Existing catalog rows are left untouched.
-- No customers and no appointments. Public prices stay at 0; the web hides them.
-- Relationships are resolved by business slug, service slug and professional email.
-- Services, team and hours follow apps/web/data/defiendeme.ts.
-- Monday to Thursday 09:00-19:00. Friday 09:00-15:00. Weekend is closed.
-- business_settings uses the same window as Motorline.

BEGIN;

INSERT INTO businesses (
    name,
    slug,
    description,
    email,
    phone,
    website_url,
    address_line_1,
    address_line_2,
    postal_code,
    city,
    state_region,
    country_code,
    timezone,
    locale,
    currency,
    logo_url,
    cover_image_url,
    primary_color,
    secondary_color,
    public_booking_enabled,
    active
)
VALUES (
    'Defiéndeme Abogados',
    'defiendeme-abogados',
    'Despacho de abogados de demostración. Reclamaciones, laboral, indemnizaciones y defensa civil, con reserva online.',
    'hola@defiendeme-demo.es',
    '+34 910 000 084',
    NULL,
    'Calle de Velázquez, 84',
    NULL,
    '28006',
    'Madrid',
    'Madrid',
    'ES',
    'Europe/Madrid',
    'es-ES',
    'EUR',
    NULL,
    NULL,
    '#0E1B2A',
    NULL,
    TRUE,
    TRUE
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO business_settings (
    business_id,
    minimum_booking_notice_minutes,
    booking_horizon_days,
    slot_interval_minutes,
    default_buffer_before_minutes,
    default_buffer_after_minutes,
    auto_confirm_appointments,
    online_cancellation_enabled,
    minimum_cancellation_notice_minutes,
    online_rescheduling_enabled,
    minimum_reschedule_notice_minutes,
    reminders_enabled,
    first_reminder_minutes_before,
    second_reminder_enabled,
    second_reminder_minutes_before,
    version
)
SELECT
    b.id,
    120,
    60,
    15,
    0,
    0,
    TRUE,
    TRUE,
    1440,
    TRUE,
    1440,
    TRUE,
    1440,
    FALSE,
    120,
    0
FROM businesses b
WHERE b.slug = 'defiendeme-abogados'
ON CONFLICT (business_id) DO NOTHING;

INSERT INTO services (
    business_id,
    name,
    slug,
    description,
    duration_minutes,
    price,
    active,
    booking_enabled
)
SELECT
    b.id,
    v.name,
    v.slug,
    v.description,
    v.duration_minutes,
    v.price,
    TRUE,
    TRUE
FROM businesses b
JOIN (
    VALUES
        (
            'Reclamaciones Bancarias y Cláusulas',
            'bancarias',
            'Gastos hipotecarios, tarjetas revolving, comisiones indebidas e IRPH. Incluye lectura de contratos, cálculo orientativo y hoja de encargo antes de reclamar. Honorarios cerrados por escrito.',
            45,
            0.00
        ),
        (
            'Derecho Laboral y Despidos',
            'laboral',
            'Despidos improcedentes, reclamación de cantidades, incapacidades y finiquitos. Incluye revisión de carta, plazos y una primera lectura de lo que se puede pedir. Te decimos el alcance antes de firmar.',
            40,
            0.00
        ),
        (
            'Accidentes e Indemnizaciones',
            'accidentes',
            'Accidentes de tráfico, lesiones, negligencias y responsabilidad civil. Incluye orden de informes, baremo orientativo y siguientes pasos. El criterio de honorarios se entrega por escrito.',
            45,
            0.00
        ),
        (
            'Consumo y Seguros',
            'consumo',
            'Reclamaciones a aseguradoras, vuelos, suministros y contratos abusivos. Incluye revisión de póliza o contrato y una vía de reclamación dicha en claro. Sin letra pequeña en el encargo.',
            35,
            0.00
        ),
        (
            'Derecho Civil y Familia',
            'civil-familia',
            'Herencias, divorcios, convenios, contratos y arrendamientos. Incluye mapa del procedimiento, documentación necesaria y plazos. Sabes qué se va a hacer y qué no entra en el encargo.',
            50,
            0.00
        ),
        (
            'Ley de Segunda Oportunidad y Deudas',
            'segunda-oportunidad',
            'Cancelación legal de deudas, acuerdos y defensa frente a embargos. Incluye inventario de deudas, requisitos y una primera lectura de viabilidad. El plan y los honorarios se cierran antes de presentar nada.',
            50,
            0.00
        )
) AS v (name, slug, description, duration_minutes, price) ON TRUE
WHERE b.slug = 'defiendeme-abogados'
ON CONFLICT (business_id, slug) DO NOTHING;

INSERT INTO professionals (
    business_id,
    first_name,
    last_name,
    display_name,
    email,
    phone,
    bio,
    active,
    booking_enabled
)
SELECT
    b.id,
    v.first_name,
    v.last_name,
    v.display_name,
    v.email,
    NULL,
    v.bio,
    TRUE,
    TRUE
FROM businesses b
JOIN (
    VALUES
        (
            'Javier',
            'Mendoza',
            'Javier Mendoza · Socio Director',
            'javier.mendoza@defiendeme-demo.es',
            'Reclamaciones bancarias, cláusulas y defensa civil. Explica el recorrido y cierra la hoja de encargo antes de actuar.'
        ),
        (
            'Clara',
            'Domínguez',
            'Clara Domínguez · Socia',
            'clara.dominguez@defiendeme-demo.es',
            'Despidos, cantidades e incapacidades. Revisa plazos y te dice qué se puede reclamar antes de presentar nada.'
        ),
        (
            'Rubén',
            'Alcaraz',
            'Rubén Alcaraz · Abogado Senior',
            'ruben.alcaraz@defiendeme-demo.es',
            'Accidentes, seguros y deudas. Ordena informes y te acompaña hasta la resolución o el acuerdo.'
        )
) AS v (first_name, last_name, display_name, email, bio) ON TRUE
WHERE b.slug = 'defiendeme-abogados'
  AND NOT EXISTS (
      SELECT 1
      FROM professionals p
      WHERE p.business_id = b.id
        AND lower(p.email) = lower(v.email)
  );

INSERT INTO professional_services (
    professional_id,
    service_id
)
SELECT
    p.id,
    s.id
FROM businesses b
JOIN (
    VALUES
        ('javier.mendoza@defiendeme-demo.es', 'bancarias'),
        ('javier.mendoza@defiendeme-demo.es', 'civil-familia'),
        ('javier.mendoza@defiendeme-demo.es', 'consumo'),
        ('clara.dominguez@defiendeme-demo.es', 'laboral'),
        ('ruben.alcaraz@defiendeme-demo.es', 'accidentes'),
        ('ruben.alcaraz@defiendeme-demo.es', 'consumo'),
        ('ruben.alcaraz@defiendeme-demo.es', 'segunda-oportunidad')
) AS v (professional_email, service_slug) ON TRUE
JOIN professionals p
    ON p.business_id = b.id
   AND lower(p.email) = lower(v.professional_email)
JOIN services s
    ON s.business_id = b.id
   AND s.slug = v.service_slug
WHERE b.slug = 'defiendeme-abogados'
ON CONFLICT (professional_id, service_id) DO NOTHING;

INSERT INTO professional_availability (
    professional_id,
    day_of_week,
    start_time,
    end_time,
    active
)
SELECT
    p.id,
    d.day_of_week,
    d.start_time,
    d.end_time,
    TRUE
FROM businesses b
JOIN professionals p
    ON p.business_id = b.id
JOIN (
    VALUES
        ('MONDAY', TIME '09:00', TIME '19:00'),
        ('TUESDAY', TIME '09:00', TIME '19:00'),
        ('WEDNESDAY', TIME '09:00', TIME '19:00'),
        ('THURSDAY', TIME '09:00', TIME '19:00'),
        ('FRIDAY', TIME '09:00', TIME '15:00')
) AS d (day_of_week, start_time, end_time) ON TRUE
WHERE b.slug = 'defiendeme-abogados'
  AND lower(p.email) IN (
      'javier.mendoza@defiendeme-demo.es',
      'clara.dominguez@defiendeme-demo.es',
      'ruben.alcaraz@defiendeme-demo.es'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM professional_availability a
      WHERE a.professional_id = p.id
        AND a.day_of_week = d.day_of_week
        AND a.start_time = d.start_time
        AND a.end_time = d.end_time
  );

COMMIT;

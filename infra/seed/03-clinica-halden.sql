-- Clínica Halden. Development catalog for the dental demo.
-- Outside Flyway. Does not create users, passwords, tokens or memberships.
-- Idempotent. Existing catalog rows are left untouched.
-- No customers and no appointments. Public prices stay at 0; the web hides them.
-- Relationships are resolved by business slug, service slug and professional email.
-- Services, team and hours follow apps/web/data/halden.ts.
-- Tuesday to Friday 09:30-20:00. Saturday 10:00-14:00 for Elena Voss and Nuria Calvo.
-- Hugo Ferrer has no Saturday. Monday is closed.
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
    'Clínica Halden',
    'clinica-halden',
    'Clínica dental de demostración. La visita se explica antes de empezar y la cita se reserva online.',
    'hola@clinica-halden.example',
    '+34 910 440 210',
    NULL,
    'Calle de la Clínica, 12',
    NULL,
    '28004',
    'Madrid',
    'Madrid',
    'ES',
    'Europe/Madrid',
    'es-ES',
    'EUR',
    NULL,
    NULL,
    '#0F6E78',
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
WHERE b.slug = 'clinica-halden'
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
            'Primera visita',
            'primera-visita',
            'Motivo, exploración y un plan dicho en claro, sin lista de más.',
            40,
            0.00
        ),
        (
            'Higiene',
            'higiene',
            'Limpieza y una indicación de qué vigilar hasta la siguiente visita.',
            45,
            0.00
        ),
        (
            'Empaste',
            'empaste',
            'Una caries, un empaste. Se dice qué pieza y cuánto dura antes de empezar.',
            50,
            0.00
        ),
        (
            'Urgencia',
            'urgencia',
            'Dolor o un golpe. Se mira la pieza y se decide el siguiente paso.',
            30,
            0.00
        ),
        (
            'Blanqueamiento en clínica',
            'blanqueamiento',
            'Una sesión en gabinete, con el tono de partida y el de salida a la vista.',
            75,
            0.00
        ),
        (
            'Endodoncia, una sesión',
            'endodoncia',
            'Una sesión de conductos. Si hace falta otra, se dice al terminar.',
            90,
            0.00
        )
) AS v (name, slug, description, duration_minutes, price) ON TRUE
WHERE b.slug = 'clinica-halden'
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
            'Elena',
            'Voss',
            'Elena Voss · Sillón 1',
            'elena.voss@clinica-halden.example',
            'Primera visita, higiene, empastes y urgencias. Explica la pieza antes de tocarla.'
        ),
        (
            'Hugo',
            'Ferrer',
            'Hugo Ferrer · Sillón 2',
            'hugo.ferrer@clinica-halden.example',
            'Conductos y urgencias. Si la sesión no cabe en una cita, lo dice al terminar.'
        ),
        (
            'Nuria',
            'Calvo',
            'Nuria Calvo · Sillón 3',
            'nuria.calvo@clinica-halden.example',
            'Higiene y blanqueamiento en clínica. Deja por escrito qué vigilar.'
        )
) AS v (first_name, last_name, display_name, email, bio) ON TRUE
WHERE b.slug = 'clinica-halden'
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
        ('elena.voss@clinica-halden.example', 'primera-visita'),
        ('elena.voss@clinica-halden.example', 'higiene'),
        ('elena.voss@clinica-halden.example', 'empaste'),
        ('elena.voss@clinica-halden.example', 'urgencia'),
        ('hugo.ferrer@clinica-halden.example', 'primera-visita'),
        ('hugo.ferrer@clinica-halden.example', 'urgencia'),
        ('hugo.ferrer@clinica-halden.example', 'endodoncia'),
        ('nuria.calvo@clinica-halden.example', 'higiene'),
        ('nuria.calvo@clinica-halden.example', 'blanqueamiento')
) AS v (professional_email, service_slug) ON TRUE
JOIN professionals p
    ON p.business_id = b.id
   AND lower(p.email) = lower(v.professional_email)
JOIN services s
    ON s.business_id = b.id
   AND s.slug = v.service_slug
WHERE b.slug = 'clinica-halden'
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
        ('TUESDAY', TIME '09:30', TIME '20:00'),
        ('WEDNESDAY', TIME '09:30', TIME '20:00'),
        ('THURSDAY', TIME '09:30', TIME '20:00'),
        ('FRIDAY', TIME '09:30', TIME '20:00'),
        ('SATURDAY', TIME '10:00', TIME '14:00')
) AS d (day_of_week, start_time, end_time) ON TRUE
WHERE b.slug = 'clinica-halden'
  AND lower(p.email) IN (
      'elena.voss@clinica-halden.example',
      'nuria.calvo@clinica-halden.example'
  )
  AND NOT EXISTS (
      SELECT 1
      FROM professional_availability a
      WHERE a.professional_id = p.id
        AND a.day_of_week = d.day_of_week
        AND a.start_time = d.start_time
        AND a.end_time = d.end_time
  );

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
        ('TUESDAY', TIME '09:30', TIME '20:00'),
        ('WEDNESDAY', TIME '09:30', TIME '20:00'),
        ('THURSDAY', TIME '09:30', TIME '20:00'),
        ('FRIDAY', TIME '09:30', TIME '20:00')
) AS d (day_of_week, start_time, end_time) ON TRUE
WHERE b.slug = 'clinica-halden'
  AND lower(p.email) = 'hugo.ferrer@clinica-halden.example'
  AND NOT EXISTS (
      SELECT 1
      FROM professional_availability a
      WHERE a.professional_id = p.id
        AND a.day_of_week = d.day_of_week
        AND a.start_time = d.start_time
        AND a.end_time = d.end_time
  );

COMMIT;

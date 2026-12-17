-- Grava. Development catalog for the hair-salon demo.
-- Outside Flyway. Does not create users, passwords, tokens or memberships.
-- Idempotent. Existing catalog rows are left untouched.
-- No customers and no appointments. Public prices stay at 0; the web hides them.
-- Relationships are resolved by business slug, service slug and professional email.
-- Services, team and hours follow apps/web/data/grava.ts.
-- Tuesday to Friday 10:00-20:00. Saturday 10:00-15:00. Monday is closed.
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
    'Grava',
    'grava',
    'Peluquería de demostración. Corte, color y recogido, con reserva online.',
    'hola@grava.example',
    '+34 910 440 318',
    NULL,
    'Calle del Peine, 9',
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
    '#1E3A8A',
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
WHERE b.slug = 'grava'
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
            'Corte',
            'corte',
            'Forma, seco y el espejo de frente. Sin un ritual de más.',
            45,
            0.00
        ),
        (
            'Corte y peinado',
            'corte-peinado',
            'El corte y el peinado de salida, listos para la calle.',
            60,
            0.00
        ),
        (
            'Color',
            'color',
            'Un color entero. El tiempo de pose va dentro de la cita.',
            120,
            0.00
        ),
        (
            'Mechas',
            'mechas',
            'Mechas y el tono de base. Se dice el resultado antes de sentarse.',
            150,
            0.00
        ),
        (
            'Tratamiento',
            'tratamiento',
            'Una pasada de tratamiento, sin convertirla en otra cita.',
            40,
            0.00
        ),
        (
            'Recogido',
            'recogido',
            'Un recogido para un día concreto. Se prueba de frente al espejo.',
            75,
            0.00
        )
) AS v (name, slug, description, duration_minutes, price) ON TRUE
WHERE b.slug = 'grava'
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
            'Nuria',
            'Sol',
            'Nuria Sol · Sillón ventana',
            'nuria.sol@grava.example',
            'Corte, peinado y recogido. Trabaja de cara a la calle.'
        ),
        (
            'Alex',
            'Riera',
            'Alex Riera · Sillón color',
            'alex.riera@grava.example',
            'Color y mechas. Dice el tono antes de mezclar.'
        ),
        (
            'Carmen',
            'Paz',
            'Carmen Paz · Sillón calle',
            'carmen.paz@grava.example',
            'Corte, peinado y tratamiento. Cierra el servicio de pie.'
        )
) AS v (first_name, last_name, display_name, email, bio) ON TRUE
WHERE b.slug = 'grava'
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
        ('nuria.sol@grava.example', 'corte'),
        ('nuria.sol@grava.example', 'corte-peinado'),
        ('nuria.sol@grava.example', 'recogido'),
        ('alex.riera@grava.example', 'color'),
        ('alex.riera@grava.example', 'mechas'),
        ('carmen.paz@grava.example', 'corte'),
        ('carmen.paz@grava.example', 'corte-peinado'),
        ('carmen.paz@grava.example', 'tratamiento')
) AS v (professional_email, service_slug) ON TRUE
JOIN professionals p
    ON p.business_id = b.id
   AND lower(p.email) = lower(v.professional_email)
JOIN services s
    ON s.business_id = b.id
   AND s.slug = v.service_slug
WHERE b.slug = 'grava'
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
        ('TUESDAY', TIME '10:00', TIME '20:00'),
        ('WEDNESDAY', TIME '10:00', TIME '20:00'),
        ('THURSDAY', TIME '10:00', TIME '20:00'),
        ('FRIDAY', TIME '10:00', TIME '20:00'),
        ('SATURDAY', TIME '10:00', TIME '15:00')
) AS d (day_of_week, start_time, end_time) ON TRUE
WHERE b.slug = 'grava'
  AND lower(p.email) IN (
      'nuria.sol@grava.example',
      'alex.riera@grava.example',
      'carmen.paz@grava.example'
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

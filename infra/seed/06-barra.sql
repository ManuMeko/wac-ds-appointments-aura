-- Bar La Esquina. Development catalog for the bar demo.
-- Outside Flyway. Does not create users, passwords, tokens or memberships.
-- Idempotent. Existing catalog rows are left untouched.
-- No customers and no appointments. Public prices stay at 0; the web hides them.
-- Relationships are resolved by business slug, service slug and professional email.
-- Services, team and hours follow apps/web/data/barra.ts.
-- Public hours are 12:00-00:30 Europe/Madrid.
-- Availability cannot cross midnight (start_time < end_time), and a booking
-- must fit inside the same-day window. The bookable range is 12:00-23:30 so a
-- 90-minute table can start at 22:00. Overnight 00:00-00:30 is recorded for
-- the following weekday; those short windows do not yield 60-120 minute slots.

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
    'Bar La Esquina',
    'barra',
    'Bar de barrio de demostración en Embajadores. Cañas, tapas, menú del día y reserva de mesa online.',
    'hola@barra.wacds.es',
    '+34 910 448 217',
    'https://barra.wacds.es',
    'Calle de Embajadores, 47',
    NULL,
    '28012',
    'Madrid',
    'Madrid',
    'ES',
    'Europe/Madrid',
    'es-ES',
    'EUR',
    NULL,
    NULL,
    '#1B4336',
    '#C6A15A',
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
    60,
    30,
    30,
    0,
    0,
    TRUE,
    TRUE,
    120,
    TRUE,
    120,
    TRUE,
    180,
    FALSE,
    60,
    0
FROM businesses b
WHERE b.slug = 'barra'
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
            'Mesa en Salón',
            'mesa-salon',
            'Mesa en el salón del bar, junto al azulejo y la tele. La reserva guarda el sitio; la carta se pide al sentarse.',
            90,
            0.00
        ),
        (
            'Mesa en Terraza',
            'mesa-terraza',
            'Mesa en terraza, en Embajadores, si el tiempo acompaña. La sala confirma al llegar.',
            90,
            0.00
        ),
        (
            'Barra / Tardeo',
            'barra-tardeo',
            'Sitio en barra para el tardeo: caña, tapa y el partido si lo hay.',
            60,
            0.00
        ),
        (
            'Menú del día / Grupo',
            'menu-grupo',
            'Mesa para el menú del día o para un grupo. A partir de seis, deja el recado en las notas.',
            120,
            0.00
        )
) AS v (name, slug, description, duration_minutes, price) ON TRUE
WHERE b.slug = 'barra'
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
            'Rafa',
            'Soler',
            'Rafa Soler · La barra',
            'rafa.soler@barra.wacds.es',
            'Tira las cañas y recibe el tardeo. El partido, si lo hay, se ve desde la barra.'
        ),
        (
            'Loli',
            'Amenábar',
            'Loli Amenábar · Cocina',
            'loli.amenabar@barra.wacds.es',
            'La tortilla, el menú del día y lo que salga de la plancha.'
        ),
        (
            'Nico',
            'Herrera',
            'Nico Herrera · Sala',
            'nico.herrera@barra.wacds.es',
            'Reparte salón y terraza y cierra la mesa cuando toca.'
        )
) AS v (first_name, last_name, display_name, email, bio) ON TRUE
WHERE b.slug = 'barra'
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
        ('rafa.soler@barra.wacds.es', 'barra-tardeo'),
        ('rafa.soler@barra.wacds.es', 'mesa-salon'),
        ('nico.herrera@barra.wacds.es', 'mesa-salon'),
        ('nico.herrera@barra.wacds.es', 'mesa-terraza'),
        ('loli.amenabar@barra.wacds.es', 'menu-grupo'),
        ('nico.herrera@barra.wacds.es', 'menu-grupo')
) AS v (professional_email, service_slug) ON TRUE
JOIN professionals p
    ON p.business_id = b.id
   AND lower(p.email) = lower(v.professional_email)
JOIN services s
    ON s.business_id = b.id
   AND s.slug = v.service_slug
WHERE b.slug = 'barra'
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
        ('MONDAY', TIME '00:00', TIME '00:30'),
        ('MONDAY', TIME '12:00', TIME '23:30'),
        ('TUESDAY', TIME '00:00', TIME '00:30'),
        ('TUESDAY', TIME '12:00', TIME '23:30'),
        ('WEDNESDAY', TIME '00:00', TIME '00:30'),
        ('WEDNESDAY', TIME '12:00', TIME '23:30'),
        ('THURSDAY', TIME '00:00', TIME '00:30'),
        ('THURSDAY', TIME '12:00', TIME '23:30'),
        ('FRIDAY', TIME '00:00', TIME '00:30'),
        ('FRIDAY', TIME '12:00', TIME '23:30'),
        ('SATURDAY', TIME '00:00', TIME '00:30'),
        ('SATURDAY', TIME '12:00', TIME '23:30'),
        ('SUNDAY', TIME '00:00', TIME '00:30'),
        ('SUNDAY', TIME '12:00', TIME '23:30')
) AS d (day_of_week, start_time, end_time) ON TRUE
WHERE b.slug = 'barra'
  AND lower(p.email) IN (
      'rafa.soler@barra.wacds.es',
      'loli.amenabar@barra.wacds.es',
      'nico.herrera@barra.wacds.es'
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

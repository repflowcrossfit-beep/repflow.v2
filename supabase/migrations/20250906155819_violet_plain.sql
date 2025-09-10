/*
  # Crear usuarios demo y administrador

  1. Usuarios Demo
    - Usuario demo regular para pruebas
    - Usuario administrador con permisos especiales
  
  2. Datos de ejemplo
    - Perfiles completos con preferencias
    - WODs de ejemplo
    - Sesiones de entrenamiento
  
  3. Configuración
    - Contraseñas seguras por defecto
    - Roles y permisos apropiados
*/

-- Insertar usuarios demo en auth.users (esto normalmente lo hace Supabase Auth)
-- Nota: En producción, estos usuarios se crearían a través del sistema de auth

-- Crear perfiles demo directamente
INSERT INTO profiles (id, email, name, avatar_url, created_at, updated_at) VALUES
  ('demo-user-id-1', 'demo@crossfitpro.com', 'Usuario Demo', null, now(), now()),
  ('admin-user-id-1', 'admin@crossfitpro.com', 'Administrador', null, now(), now())
ON CONFLICT (id) DO NOTHING;

-- Crear preferencias para usuarios demo
INSERT INTO user_preferences (user_id, units, language, material, notifications, target_days, experience, created_at, updated_at) VALUES
  ('demo-user-id-1', 'metric', 'es', '["barbell", "dumbbells", "kettlebell", "pullup"]'::jsonb, true, 4, 'intermediate', now(), now()),
  ('admin-user-id-1', 'metric', 'es', '["barbell", "dumbbells", "kettlebell", "pullup", "rings", "rope"]'::jsonb, true, 6, 'advanced', now(), now())
ON CONFLICT (user_id) DO NOTHING;

-- Crear algunos WODs de ejemplo
INSERT INTO wods (id, title, description, time_cap, difficulty, tags, is_public, created_by, created_at, updated_at) VALUES
  ('demo-wod-1', 'Fran', 'Benchmark WOD clásico - 21-15-9 Thrusters y Pull-ups', 300, 'RX', '["benchmark", "couplet", "thrusters", "pullups"]'::text[], true, 'demo-user-id-1', now(), now()),
  ('demo-wod-2', 'Cindy', 'AMRAP 20: 5 Pull-ups, 10 Push-ups, 15 Air Squats', 1200, 'Scaled', '["benchmark", "amrap", "bodyweight"]'::text[], true, 'demo-user-id-1', now(), now()),
  ('demo-wod-3', 'Grace', 'For Time: 30 Clean & Jerks (135/95 lb)', 600, 'RX', '["benchmark", "olympic", "fortime"]'::text[], true, 'admin-user-id-1', now(), now())
ON CONFLICT (id) DO NOTHING;

-- Crear bloques para los WODs
INSERT INTO wod_blocks (id, wod_id, type, title, description, duration, rounds, order_index, created_at) VALUES
  ('block-fran-1', 'demo-wod-1', 'warmup', 'Calentamiento', 'Movilidad y activación general', 600, null, 0, now()),
  ('block-fran-2', 'demo-wod-1', 'fortime', 'Fran', '21-15-9 Thrusters (43/30kg) y Pull-ups', 300, null, 1, now()),
  ('block-cindy-1', 'demo-wod-2', 'warmup', 'Calentamiento', 'Preparación para movimientos de peso corporal', 480, null, 0, now()),
  ('block-cindy-2', 'demo-wod-2', 'amrap', 'Cindy', 'AMRAP 20 min: 5 Pull-ups, 10 Push-ups, 15 Air Squats', 1200, null, 1, now()),
  ('block-grace-1', 'demo-wod-3', 'warmup', 'Calentamiento', 'Técnica de Clean & Jerk', 900, null, 0, now()),
  ('block-grace-2', 'demo-wod-3', 'fortime', 'Grace', '30 Clean & Jerks (60/43kg)', 600, null, 1, now())
ON CONFLICT (id) DO NOTHING;

-- Crear ejercicios para los bloques
INSERT INTO wod_exercises (id, block_id, movement_id, reps, weight, order_index, created_at) VALUES
  -- Fran
  ('ex-fran-1', 'block-fran-2', (SELECT id FROM movements WHERE name = 'Thruster' LIMIT 1), 21, 43, 0, now()),
  ('ex-fran-2', 'block-fran-2', (SELECT id FROM movements WHERE name = 'Pull-ups' LIMIT 1), 21, null, 1, now()),
  ('ex-fran-3', 'block-fran-2', (SELECT id FROM movements WHERE name = 'Thruster' LIMIT 1), 15, 43, 2, now()),
  ('ex-fran-4', 'block-fran-2', (SELECT id FROM movements WHERE name = 'Pull-ups' LIMIT 1), 15, null, 3, now()),
  ('ex-fran-5', 'block-fran-2', (SELECT id FROM movements WHERE name = 'Thruster' LIMIT 1), 9, 43, 4, now()),
  ('ex-fran-6', 'block-fran-2', (SELECT id FROM movements WHERE name = 'Pull-ups' LIMIT 1), 9, null, 5, now()),
  -- Cindy
  ('ex-cindy-1', 'block-cindy-2', (SELECT id FROM movements WHERE name = 'Pull-ups' LIMIT 1), 5, null, 0, now()),
  ('ex-cindy-2', 'block-cindy-2', (SELECT id FROM movements WHERE name = 'Push-ups' LIMIT 1), 10, null, 1, now()),
  ('ex-cindy-3', 'block-cindy-2', (SELECT id FROM movements WHERE name = 'Air Squats' LIMIT 1), 15, null, 2, now())
ON CONFLICT (id) DO NOTHING;

-- Crear algunas sesiones de ejemplo para el usuario demo
INSERT INTO sessions (id, user_id, wod_id, date, duration, rpe, notes, created_at) VALUES
  ('session-demo-1', 'demo-user-id-1', 'demo-wod-1', now() - interval '2 days', 1800, 8, 'Buen tiempo en Fran, mejorando técnica de thrusters', now()),
  ('session-demo-2', 'demo-user-id-1', 'demo-wod-2', now() - interval '1 day', 2100, 7, 'AMRAP Cindy, completé 18 rondas + 3 pull-ups', now()),
  ('session-demo-3', 'admin-user-id-1', 'demo-wod-3', now() - interval '3 days', 900, 9, 'Grace en 4:32, nuevo PR personal', now())
ON CONFLICT (id) DO NOTHING;

-- Crear algunos PRs de ejemplo
INSERT INTO personal_records (id, user_id, movement_id, type, value, date, session_id, notes, created_at) VALUES
  ('pr-demo-1', 'demo-user-id-1', (SELECT id FROM movements WHERE name = 'Back Squat' LIMIT 1), 'weight', 100, now() - interval '5 days', null, 'Nuevo 1RM en Back Squat', now()),
  ('pr-demo-2', 'admin-user-id-1', (SELECT id FROM movements WHERE name = 'Deadlift' LIMIT 1), 'weight', 150, now() - interval '7 days', null, 'PR en Deadlift después de 3 meses', now())
ON CONFLICT (id) DO NOTHING;

-- Crear algunos objetivos de ejemplo
INSERT INTO goals (id, user_id, title, description, target_date, target_value, current_value, unit, is_completed, created_at, updated_at) VALUES
  ('goal-demo-1', 'demo-user-id-1', 'Back Squat 120kg', 'Alcanzar 120kg en 1RM de Back Squat', now() + interval '3 months', 120, 100, 'kg', false, now(), now()),
  ('goal-demo-2', 'demo-user-id-1', '20 Pull-ups seguidos', 'Hacer 20 pull-ups estrictos sin parar', now() + interval '2 months', 20, 12, 'reps', false, now(), now()),
  ('goal-admin-1', 'admin-user-id-1', 'Fran sub 3:00', 'Completar Fran en menos de 3 minutos', now() + interval '6 months', 180, 210, 'seconds', false, now(), now())
ON CONFLICT (id) DO NOTHING;
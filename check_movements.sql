-- Consultar los movimientos disponibles en movements_detailed
SELECT id, name, category, subcategory 
FROM movements_detailed 
ORDER BY category, name;

-- Buscar movimientos específicos que necesitamos
SELECT 'Mountain Climbers' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%mountain%' OR name ILIKE '%climber%'
UNION ALL
SELECT 'Push-ups' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%push%'
UNION ALL
SELECT 'Pull-ups' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%pull%'
UNION ALL
SELECT 'Front Squat' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%squat%' AND name ILIKE '%front%'
UNION ALL
SELECT 'Air Squats' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%squat%' AND (name ILIKE '%air%' OR name ILIKE '%body%')
UNION ALL
SELECT 'Burpees' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%burpee%'
UNION ALL
SELECT 'Kettlebell Swings' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%kettlebell%' OR name ILIKE '%swing%'
UNION ALL
SELECT 'Wall Balls' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%wall%' AND name ILIKE '%ball%'
UNION ALL
SELECT 'Box Jumps' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%box%' AND name ILIKE '%jump%'
UNION ALL
SELECT 'Running' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%run%'
UNION ALL
SELECT 'Rowing' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%row%'
UNION ALL
SELECT 'Double Unders' as search_term, id, name FROM movements_detailed WHERE name ILIKE '%double%' OR (name ILIKE '%jump%' AND name ILIKE '%rope%');

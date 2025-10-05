/*
  # Добавление настройки выходных дней

  1. Изменения
    - Добавляем настройку weekend_days для указания выходных дней недели
*/

-- Добавляем настройку выходных дней
INSERT INTO settings (key, value) VALUES
  ('weekend_days', '0,6')
ON CONFLICT (key) DO NOTHING;
/*
  # Добавление поля payment_status в таблицу bookings

  1. Изменения
    - Добавляем поле payment_status в таблицу bookings
    - Устанавливаем значение по умолчанию 'paid'
    - Обновляем существующие записи
*/

-- Добавляем поле payment_status
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'bookings' AND column_name = 'payment_status'
  ) THEN
    ALTER TABLE bookings ADD COLUMN payment_status text DEFAULT 'paid' CHECK (payment_status IN ('paid', 'unpaid'));
  END IF;
END $$;

-- Обновляем существующие записи
UPDATE bookings SET payment_status = 'paid' WHERE payment_status IS NULL;
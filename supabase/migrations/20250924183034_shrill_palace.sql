/*
  # Создание таблиц для админки

  1. Новые таблицы
    - `webinars` - вебинары
    - `webinar_videos` - видео для вебинаров
    - `webinar_documents` - документы для вебинаров
    - `bookings` - бронирования
    - `blocked_times` - заблокированное время
    - `settings` - настройки системы
    - `service_prices` - цены на услуги

  2. Безопасность
    - Все таблицы без RLS для упрощения (как указано в требованиях)
*/

-- Таблица вебинаров
CREATE TABLE IF NOT EXISTS webinars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  price integer NOT NULL DEFAULT 0,
  published boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Таблица видео для вебинаров
CREATE TABLE IF NOT EXISTS webinar_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webinar_id uuid REFERENCES webinars(id) ON DELETE CASCADE,
  video_path text NOT NULL,
  title text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Таблица документов для вебинаров
CREATE TABLE IF NOT EXISTS webinar_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webinar_id uuid REFERENCES webinars(id) ON DELETE CASCADE,
  document_path text NOT NULL,
  title text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Таблица бронирований
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_type text NOT NULL CHECK (service_type IN ('individual', 'couple', 'supervision')),
  client_name text NOT NULL,
  client_contact text NOT NULL,
  booking_date date NOT NULL,
  booking_time time NOT NULL,
  status text DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  created_at timestamptz DEFAULT now()
);

-- Таблица заблокированного времени
CREATE TABLE IF NOT EXISTS blocked_times (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL,
  time time NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(date, time)
);

-- Таблица настроек
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text NOT NULL,
  updated_at timestamptz DEFAULT now()
);

-- Таблица цен на услуги
CREATE TABLE IF NOT EXISTS service_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_name text UNIQUE NOT NULL,
  price integer NOT NULL DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- Вставляем начальные настройки
INSERT INTO settings (key, value) VALUES
  ('admin_login', 'admin'),
  ('admin_password', 'admin123'),
  ('work_hours_start', '09:00'),
  ('work_hours_end', '18:00'),
  ('telegram_bot_token', ''),
  ('telegram_chat_id', ''),
  ('instagram', '@sofia.sholokhova'),
  ('telegram', '@sofia_psychologist'),
  ('email', 'sofia@example.com'),
  ('phone', '+7 (999) 123-45-67')
ON CONFLICT (key) DO NOTHING;

-- Вставляем начальные цены
INSERT INTO service_prices (service_name, price) VALUES
  ('individual', 8000),
  ('couple', 12000),
  ('supervision', 6000)
ON CONFLICT (service_name) DO NOTHING;
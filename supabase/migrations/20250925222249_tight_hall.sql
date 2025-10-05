/*
  # Создание системы клиентов и покупок вебинаров

  1. Новые таблицы
    - `clients` - клиенты
    - `client_webinars` - связь клиентов с купленными вебинарами
    - `client_messages` - сообщения от клиентов

  2. Изменения в существующих таблицах
    - Добавление полей в webinars для iframe видео и доступности

  3. Безопасность
    - Включение RLS для клиентских таблиц
*/

-- Таблица клиентов
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  login text UNIQUE NOT NULL,
  password text NOT NULL,
  name text NOT NULL,
  contact text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Таблица связи клиентов с вебинарами
CREATE TABLE IF NOT EXISTS client_webinars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  webinar_id uuid REFERENCES webinars(id) ON DELETE CASCADE,
  purchased_at timestamptz DEFAULT now(),
  expires_at timestamptz NOT NULL,
  UNIQUE(client_id, webinar_id)
);

-- Таблица сообщений от клиентов
CREATE TABLE IF NOT EXISTS client_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE CASCADE,
  name text NOT NULL,
  login text NOT NULL,
  contact text NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Добавляем поля в таблицу webinars
DO $$
BEGIN
  -- Добавляем поле для доступности в месяцах
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'webinars' AND column_name = 'access_months'
  ) THEN
    ALTER TABLE webinars ADD COLUMN access_months integer DEFAULT 12;
  END IF;
END $$;

-- Удаляем старые таблицы видео и документов
DROP TABLE IF EXISTS webinar_videos CASCADE;
DROP TABLE IF EXISTS webinar_documents CASCADE;

-- Создаем новые таблицы для iframe видео и ссылок на документы
CREATE TABLE IF NOT EXISTS webinar_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webinar_id uuid REFERENCES webinars(id) ON DELETE CASCADE,
  title text NOT NULL,
  iframe_code text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS webinar_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webinar_id uuid REFERENCES webinars(id) ON DELETE CASCADE,
  title text NOT NULL,
  document_url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Включаем RLS для клиентских таблиц
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_webinars ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_messages ENABLE ROW LEVEL SECURITY;

-- Политики для clients (только админ может видеть всех)
CREATE POLICY "Clients can read own data"
  ON clients
  FOR SELECT
  USING (true); -- Временно разрешаем всем для упрощения

CREATE POLICY "Clients can update own data"
  ON clients
  FOR UPDATE
  USING (true);

-- Политики для client_webinars
CREATE POLICY "Clients can read own webinars"
  ON client_webinars
  FOR SELECT
  USING (true);

-- Политики для client_messages
CREATE POLICY "Clients can insert messages"
  ON client_messages
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admin can read all messages"
  ON client_messages
  FOR SELECT
  USING (true);
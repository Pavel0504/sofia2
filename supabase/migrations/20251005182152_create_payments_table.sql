/*
  # Create payments table for Prodamus integration

  1. New Tables
    - `payments`
      - `id` (uuid, primary key)
      - `order_id` (text, unique) - Order ID from our system
      - `order_num` (text) - Order number from Prodamus
      - `customer_phone` (text) - Customer phone number
      - `customer_email` (text) - Customer email
      - `payment_status` (text) - Payment status (success, failed, etc.)
      - `payment_type` (text) - Payment method used
      - `payment_date` (timestamptz) - Date of payment
      - `amount` (numeric) - Payment amount
      - `products` (jsonb) - Products data from payment
      - `webhook_data` (jsonb) - Full webhook data for debugging
      - `created_at` (timestamptz) - Record creation timestamp

  2. Security
    - Enable RLS on `payments` table
    - Add policy for admin users to read payment data
*/

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text UNIQUE NOT NULL,
  order_num text,
  customer_phone text,
  customer_email text,
  payment_status text NOT NULL,
  payment_type text,
  payment_date timestamptz,
  amount numeric NOT NULL DEFAULT 0,
  products jsonb,
  webhook_data jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin users can view all payments"
  ON payments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.uid() = id
      AND email = 'admin@sofia-psychologist.com'
    )
  );

CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_status ON payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at DESC);

-- create_tables.sql

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name TEXT,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  password_hash TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  title TEXT,
  description TEXT,
  image_url TEXT,
  post_type TEXT, -- 'free' | 'premium' | package name
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS purchases (
  id SERIAL PRIMARY KEY,
  user_email TEXT NOT NULL,
  phone TEXT,
  package_name TEXT,
  amount INTEGER,
  days INTEGER,
  status TEXT DEFAULT 'pending', -- pending|paid|approved|rejected
  mpesa_checkout_request_id TEXT,
  mpesa_mpesa_receipt_number TEXT,
  mpesa_transaction_date TIMESTAMP,
  expiry TIMESTAMP,
  created_at TIMESTAMP DEFAULT now()
);

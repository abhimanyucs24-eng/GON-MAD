-- Run this in your Supabase SQL Editor to initialize tables

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  upc TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  brand TEXT,
  image TEXT
);

-- Prices Table
CREATE TABLE IF NOT EXISTS prices (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  source TEXT NOT NULL,
  price NUMERIC NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Watchlist Table
CREATE TABLE IF NOT EXISTS watchlist (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  target_price NUMERIC,
  last_notified_price NUMERIC
);

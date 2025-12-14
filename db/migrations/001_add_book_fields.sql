-- Migration: Add genre, year, and cover_url fields to books table
-- This migration adds new fields that were added to the schema

-- Add genre field if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'books' AND column_name = 'genre'
    ) THEN
        ALTER TABLE books ADD COLUMN genre TEXT DEFAULT '';
    END IF;
END $$;

-- Add year field if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'books' AND column_name = 'year'
    ) THEN
        ALTER TABLE books ADD COLUMN year INTEGER;
    END IF;
END $$;

-- Add cover_url field if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'books' AND column_name = 'cover_url'
    ) THEN
        ALTER TABLE books ADD COLUMN cover_url TEXT;
    END IF;
END $$;




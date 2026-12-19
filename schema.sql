PRAGMA foreign_keys = ON;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS categories;
CREATE TABLE categories (
id INTEGER PRIMARY KEY,
name TEXT NOT NULL UNIQUE CHECK (length(trim(name)) > 0),
slug TEXT NOT NULL UNIQUE CHECK (length(trim(slug)) > 0),
description TEXT
);
CREATE TABLE events (
id INTEGER PRIMARY KEY,
title TEXT NOT NULL CHECK (length(trim(title)) > 0 AND length(trim(title)) <= 200),
description TEXT,
category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
province TEXT CHECK (province IN (
'Davao del Norte',
'Davao del Sur',
'Davao Oriental',
'Davao de Oro',
'Davao Occidental'
)),
city_or_municipality TEXT NOT NULL CHECK (length(trim(city_or_municipality)) > 0),
venue TEXT,
organizer TEXT NOT NULL CHECK (length(trim(organizer)) > 0),
start_date TEXT NOT NULL,
end_date TEXT,
start_time TEXT,
end_time TEXT,
status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN (
'scheduled', 'postponed', 'cancelled', 'completed'
)),
source_url TEXT,
image_url TEXT,
image_alt TEXT,
image_credit TEXT,

created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
CHECK (
(city_or_municipality = 'Davao City' AND province IS NULL)
OR (city_or_municipality <> 'Davao City' AND province IS NOT NULL)
),
CHECK (end_date IS NULL OR end_date >= start_date),
CHECK (
start_time IS NULL
OR end_time IS NULL
OR COALESCE(end_date, start_date) > start_date
OR end_time > start_time
),
CHECK (
image_url IS NULL
OR (image_alt IS NOT NULL AND length(trim(image_alt)) > 0)
)
);
CREATE INDEX idx_events_start_date ON events (start_date);
CREATE INDEX idx_events_province_start_date ON events (province, start_date);
CREATE INDEX idx_events_category_id ON events (category_id);
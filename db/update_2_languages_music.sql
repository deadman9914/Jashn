-- Run this once in the Supabase SQL Editor if you already set up Jashn before the languages, music and new event types were added.
-- (New projects do not need it: db/schema.sql already includes it.)

-- 1. new kinds of event: Haldi, Mehendi, Sangeet, Reception, Housewarming
alter table events drop constraint if exists events_event_type_check;
alter table events add constraint events_event_type_check check (event_type in ('Wedding', 'Engagement', 'Haldi', 'Mehendi', 'Sangeet', 'Reception', 'Birthday', 'Baby shower', 'Anniversary', 'Housewarming', 'Corporate', 'Festival', 'Other'));

-- 2. let hosts upload their own invitation music (audio files up to 5 MB)
update storage.buckets set file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg', 'audio/wav', 'audio/x-wav']
where id = 'media';

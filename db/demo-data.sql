-- OPTIONAL: puts a few sample vendors in the marketplace so you can try the app with something to browse.
-- 1. Create your account in the app first.
-- 2. Replace the email below with yours and run this in the Supabase SQL Editor.
-- The vendors belong to your account. Delete them any time under Business, or with: delete from vendors where owner_id = (select id from auth.users where email = 'you@example.com');
do $$
declare u uuid;
begin
  select id into u from auth.users where email = 'you@example.com';
  if u is null then raise exception 'No account with that email. Create it in the app first and fix the email in this script.'; end if;
  insert into vendors (owner_id, name, category, city, area, description, price_from, price_to, tags, packages, status, featured) values
    (u, 'Zen Frames Photography', 'photographer', 'Hyderabad', 'Jubilee Hills', 'Candid wedding photography with a documentary feel. We shoot weddings, engagements and pre-wedding stories.', 60000, 150000, '{candid,destination,pre-wedding}',
      '[{"name":"Silver","price":60000,"details":"1 photographer, 8 hours, 300 edited photos"},{"name":"Gold","price":110000,"details":"2 photographers, 12 hours, album"}]', 'published', true),
    (u, 'The Grand Orchid', 'wedding-venue', 'Hyderabad', 'Banjara Hills', 'A banquet hall for up to 600 guests with a garden lawn, a bridal suite and in-house catering.', 250000, 600000, '{banquet,lawn,catering}', '[]', 'published', false),
    (u, 'Shaadi Squad Planners', 'wedding-planner', 'Bengaluru', null, 'Full service wedding planning, from the first meeting to the last dance.', 150000, 400000, '{full-service,destination}', '[]', 'published', false),
    (u, 'Party Pop Co', 'party-planner', 'Hyderabad', 'Madhapur', 'Birthdays, baby showers and house parties made easy, with themes, games and decor.', 15000, 60000, '{kids,birthday,baby-shower}', '[]', 'published', false),
    (u, 'Petal & Bloom Decor', 'decorator', 'Hyderabad', null, 'Floral stages, mandaps and entrance decor in fresh flowers.', 40000, 200000, '{floral,mandap,stage}', '[]', 'published', false),
    (u, 'Spotlight Events', 'event-organizer', 'Pune', null, 'Corporate events, sangeet nights and product launches with sound, stage and lighting.', 80000, 500000, '{corporate,sangeet}', '[]', 'published', false),
    (u, 'Glow Studio Makeup', 'makeup', 'Hyderabad', 'Kondapur', 'Bridal and party makeup by a team of certified artists.', 12000, 45000, '{bridal,airbrush}', '[]', 'published', false),
    (u, 'Beat Box DJs', 'dj-music', 'Chennai', null, 'DJs and live music for weddings and parties.', 25000, 90000, '{dj,live-music}', '[]', 'published', false);
end $$;

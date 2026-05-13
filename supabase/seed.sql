-- SmartTerrain seed data
-- Run this in the Supabase SQL editor after your schema is created.
-- Demo passwords:
-- admin@smartterrain.test  / admin123
-- owner@smartterrain.test  / owner123
-- client@smartterrain.test / client123

insert into users (
  id,
  email,
  password_hash,
  first_name,
  last_name,
  role,
  email_verified,
  is_active
) values
  (
    '11111111-1111-1111-1111-111111111111',
    'admin@smartterrain.test',
    '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9',
    'Amina',
    'Admin',
    'admin',
    true,
    true
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'owner@smartterrain.test',
    '43a0d17178a9d26c9e0fe9a74b0b45e38d32f27aed887a008a54bf6e033bf7b9',
    'Omar',
    'Owner',
    'owner',
    true,
    true
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'client@smartterrain.test',
    '186474c1f2c2f735a54c2cf82ee8e87f2a5cd30940e280029363fecedfc5328c',
    'Yasmine',
    'Player',
    'client',
    true,
    true
  )
on conflict (email) do update set
  password_hash = excluded.password_hash,
  first_name = excluded.first_name,
  last_name = excluded.last_name,
  role = excluded.role,
  email_verified = excluded.email_verified,
  is_active = excluded.is_active;

insert into terrains (
  id,
  owner_id,
  name,
  description,
  location_city,
  location_state,
  sport_types,
  amenities,
  price_per_hour,
  price_per_day,
  capacity,
  rating,
  total_reviews,
  is_active
) values
  (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    '22222222-2222-2222-2222-222222222222',
    'Green Park Football Arena',
    'Outdoor synthetic turf field with evening lighting and changing rooms.',
    'Rabat',
    'Rabat-Sale-Kenitra',
    array['football', 'futsal'],
    array['Lighting', 'Changing rooms', 'Parking', 'Water'],
    35,
    220,
    22,
    4.7,
    2,
    true
  ),
  (
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '22222222-2222-2222-2222-222222222222',
    'City Hoops Court',
    'Compact basketball court for training sessions and small tournaments.',
    'Casablanca',
    'Casablanca-Settat',
    array['basketball'],
    array['Scoreboard', 'Benches', 'Parking'],
    28,
    180,
    12,
    4.4,
    1,
    true
  ),
  (
    'cccccccc-cccc-cccc-cccc-cccccccccccc',
    '22222222-2222-2222-2222-222222222222',
    'Atlas Tennis Club',
    'Clay court suitable for private lessons and friendly matches.',
    'Marrakech',
    'Marrakech-Safi',
    array['tennis'],
    array['Equipment rental', 'Showers', 'Cafe'],
    24,
    150,
    4,
    4.9,
    1,
    true
  )
on conflict (id) do update set
  owner_id = excluded.owner_id,
  name = excluded.name,
  description = excluded.description,
  location_city = excluded.location_city,
  location_state = excluded.location_state,
  sport_types = excluded.sport_types,
  amenities = excluded.amenities,
  price_per_hour = excluded.price_per_hour,
  price_per_day = excluded.price_per_day,
  capacity = excluded.capacity,
  rating = excluded.rating,
  total_reviews = excluded.total_reviews,
  is_active = excluded.is_active;

insert into reservations (
  id,
  client_id,
  terrain_id,
  start_time,
  end_time,
  duration_hours,
  price_total,
  status,
  notes
) values
  (
    'dddddddd-dddd-dddd-dddd-dddddddddddd',
    '33333333-3333-3333-3333-333333333333',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    now() + interval '2 days',
    now() + interval '2 days 2 hours',
    2,
    70,
    'confirmed',
    'Evening match with friends.'
  ),
  (
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
    '33333333-3333-3333-3333-333333333333',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    now() - interval '5 days',
    now() - interval '5 days' + interval '2 hours',
    2,
    56,
    'completed',
    'Training session.'
  )
on conflict (id) do update set
  client_id = excluded.client_id,
  terrain_id = excluded.terrain_id,
  start_time = excluded.start_time,
  end_time = excluded.end_time,
  duration_hours = excluded.duration_hours,
  price_total = excluded.price_total,
  status = excluded.status,
  notes = excluded.notes;

insert into reviews (
  id,
  terrain_id,
  author_id,
  reservation_id,
  rating,
  title,
  content,
  is_approved
) values
  (
    'ffffffff-ffff-ffff-ffff-ffffffffffff',
    'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    '33333333-3333-3333-3333-333333333333',
    'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
    5,
    'Great court',
    'Clean court, easy access, and good equipment.',
    true
  )
on conflict (id) do update set
  terrain_id = excluded.terrain_id,
  author_id = excluded.author_id,
  reservation_id = excluded.reservation_id,
  rating = excluded.rating,
  title = excluded.title,
  content = excluded.content,
  is_approved = excluded.is_approved;

insert into notifications (
  id,
  user_id,
  type,
  title,
  message,
  related_reservation_id,
  related_terrain_id,
  is_read
) values
  (
    '99999999-9999-9999-9999-999999999999',
    '22222222-2222-2222-2222-222222222222',
    'booking',
    'Upcoming Reservation',
    'Green Park Football Arena has a confirmed booking.',
    'dddddddd-dddd-dddd-dddd-dddddddddddd',
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    false
  )
on conflict (id) do update set
  user_id = excluded.user_id,
  type = excluded.type,
  title = excluded.title,
  message = excluded.message,
  related_reservation_id = excluded.related_reservation_id,
  related_terrain_id = excluded.related_terrain_id,
  is_read = excluded.is_read;

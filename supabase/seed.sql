-- Template metadata. Full page JSON lives in src/lib/templates/catalog.ts
-- and is upserted by `npm run seed`. This file keeps the gallery usable
-- after migrations even before the Node seed runs.

insert into public.templates (
  id, name, category, description, preview_url, tags, is_premium, is_active
) values
  ('11111111-1111-4111-8111-111111111001', 'Timeless Elegance', 'wedding', 'Classic serif typography and ivory tones for a formal wedding.', 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80', '{elegant,formal,luxury}', false, true),
  ('11111111-1111-4111-8111-111111111002', 'Botanical Romance', 'wedding', 'Lush florals and sage greens for an outdoor ceremony.', 'https://images.unsplash.com/photo-1522673607200-164a1a6ba64b?auto=format&fit=crop&w=1600&q=80', '{floral,elegant,seasonal}', false, true),
  ('11111111-1111-4111-8111-111111111003', 'Modern Minimal', 'wedding', 'Clean lines, generous space, and contemporary type.', 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1600&q=80', '{modern,minimal}', false, true),
  ('11111111-1111-4111-8111-111111111004', 'Black Tie', 'wedding', 'Evening glamour with ink, gold, and candlelight.', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1600&q=80', '{luxury,formal,elegant}', true, true),
  ('11111111-1111-4111-8111-111111111005', 'Celebration', 'birthday', 'Bright, joyful, and ready for a milestone party.', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1600&q=80', '{fun,casual}', false, true),
  ('11111111-1111-4111-8111-111111111006', 'Kids Adventure', 'birthday', 'Playful colors for a children''s birthday party.', 'https://images.unsplash.com/photo-1464349095431-bb4255c6878e?auto=format&fit=crop&w=1600&q=80', '{kids,fun,casual}', false, true),
  ('11111111-1111-4111-8111-111111111007', 'Milestone', 'birthday', 'Warm and refined for 40ths, 50ths, and beyond.', 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1600&q=80', '{elegant,formal}', false, true),
  ('11111111-1111-4111-8111-111111111008', 'Night Out', 'birthday', 'City-night energy for cocktails and dancing.', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80', '{modern,fun,casual}', true, true),
  ('11111111-1111-4111-8111-111111111009', 'Little Star', 'baby_shower', 'Soft moonlight tones for a baby shower.', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=1600&q=80', '{elegant,seasonal}', false, true),
  ('11111111-1111-4111-8111-111111111010', 'Botanical Baby', 'baby_shower', 'Greenery and cream for a garden baby shower.', 'https://images.unsplash.com/photo-1470116945706-e6bf5d5b6ca2?auto=format&fit=crop&w=1600&q=80', '{floral,casual}', false, true),
  ('11111111-1111-4111-8111-111111111011', 'Class of 2027', 'graduation', 'Proud, contemporary, and photo-forward.', 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=80', '{modern,fun}', false, true),
  ('11111111-1111-4111-8111-111111111012', 'Academic Classic', 'graduation', 'Traditional campus styling for a formal reception.', 'https://images.unsplash.com/photo-1627556704302-bd73ac1fdf4b?auto=format&fit=crop&w=1600&q=80', '{formal,elegant,professional}', false, true),
  ('11111111-1111-4111-8111-111111111013', 'Executive Event', 'corporate', 'Polished and restrained for leadership gatherings.', 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=80', '{professional,minimal,formal}', false, true),
  ('11111111-1111-4111-8111-111111111014', 'Product Launch', 'corporate', 'High-energy layout for a launch or showcase.', 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1600&q=80', '{modern,professional}', true, true),
  ('11111111-1111-4111-8111-111111111015', 'Networking Night', 'corporate', 'Approachable professional evening mixer.', 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1600&q=80', '{professional,casual,modern}', false, true)
on conflict (id) do nothing;

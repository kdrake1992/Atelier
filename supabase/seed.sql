-- ============================================================================
-- Atelier seed data — launch hobbies, their boards, per-hobby sections/vocabulary,
-- and a handful of sample "general areas". Applied by `supabase db reset` after
-- migrations (runs as superuser, so RLS does not block these inserts).
-- ============================================================================

-- --- General areas (coarse, city-level; centroids shared by everyone in a city) ---
insert into public.areas (slug, name, admin1, country_code, display_name, region_label, metro_label) values
  ('seattle-wa-us',   'Seattle',       'Washington', 'US', 'Seattle, Washington, US',     'Pacific Northwest', 'Greater Seattle'),
  ('portland-or-us',  'Portland',      'Oregon',     'US', 'Portland, Oregon, US',        'Pacific Northwest', 'Portland Metro'),
  ('austin-tx-us',    'Austin',        'Texas',      'US', 'Austin, Texas, US',           'South Central US',  'Greater Austin'),
  ('new-york-ny-us',  'New York',      'New York',   'US', 'New York, New York, US',      'Northeast US',      'NYC Metro'),
  ('london-gb',       'London',        null,         'GB', 'London, United Kingdom',      'Greater London',    'Greater London'),
  ('tokyo-jp',        'Tokyo',         null,         'JP', 'Tokyo, Japan',                'Kanto',             'Greater Tokyo')
on conflict (slug) do nothing;

-- --- Launch hobbies (data-driven; adding more later is just more rows) ---
insert into public.hobbies (slug, display_name, category, sort_order) values
  ('knitting',    'Knitting & Sewing',     'crafts', 1),
  ('photography', 'Photography',           'arts',   2),
  ('bouldering',  'Climbing & Bouldering', 'sports', 3),
  ('music',       'Music & Instruments',   'music',  4),
  ('sports',      'Sports',                'sports', 5)
on conflict (slug) do nothing;

-- --- One community/board per hobby (slug mirrors the hobby) ---
insert into public.communities (hobby_id, slug, name, description)
select h.id, h.slug, h.display_name, 'Community board for ' || h.display_name
from public.hobbies h
on conflict (slug) do nothing;

-- --- Per-hobby board sections (the differentiator: each hobby's own vocabulary) ---
insert into public.board_sections (community_id, slug, name, sort_order)
select c.id, s.slug, s.name, s.sort_order
from public.communities c
join (values
  -- Knitting & Sewing
  ('knitting','wip',           'Works in Progress (WIP)', 1),
  ('knitting','finished',      'Finished Objects (FO)',   2),
  ('knitting','stash',         'Stash & Destash',         3),
  ('knitting','patterns',      'Patterns & Help',         4),
  -- Photography
  ('photography','critique',   'Critique My Shot',        1),
  ('photography','gear',       'Gear Talk',               2),
  ('photography','editing',    'Editing & Post',          3),
  ('photography','photowalks', 'Photowalks & Meetups',    4),
  -- Climbing & Bouldering
  ('bouldering','beta',        'Beta & Routes',           1),
  ('bouldering','projects',    'Current Projects',        2),
  ('bouldering','gym-outdoor', 'Gym vs Outdoor',          3),
  ('bouldering','partners',    'Find a Climbing Partner', 4),
  -- Music & Instruments
  ('music','practice',         'Practice & Progress',     1),
  ('music','gear',             'Gear & Setup',            2),
  ('music','collab',           'Jam & Collab',            3),
  ('music','theory',           'Theory & Lessons',        4),
  -- Sports
  ('sports','training',        'Training',                1),
  ('sports','gear',            'Gear',                    2),
  ('sports','partners',        'Find a Partner / Team',   3),
  ('sports','meetups',         'Local Meetups',           4)
) as s(community_slug, slug, name, sort_order) on s.community_slug = c.slug
on conflict (community_id, slug) do nothing;

-- --- Per-hobby vocabulary / filter facets ---
insert into public.hobby_terms (hobby_id, term_key, label, facet_values, sort_order)
select h.id, t.term_key, t.label, t.facet_values::jsonb, t.sort_order
from public.hobbies h
join (values
  -- Knitting & Sewing
  ('knitting','skill_unit',  'Skill Level',   '["Beginner","Confident","Advanced","Designer"]', 1),
  ('knitting','project_word','Project',       null, 2),
  ('knitting','gear_word',   'Yarn & Needles','["Lace","Fingering","DK","Worsted","Bulky"]', 3),
  -- Photography
  ('photography','skill_unit',  'Experience','["Hobbyist","Enthusiast","Semi-pro","Professional"]', 1),
  ('photography','project_word','Shoot',     null, 2),
  ('photography','gear_word',   'Kit',       '["Mirrorless","DSLR","Film","Medium Format","Phone"]', 3),
  -- Climbing & Bouldering
  ('bouldering','skill_unit',  'Grade',  '["V0-V1","V2-V3","V4-V5","V6-V7","V8+"]', 1),
  ('bouldering','project_word','Project',null, 2),
  ('bouldering','gear_word',   'Style',  '["Slab","Overhang","Crimps","Dynos","Slopers"]', 3),
  -- Music & Instruments
  ('music','skill_unit',  'Skill Level','["Beginner","Intermediate","Advanced","Pro"]', 1),
  ('music','project_word','Piece',      null, 2),
  ('music','gear_word',   'Instrument', '["Guitar","Piano","Drums","Vocals","Bass","Strings","Brass"]', 3),
  -- Sports
  ('sports','skill_unit',  'Level',     '["Casual","Recreational","Competitive","Elite"]', 1),
  ('sports','project_word','Goal',      null, 2),
  ('sports','gear_word',   'Discipline','["Running","Cycling","Tennis","Soccer","Basketball","Swimming"]', 3)
) as t(hobby_slug, term_key, label, facet_values, sort_order) on t.hobby_slug = h.slug
on conflict (hobby_id, term_key) do nothing;

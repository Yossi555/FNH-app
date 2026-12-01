-- נתוני דוגמה ל-FNH Pipeline (MILESTONES, Milestone 1)
-- נוצר מתוך data/sample-data.json של אב הטיפוס: 9 פוסטים ב-4 מחזורים, ו-25 שורות ב-texts.
-- מריצים פעם אחת, ב-SQL Editor, אחרי schema.sql.
-- שדה שלא מופיע בנתוני הדוגמה מקבל את ברירת המחדל של הטבלה (null או false).

insert into posts (post_number, video_name, cycle, has_10, has_15, has_30, has_60, yt_long_seconds, images_ready, editing_done, editing_done_at, prompt, landing_page, status, approved_at, text_done, finished, ai_model, created_at) values
  ('0057', 'Geode-Candle', '001', true, true, false, false, null, false, true, '2026-10-19T09:00:00+02:00', 'Geode candle with crystal-like layers. Focus on the cut reveal and the colors.', 'course_main', 'approved', '2026-10-21T16:30:00+02:00', true, true, 'gemini-flash', '2026-10-15T10:00:00+02:00'),
  ('0058', 'Rose-Candle', '001', false, true, true, false, null, false, true, '2026-10-19T09:00:00+02:00', 'Pink rose candle, petals poured one by one. Soft romantic mood.', 'workshop', 'approved', '2026-10-22T11:10:00+02:00', true, true, 'claude-sonnet', '2026-10-15T10:05:00+02:00'),
  ('0059', 'Jar-Pome', '002', true, false, true, false, 90, true, true, '2026-10-24T08:30:00+02:00', 'פוסט על נר רימון חדש. דגש על אווירה ביתית וחמה.', 'course_main', 'approved', '2026-10-26T12:00:00+02:00', true, true, 'claude-sonnet', '2026-10-22T09:00:00+02:00'),
  ('0060', 'Peony-Candle', '002', false, true, false, true, null, false, true, '2026-10-24T08:30:00+02:00', 'Peony candle in soft blush tones. Calm, slow pours, spring feeling.', 'workshop', 'approved', '2026-10-26T15:40:00+02:00', true, false, null, '2026-10-22T09:10:00+02:00'),
  ('0061', 'Beeswax-Pillar', '003', true, true, false, false, null, false, true, '2026-10-31T09:00:00+02:00', 'Natural beeswax pillar candle. Honey color, the smell of a workshop.', 'course_main', 'approved', '2026-11-01T10:20:00+02:00', false, false, 'gemini-flash', '2026-10-29T09:00:00+02:00'),
  ('0062', 'Citrus-Soy', '003', false, true, true, false, null, false, true, '2026-10-31T09:00:00+02:00', 'נר סויה עם קליפות הדרים. רענן, קיצי, צבעוני.', null, 'draft', null, false, false, 'claude-sonnet', '2026-10-29T09:10:00+02:00'),
  ('0063', 'Ocean-Gel', '003', false, false, true, false, null, false, true, '2026-10-31T09:00:00+02:00', null, null, null, null, false, false, null, '2026-10-29T09:20:00+02:00'),
  ('0064', 'Honey-Wax', '004', true, true, false, false, null, false, false, null, null, null, null, null, false, false, null, '2026-11-01T08:00:00+02:00'),
  ('0065', 'Lavender-Tin', '004', false, false, false, false, null, false, false, null, null, null, null, null, false, false, null, '2026-11-01T08:05:00+02:00');

insert into texts (post_number, network, output_id, versions, title, description, tags, pinned_comment, thumbnail_description_he) values
  ('0057', 'facebook', '0057_Geode-Candle_FB', '{"10": {"on_screen_text": "Layers of crystal, poured by hand", "voiceover": "Every layer hides a new color."}, "15": {"on_screen_text": "Cut it open. Watch the geode appear", "voiceover": "We poured it layer by layer, and the reveal never gets old."}}'::jsonb, null, 'Crystal layers, one pour at a time. Learn the full technique here: [[LINK:landing]]', null, null, null),
  ('0057', 'tiktok', '0057_Geode-Candle_TT', '{"15": {"on_screen_text": "Wait for the cut…", "voiceover": "Would you have guessed what''s inside?"}}'::jsonb, null, 'The satisfying geode reveal you asked for. #candlemaking #asmr', null, null, null),
  ('0057', 'youtube_shorts', '0057_Geode-Candle_YTS', '{"15": {"on_screen_text": "A geode, made of wax", "voiceover": "Layer by layer, until the colors meet."}}'::jsonb, 'Geode Candle Reveal', null, null, 'Which color should the next geode be?', null),
  ('0058', 'facebook', '0058_Rose-Candle_FB', '{"15": {"on_screen_text": "Petal by petal", "voiceover": "A rose that will never wilt."}}'::jsonb, null, 'Soft pink petals, poured slowly. Join the next workshop: [[LINK:landing]]', null, null, null),
  ('0058', 'tiktok', '0058_Rose-Candle_TT', '{"15": {"on_screen_text": "A rose made of wax", "voiceover": "Each petal is poured on its own."}, "30": {"on_screen_text": "From melted wax to a full bloom", "voiceover": "It starts as a puddle of warm wax, and petal by petal, it becomes a rose."}}'::jsonb, null, 'Romance, but make it a candle. #rosecandle #handmade', null, null, null),
  ('0058', 'youtube_shorts', '0058_Rose-Candle_YTS', '{"15": {"on_screen_text": "Petal by petal", "voiceover": "A rose that will never wilt."}, "30": {"on_screen_text": "Watch the rose bloom", "voiceover": "Slow pours, soft pink, and a little patience."}}'::jsonb, 'Pouring a Rose Candle', null, null, 'Pink or white for the next one?', null),
  ('0059', 'facebook', '0059_Jar-Pome_FB', '{"10": {"on_screen_text": "Pomegranate glow, poured by hand", "voiceover": "A little jar of warmth for your home."}}'::jsonb, null, 'Poured by hand, one jar at a time. Full course here: [[LINK:landing]]', null, null, null),
  ('0059', 'tiktok', '0059_Jar-Pome_TT', '{"30": {"on_screen_text": "Your cozy corner, in a jar", "voiceover": "Deep red wax, a soft wooden wick, and the scent of autumn evenings. This one stays on my desk."}}'::jsonb, null, 'Cozy season starts here. #candles #cozyhome', null, null, null),
  ('0059', 'youtube_shorts', '0059_Jar-Pome_YTS', '{"30": {"on_screen_text": "A jar of pomegranate glow", "voiceover": "Warm red tones, poured slowly, for the coziest corner of your home."}}'::jsonb, 'Pomegranate Candle - Cozy Home Glow', null, null, 'Would you light this one in the living room or the bedroom?', null),
  ('0059', 'youtube', '0059_Jar-Pome_YT', '{"long": {"on_screen_text": "Making a pomegranate jar candle", "voiceover": "Today we''re pouring a pomegranate jar candle, from choosing the wax to the very first light."}}'::jsonb, 'How to Make a Pomegranate Jar Candle', '00:00 Intro
00:20 Melting the wax
00:55 Pouring
01:20 First light

Learn the full technique: [[LINK:landing]]
Shop: [[LINK:yt_fixed_1]]
Instagram: [[LINK:yt_fixed_2]]
Newsletter: [[LINK:yt_fixed_3]]', 'candle making, pomegranate candle, jar candle, diy candle', null, 'צנצנת נר אדומה על שולחן עץ, תאורה חמה, וכיתוב גדול: נר רימון'),
  ('0059', 'pinterest', '0059_Jar-Pome_PIN', '{"img1": {"on_image_text": "Pomegranate Jar Candle"}, "img2": {"on_image_text": "Cozy Home Glow"}, "img3": {"on_image_text": "Poured by Hand"}, "img4": {"on_image_text": "DIY Candle Idea"}}'::jsonb, 'Pomegranate Jar Candle for a Cozy Home', 'A warm red jar candle, poured by hand. Save for your next DIY weekend.', 'diy candle, cozy home, pomegranate', null, null),
  ('0059', 'threads', '0059_Jar-Pome_THR', '{}'::jsonb, null, 'This little jar has been glowing on my desk all week. Pomegranate season is here.', null, null, null),
  ('0059', 'facebook_groups', '0059_Jar-Pome_FBG', '{}'::jsonb, null, 'Just finished this pomegranate jar candle. What scent would you pair with it?', null, null, null),
  ('0060', 'facebook', '0060_Peony-Candle_FB', '{"15": {"on_screen_text": "A peony that blooms in wax", "voiceover": "Soft blush petals, poured slowly, one at a time."}}'::jsonb, null, 'Spring on your table, all year long. Join the workshop: [[LINK:landing]]', null, null, null),
  ('0060', 'tiktok', '0060_Peony-Candle_TT', '{"15": {"on_screen_text": "Watch it bloom", "voiceover": "This peony took three pours and a lot of patience."}}'::jsonb, null, 'Blush tones only. #peony #candlemaking', null, null, null),
  ('0060', 'youtube_shorts', '0060_Peony-Candle_YTS', '{"15": {"on_screen_text": "Peony candle, start to finish", "voiceover": "From warm wax to a full spring bloom."}}'::jsonb, 'Pouring a Peony Candle', null, null, 'Blush or white for the next flower?', null),
  ('0060', 'youtube', '0060_Peony-Candle_YT', '{"60": {"on_screen_text": "Making a peony candle", "voiceover": "In one minute, we go from melted wax to a soft blush peony, petal by petal."}}'::jsonb, 'How to Pour a Peony Candle in One Minute', 'Every petal, start to finish.

Join the workshop: [[LINK:landing]]
Shop: [[LINK:yt_fixed_1]]
Instagram: [[LINK:yt_fixed_2]]
Newsletter: [[LINK:yt_fixed_3]]', 'peony candle, flower candle, candle making', null, 'נר פיוני ורוד על רקע בהיר, וכיתוב: פיוני בדקה'),
  ('0061', 'facebook', '0061_Beeswax-Pillar_FB', '{"10": {"on_screen_text": "Pure beeswax, poured by hand", "voiceover": "It even smells like honey."}, "15": {"on_screen_text": "A pillar of honey-colored light", "voiceover": "Natural beeswax, a cotton wick, and nothing else."}}'::jsonb, null, 'Simple, natural, and glowing. The full course is here: [[LINK:landing]]', null, null, null),
  ('0061', 'tiktok', '0061_Beeswax-Pillar_TT', '{"15": {"on_screen_text": "POV: your workshop smells like honey", "voiceover": "Beeswax is my favorite thing to pour on a quiet morning."}}'::jsonb, null, 'Honey season in the workshop. #beeswax #handmade', null, null, null),
  ('0061', 'youtube_shorts', '0061_Beeswax-Pillar_YTS', '{"15": {"on_screen_text": "Beeswax pillar candle", "voiceover": "Golden wax, poured slow, for a calm warm glow."}}'::jsonb, 'Pouring a Beeswax Pillar', null, null, 'Have you ever tried working with beeswax?', null),
  ('0062', 'facebook', '0062_Citrus-Soy_FB', '{"15": {"on_screen_text": "Summer in a jar", "voiceover": "Soy wax with real citrus peels."}}'::jsonb, null, 'Fresh, bright and handmade. Learn how: [[LINK:landing]]', null, null, null),
  ('0062', 'tiktok', '0062_Citrus-Soy_TT', '{"15": {"on_screen_text": "Orange, lemon, lime", "voiceover": "Which slice would you add?"}, "30": {"on_screen_text": "A citrus candle, step by step", "voiceover": "We dry the peels, pour the soy wax, and press every slice by hand."}}'::jsonb, null, 'Smells like summer. #citrus #soycandle', null, null, null),
  ('0062', 'youtube_shorts', '0062_Citrus-Soy_YTS', '{"15": {"on_screen_text": "Citrus soy candle", "voiceover": "Bright colors for a grey day."}, "30": {"on_screen_text": "Pressing citrus into wax", "voiceover": ""}}'::jsonb, 'Citrus Soy Candle', null, null, 'Orange or lemon?', null),
  ('0063', 'tiktok', '0063_Ocean-Gel_TT', '{"30": {}}'::jsonb, null, null, null, null, null),
  ('0063', 'youtube_shorts', '0063_Ocean-Gel_YTS', '{"30": {}}'::jsonb, null, null, null, null, null);

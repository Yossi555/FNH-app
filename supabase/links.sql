-- טבלה links: דפי הנחיתה והלינקים הקבועים של יוטיוב, במקום data/links.json.
-- נוספה ב-MVP שלב 9 (4.12.2026), לפי החלטה של יוסי: עורכים את הלינקים מתוך האפליקציה, בלי קומיט.
-- מריצים פעם אחת, ב-Supabase Dashboard ← SQL Editor, אחרי schema.sql.

create table links (
  id          text primary key check (id ~ '^[a-z0-9_]+$'),          -- מזהה קבוע. משמש בפוסט (landing_page) ובסימון [[LINK:id]]
  name        text not null check (length(btrim(name)) > 0),         -- השם שמוצג, למשל "הקורס המלא"
  url         text not null check (url ~ '^https://[^\s]+$'),        -- הכתובת המדויקת
  kind        text not null check (kind in ('variable', 'fixed')),   -- variable: דף נחיתה. fixed: לינק קבוע של יוטיוב
  active      boolean not null default true,                         -- דף מוסתר לא מוצג לבחירה, אבל פוסטים שכבר בחרו בו ממשיכים להציג אותו
  created_at  timestamptz not null default now()
);

-- הרשאות: כמו ב-posts וב-texts. בלי מחיקה, רק הסתרה, כדי שלפוסט לא יחסר לינק
alter table links enable row level security;
revoke all on links from anon;
grant select, insert, update on links to authenticated;
create policy "team_all_links" on links
  for all to authenticated using (true) with check (true);

-- נתוני פתיחה: חמשת הלינקים שהיו ב-data/links.json. הכתובות האמיתיות מוזנות מהמסך "לינקים"
insert into links (id, name, url, kind) values
  ('course_main', 'הקורס המלא', 'https://example.com/course',     'variable'),
  ('workshop',    'סדנת נרות',  'https://example.com/workshop',   'variable'),
  ('yt_fixed_1',  'החנות',      'https://example.com/shop',       'fixed'),
  ('yt_fixed_2',  'אינסטגרם',   'https://example.com/instagram',  'fixed'),
  ('yt_fixed_3',  'ניוזלטר',    'https://example.com/newsletter', 'fixed');

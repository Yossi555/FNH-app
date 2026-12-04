-- מבנה מסד הנתונים של FNH Pipeline (ARCHITECTURE סעיפים 2 ו-3)
-- מריצים פעם אחת, ב-Supabase Dashboard ← SQL Editor, לפני seed.sql.
-- שתי טבלאות: posts (שורה לכל פוסט) ו-texts (שורה לכל פוסט ורשת).

-- ===== טבלה posts =====
create table posts (
  post_number      text primary key check (post_number ~ '^\d{4}$'),   -- ארבע ספרות, למשל 0059
  video_name       text not null,                                       -- למשל Jar-Pome
  cycle            text not null check (cycle ~ '^\d{3}$'),             -- שלוש ספרות, למשל 001
  has_10           boolean not null default false,                      -- האורכים שיוסי הכין
  has_15           boolean not null default false,
  has_30           boolean not null default false,
  has_60           boolean not null default false,
  yt_long_seconds  integer check (yt_long_seconds > 0),                 -- אורך הגרסה הארוכה של יוטיוב. ריק כשאין
  images_ready     boolean not null default false,                      -- "תמונות מוכנות"
  editing_done     boolean not null default false,                      -- יוסי לחץ "סיימתי"
  editing_done_at  timestamptz,                                         -- זמן הלחיצה
  prompt           text,                                                -- ההנחיה של שרית
  landing_page     text,                                                -- id של דף נחיתה בטבלה links (supabase/links.sql)
  status           text check (status in ('draft', 'approved')),        -- null פירושו ריק
  approved_at      timestamptz,                                         -- זמן האישור האחרון
  text_done        boolean not null default false,                      -- שרית לחצה "סיימתי"
  text_done_at     timestamptz,                                         -- זמן ה"סיימתי" של שרית. למדידה (נוסף ב-4.12.2026, MVP שלב 9)
  finished         boolean not null default false,                      -- "גמור"
  ai_model         text,                                                -- המודל שכתב את הפוסט, מתוך models.mjs (1.12.2026)
  created_at       timestamptz not null default now()
);

-- ===== טבלה texts =====
create table texts (
  id                        uuid primary key default gen_random_uuid(),
  post_number               text not null references posts (post_number) on delete cascade,
  network                   text not null,                              -- id של רשת מ-networks.json
  output_id                 text not null,                              -- למשל 0059_Jar-Pome_FB
  versions                  jsonb not null default '{}'::jsonb,         -- המלל שתלוי באורך או בתמונה
  title                     text,
  description               text,                                       -- כולל סימוני [[LINK:id]]
  tags                      text,                                       -- מופרדות בפסיקים
  pinned_comment            text,                                       -- יוטיוב שורטס
  thumbnail_description_he  text,                                       -- יוטיוב, בעברית
  yossi_note                text,                                       -- שמור לפיצ'ר 23 (Could)
  version_removed           boolean not null default false,             -- שמור לפיצ'ר 11 (Could)
  retry_count               integer not null default 0,                 -- מדידה
  manual_edit_count         integer not null default 0,                 -- מדידה
  publish_at                timestamptz,                                -- שמור להמשך
  published                 boolean not null default false,             -- שמור להמשך
  final_file_url            text,                                       -- שמור להמשך
  updated_at                timestamptz not null default now(),
  unique (post_number, network)                                         -- בלי כפילויות בלחיצה חוזרת על "סיימתי"
);

-- ===== הרשאות (RLS) =====
-- מי שלא מחובר לא רואה ולא כותב כלום, גם אם יש לו את המפתח הציבורי.
-- שני המשתמשים המחוברים קוראים וכותבים הכל. ההפרדה בין התפקידים בממשק בלבד.
alter table posts enable row level security;
alter table texts enable row level security;

revoke all on posts, texts from anon;

-- הנחה: ההרשאה למשתמש מחובר נכתבת במפורש, כי בפרויקט חדש אפשר לכבות את החשיפה האוטומטית של טבלאות.
grant select, insert, update, delete on posts, texts to authenticated;

create policy "team_all_posts" on posts
  for all to authenticated using (true) with check (true);
create policy "team_all_texts" on texts
  for all to authenticated using (true) with check (true);

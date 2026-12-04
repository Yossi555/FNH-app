-- המדידה של MVP שלב 9 (PRD סעיף 6). מריצים ב-Supabase Dashboard ← SQL Editor. קריאה בלבד.
-- מחליף את השאילתה ב-ARCHITECTURE סעיף 5, "מדידה" (4.12.2026).
--
-- השינוי: הסוף הוא ה"סיימתי" של שרית (text_done_at), ולא האישור האחרון (approved_at).
-- הסיבה: שרית יכולה ללחוץ "סיימתי" בלי לאשר כל פוסט, ואז max(approved_at) ריק או מוקדם מדי.
-- במחזור בלי text_done_at, למשל מחזור שהסתיים לפני השינוי, הסוף נשאר האישור האחרון.

-- ===== 1. המדד הראשי: כמה זמן לקח המלל לכל מחזור =====
select cycle,
       count(*)                                             as posts,
       count(*) filter (where status = 'approved')          as approved_posts,
       min(editing_done_at)                                 as start,          -- יוסי לחץ "סיימתי"
       coalesce(max(text_done_at), max(approved_at))        as "end",          -- שרית לחצה "סיימתי"
       case when max(text_done_at) is not null then 'text_done_at' else 'approved_at' end as end_from,
       coalesce(max(text_done_at), max(approved_at)) - min(editing_done_at) as duration
from posts
group by cycle
order by cycle;

-- ===== 2. המדד המשני: כמה תיקונים, לפי פוסט ולפי מודל =====
select p.cycle,
       p.post_number,
       p.ai_model,
       sum(t.retry_count)        as retries,        -- "כתוב מחדש"
       sum(t.manual_edit_count)  as manual_edits    -- עריכות ידניות
from posts p
join texts t on t.post_number = p.post_number
group by p.cycle, p.post_number, p.ai_model
order by p.cycle, p.post_number;

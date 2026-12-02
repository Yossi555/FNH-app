-- התפקידים של שני המשתמשים (ARCHITECTURE סעיף 3). מריצים פעם אחת ב-SQL Editor של Supabase,
-- אחרי שיוצרים את שני המשתמשים ב-Authentication ← Users.
--
-- הכתובות כאן הן כתובות כניסה פיקטיביות, ולא תיבות דואר אמיתיות (החלטה של יוסי, Milestone 2).
-- הן מופיעות גם ב-js/config.js. המיילים האמיתיים של יוסי ושל שרית לא נכנסים לריפו.
-- התפקיד נשמר ב-app_metadata, שמשתמש לא יכול לשנות בעצמו.

update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"owner"}' where email = 'yossi@fnh-login.invalid';
update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"user"}'  where email = 'sarit@fnh-login.invalid';

-- בדיקה: שתי שורות, owner ליוסי ו-user לשרית
select email, raw_app_meta_data ->> 'role' as role from auth.users order by email;

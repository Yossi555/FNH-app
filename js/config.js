// הגדרות האפליקציה (ARCHITECTURE סעיפים 6 ו-7).
// USE_MOCK: מ-Milestone 2 הכניסה ולוח הבקרה עובדים מול Supabase.
// true מחזיר את אב הטיפוס, עם הכניסה והנתונים המדומים מ-js/mock.

export const USE_MOCK = false;

// הכתובת והמפתח הציבורי של Supabase. המפתח נועד לדפדפן, והנתונים מוגנים ב-RLS.
// זה לא מפתח סודי. המפתח הסודי (secret / service_role) לא בשימוש בכלל.
export const SUPABASE_URL = "https://isqbmpibbhrbvrawwnfb.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_5ReylG3zISE0VOCV9avYsw_VjbBnOn3";

// הפונקציה ב-Netlify. מפתחות ה-AI נמצאים רק שם, במשתני הסביבה.
export const FUNCTION_URL = "https://fnh-app.netlify.app/api/generate";

// המספר הבא אחרי הפוסט האחרון שקיים ביום המעבר. משמש רק כשהטבלה ריקה.
// החלטה של יוסי (4.12.2026): הפוסט האחרון שפורסם לפני המעבר הוא 0050, ולכן מתחילים ב-0051.
export const START_POST_NUMBER = "0051";

// שם ואווטאר לכל תפקיד (ARCHITECTURE סעיף 7). בלי מיילים, כי הריפו ציבורי.
// האווטארים הם עותקים של 160 פיקסל מתוך yossi.png ו-sarit.png: חדים ברטינה עד 80 פיקסל, וקלים לטעינה.
export const USERS = {
  owner: { name: "יוסי", avatar: "assets/avatars/yossi-160.webp" },
  user: { name: "שרית", avatar: "assets/avatars/sarit-160.webp" },
};

// כתובות הכניסה ל-Supabase Auth, לפי הכרטיס שנבחר במסך הכניסה (החלטה של יוסי, Milestone 2).
// אלה כתובות פיקטיביות, ולא תיבות דואר אמיתיות. המיילים האמיתיים לא נכנסים לריפו.
// הסיסמה היא ההגנה, וההרשמה ב-Supabase סגורה.
export const LOGIN_EMAILS = {
  yossi: "yossi@fnh-login.invalid",
  sarit: "sarit@fnh-login.invalid",
};

// ימים עד תאריך היעד של "כתיבת מלל" (PRD, החלטה 6)
export const DUE_DAYS = 3;

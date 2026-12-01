// הגדרות האפליקציה (ARCHITECTURE סעיפים 6 ו-7).
// USE_MOCK נשאר true עד Milestone 2: האפליקציה עדיין עובדת עם הנתונים המדומים,
// והחיבור האמיתי נבדק בינתיים רק מדף הבדיקה, check.html.

export const USE_MOCK = true;

// הכתובת והמפתח הציבורי של Supabase. המפתח נועד לדפדפן, והנתונים מוגנים ב-RLS.
// זה לא מפתח סודי. המפתח הסודי (secret / service_role) לא בשימוש בכלל.
export const SUPABASE_URL = "https://isqbmpibbhrbvrawwnfb.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_5ReylG3zISE0VOCV9avYsw_VjbBnOn3";

// הפונקציה ב-Netlify. מפתחות ה-AI נמצאים רק שם, במשתני הסביבה.
export const FUNCTION_URL = "https://fnh-app.netlify.app/api/generate";

// המספר הבא אחרי הפוסט האחרון שקיים ביום המעבר. משמש רק כשהטבלה ריקה.
// הנחה: 0057, כמו הפוסט הראשון בנתוני הדוגמה. יוסי יעדכן לפני המעבר.
export const START_POST_NUMBER = "0057";

// שם ואווטאר לכל תפקיד (ARCHITECTURE סעיף 7). בלי מיילים, כי הריפו ציבורי.
// האווטארים הם עותקים של 160 פיקסל מתוך yossi.png ו-sarit.png: חדים ברטינה עד 80 פיקסל, וקלים לטעינה.
export const USERS = {
  owner: { name: "יוסי", avatar: "assets/avatars/yossi-160.webp" },
  user: { name: "שרית", avatar: "assets/avatars/sarit-160.webp" },
};

// ימים עד תאריך היעד של "כתיבת מלל" (PRD, החלטה 6)
export const DUE_DAYS = 3;

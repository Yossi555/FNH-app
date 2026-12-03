// רשימת המודלים (ARCHITECTURE סעיף 4, "בחירת המודל").
// מקור אחד לשני הצדדים: הפונקציה ב-Netlify מייבאת את הקובץ, והדפדפן טוען אותו כ-ES module.
// הסדר קובע, והמודל הראשון הוא ברירת המחדל. אין כאן שום סוד, רק מזהים ושמות.
//
// id        - המזהה הפנימי. נשלח בבקשה ונשמר בפוסט, בשדה ai_model
// provider  - איזו פונקציה ב-providers.mjs נקראת, ואיזה מפתח
// api_model - שם המודל אצל הספק
// label     - השם בבורר ובשורה "נכתב עם..."
//
// השמות ב-api_model נבדקו מול התיעוד של הספקים ב-1.12.2026 (Milestone 1).
// הקריאה האמיתית הראשונה מדף הבדיקה מאשרת אותם סופית.

// Claude ראשון, ולכן ברירת המחדל (החלטה של יוסי, 3.12.2026). Gemini החזיר 503 במפתח החינמי
export const MODELS = [
  { id: "claude-sonnet", provider: "claude", api_model: "claude-sonnet-5-5", label: "Claude Sonnet 5.5" },
  { id: "gemini-flash",  provider: "gemini", api_model: "gemini-3.8-flash",  label: "Gemini 3.8 Flash" },
];

export const DEFAULT_MODEL = MODELS[0].id;

export function findModel(id) {
  return MODELS.find((m) => m.id === id) || null;
}

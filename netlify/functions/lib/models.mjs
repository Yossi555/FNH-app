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

export const MODELS = [
  { id: "gemini-flash",  provider: "gemini", api_model: "gemini-3.8-flash",  label: "Gemini 3.8 Flash" },
  { id: "claude-sonnet", provider: "claude", api_model: "claude-sonnet-5-5", label: "Claude Sonnet 5.5" },
  // בדיקה זמנית (Milestone 4, 2.12.2026): גרסאות Flash קודמות, כי gemini-3.8-flash לא עונה. יוסי יחליט מה נשאר
  { id: "gemini-3-6-flash", provider: "gemini", api_model: "gemini-3.6-flash", label: "Gemini 3.6 Flash" },
  { id: "gemini-2-5-flash", provider: "gemini", api_model: "gemini-2.5-flash", label: "Gemini 2.5 Flash" },
];

export const DEFAULT_MODEL = MODELS[0].id;

export function findModel(id) {
  return MODELS.find((m) => m.id === id) || null;
}

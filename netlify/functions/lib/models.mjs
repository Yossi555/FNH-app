// רשימת המודלים (ARCHITECTURE סעיף 4, "בחירת המודל").
// מקור אחד לשני הצדדים: הפונקציה ב-Netlify מייבאת את הקובץ, והדפדפן טוען אותו כ-ES module.
// הסדר קובע, והמודל הראשון הוא ברירת המחדל. אין כאן שום סוד, רק מזהים ושמות.
//
// id        - המזהה הפנימי. נשלח בבקשה ונשמר בפוסט, בשדה ai_model
// provider  - איזו פונקציה ב-providers.mjs נקראת, ואיזה מפתח
// api_model - שם המודל אצל הספק
// label     - השם בבורר ובשורה "נכתב עם..."
//
// הנחה: השמות ב-api_model עוד לא נבדקו מול הספקים. באב הטיפוס הם לא בשימוש.

export const MODELS = [
  { id: "gemini-flash",  provider: "gemini", api_model: "gemini-3.8-flash",  label: "Gemini 3.8 Flash" },
  { id: "claude-sonnet", provider: "claude", api_model: "claude-sonnet-5-5", label: "Claude Sonnet 5.5" },
];

export const DEFAULT_MODEL = MODELS[0].id;

export function findModel(id) {
  return MODELS.find((m) => m.id === id) || null;
}

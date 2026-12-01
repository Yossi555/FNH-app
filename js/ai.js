// הקריאה למודל (ARCHITECTURE סעיף 4).
// בגרסה האמיתית: fetch ל-/api/generate עם ה-token של המשתמשת. באב הטיפוס: js/mock/ai.js.
// כשהקריאה נכשלת נזרקת שגיאה עם ההודעה בעברית שהפונקציה מחזירה.

import { USE_MOCK, FUNCTION_URL } from "./config.js";
import * as mock from "./mock/ai.js";
import { DEFAULT_MODEL } from "../netlify/functions/lib/models.mjs";
import { setModelBusy } from "./models.js";

async function call(payload) {
  if (USE_MOCK) {
    return payload.mode === "post" ? mock.generatePost(payload) : mock.generateField(payload);
  }
  // הנחה: החיבור האמיתי ייכתב כשיהיו Supabase ו-Netlify. עד אז הקריאה נכשלת בהודעה ברורה
  if (!FUNCTION_URL) return { ok: false, error: { message: "הכתובת של המודל עוד לא הוגדרה." } };
  throw new Error("החיבור האמיתי עוד לא נבנה");
}

async function request(payload) {
  // זמני, עד שלב 4: עד שהבורר מחובר, נשלח המודל הראשון ברשימה
  if (!payload.model) payload = { ...payload, model: DEFAULT_MODEL };
  let response;
  // הבורר מושבת עד שהמודל עונה
  setModelBusy(true);
  try {
    response = await call(payload);
  } catch {
    throw new Error("לא הצלחנו להגיע למודל. נסי שוב.");
  } finally {
    setModelBusy(false);
  }
  if (!response.ok) throw new Error(response.error?.message || "משהו השתבש. נסי שוב.");
  return response;
}

export async function generatePost(payload) {
  return (await request({ mode: "post", ...payload })).result;
}

export async function generateField(payload) {
  return (await request({ mode: "field", ...payload })).value;
}

// כלי לאב הטיפוס בלבד: "הדגמת שגיאה". המצב הוא "", "timeout" או "unavailable"
export const demoFailure = {
  get: () => (USE_MOCK ? mock.getFailMode() : ""),
  set: (mode) => mock.setFailMode(mode),
};

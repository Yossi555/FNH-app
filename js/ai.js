// הקריאה למודל (ARCHITECTURE סעיף 4).
// בגרסה האמיתית: fetch ל-/api/generate עם ה-token של המשתמשת. באב הטיפוס: js/mock/ai.js.
// כשהקריאה נכשלת נזרקת שגיאה עם ההודעה בעברית שהפונקציה מחזירה.

import { USE_MOCK, FUNCTION_URL } from "./config.js";
import * as mock from "./mock/ai.js";
import { getModel, setModelBusy } from "./models.js";
import { getAccessToken } from "./auth.js";

async function call(payload) {
  if (USE_MOCK) {
    return payload.mode === "post" ? mock.generatePost(payload) : mock.generateField(payload);
  }
  // כל קריאה נשלחת עם ה-token של המשתמשת המחוברת. בלעדיו הפונקציה מחזירה 401
  const token = await getAccessToken();
  const res = await fetch(FUNCTION_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  // הפונקציה מחזירה תמיד JSON, גם בשגיאה
  return res.json();
}

async function request(payload) {
  // כל קריאה נשלחת עם המודל שבחרה שרית בבורר, גם "הפעלת המודל" וגם "נסה שוב"
  payload = { ...payload, model: getModel().id };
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

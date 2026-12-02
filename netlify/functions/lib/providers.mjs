// חיבור לספקי ה-AI (ARCHITECTURE סעיף 4). כל ספק בפונקציה משלו, עם fetch ישיר, בלי SDK.
// ספק חדש: פונקציה חדשה כאן, שורה ב-PROVIDERS, ומפתח חדש במשתני הסביבה של Netlify.
//
// כל פונקציה מקבלת סכמת JSON, ומחזירה את האובייקט שהמודל כתב, אחרי JSON.parse.
// בשגיאה היא זורקת ProviderError. הפרטים הגולמיים נשארים בשרת, ולא מגיעים לדפדפן.
// כשהזמן נגמר, ה-fetch נקטע דרך signal, וזורק AbortError.

export class ProviderError extends Error {
  // kind: "unavailable" - מפתח חסר או לא תקין, מכסה, או ספק לא זמין (ai_unavailable)
  //       "invalid"     - התשובה לא JSON תקין, או נקטעה (ai_invalid)
  //       "error"       - כל שגיאה אחרת מהספק (ai_error)
  constructor(kind, detail) {
    super(detail);
    this.kind = kind;
  }
}

// הנחה (ARCHITECTURE סעיף 4): 401 ו-403 מהספק הם מפתח לא תקין, 429 היא מכסה, ו-5xx היא ספק לא זמין.
async function checkStatus(res, provider) {
  if (res.ok) return;
  const body = (await res.text()).slice(0, 500);
  const detail = `${provider} HTTP ${res.status}: ${body}`;
  if (res.status === 401 || res.status === 403 || res.status === 429 || res.status >= 500) {
    throw new ProviderError("unavailable", detail);
  }
  throw new ProviderError("error", detail);
}

function parseJson(text, provider) {
  try {
    return JSON.parse(text);
  } catch {
    throw new ProviderError("invalid", `${provider}: not JSON: ${String(text).slice(0, 200)}`);
  }
}

// ===== Gemini: נקודת הקצה interactions. הסכמה נשלחת ב-response_format =====
async function callGemini({ apiModel, apiKey, prompt, schema, maxTokens, signal }) {
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    signal,
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": apiKey,
      "api-revision": "2026-05-20",
    },
    body: JSON.stringify({
      model: apiModel,
      input: prompt,
      response_format: { type: "text", mime_type: "application/json", schema },
      // שלב החשיבה ברמה הנמוכה ביותר (ARCHITECTURE סעיף 4, "הגבלות").
      // ב-gemini-3.8-flash הרמה הנמוכה ביותר היא "low". על "minimal" חוזר 400 (נבדק ב-1.12.2026).
      // הנחה: ב-Gemini 2.5 אין thinking_level (היה שם thinking_budget), ולכן לא שולחים אותו
      generation_config: {
        max_output_tokens: maxTokens,
        ...(apiModel.startsWith("gemini-2") ? {} : { thinking_level: "low" }),
      },
    }),
  });
  await checkStatus(res, "gemini");
  const data = await res.json();
  // הטקסט נמצא בשלבים מסוג model_output, בפריטים מסוג text
  const text = (data.steps || [])
    .filter((s) => s.type === "model_output")
    .flatMap((s) => s.content || [])
    .filter((c) => c.type === "text")
    .map((c) => c.text)
    .join("");
  if (!text) throw new ProviderError("invalid", `gemini: no text, status=${data.status}`);
  return parseJson(text, "gemini");
}

// ===== Claude: Messages API. הסכמה נשלחת ב-output_config.format =====
async function callClaude({ apiModel, apiKey, prompt, schema, maxTokens, signal }) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal,
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2026-10-21",
    },
    body: JSON.stringify({
      model: apiModel,
      max_tokens: maxTokens,
      messages: [{ role: "user", content: prompt }],
      // effort נמוך: פחות חשיבה, תשובה מהירה וזולה יותר
      output_config: { effort: "low", format: { type: "json_schema", schema } },
    }),
  });
  await checkStatus(res, "claude");
  const data = await res.json();
  // סירוב או תשובה שנקטעה באמצע: ה-JSON לא שלם או לא קיים
  if (data.stop_reason === "refusal") throw new ProviderError("error", "claude: refusal");
  if (data.stop_reason === "max_tokens") throw new ProviderError("invalid", "claude: max_tokens");
  const text = (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  return parseJson(text, "claude");
}

// provider מתוך models.mjs ← הפונקציה ושם משתנה הסביבה של המפתח
export const PROVIDERS = {
  gemini: { call: callGemini, envKey: "GEMINI_API_KEY" },
  claude: { call: callClaude, envKey: "ANTHROPIC_API_KEY" },
};

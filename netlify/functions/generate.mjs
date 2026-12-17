// הפונקציה היחידה של המערכת, בכתובת /api/generate (ARCHITECTURE סעיף 4).
// רק היא מחזיקה את מפתחות ה-AI. היא לא כותבת ל-Supabase, ומחזירה JSON לדפדפן.
//
// Milestone 1: יש רק מצב בדיקה, "ping". הוא שולח למודל בקשה קבועה וקצרה, בלי קלט מהדפדפן.
// Milestone 2: כל בקשה חייבת token של משתמש מחובר.
// Milestone 4: מצב "post" כותב פוסט שלם.
// Milestone 5: מצב "field", "נסה שוב" על שדה בודד.

import { findModel } from "./lib/models.mjs";
import { verifyUser } from "./lib/auth.mjs";
import { PROVIDERS, ProviderError } from "./lib/providers.mjs";
import { validatePostRequest, buildPostSchema, matchesSchema, unifySharedEdits, splitTargets, mergeParts, fillSharedEdits } from "./lib/post.mjs";
import { validateFieldRequest, FIELD_SCHEMA, checkFieldValue } from "./lib/field.mjs";
import { buildPostPrompt, buildFieldPrompt } from "./lib/prompt.mjs";

export const config = { path: "/api/generate" };

const MAX_BODY_BYTES = 20 * 1024; // גוף הבקשה עד 20KB
// Netlify סוגר את החיבור אחרי 30 שניות (נמדד ב-16.12.2026, למרות שבתיעוד כתוב 60).
// עוצרים קצת לפני, כדי שלדפדפן תגיע הודעת שגיאה ברורה
const TIMEOUT_MS = 28_000;

// בקשת הבדיקה של Milestone 1: קבועה בקוד, כדי שקריאה מבחוץ כמעט לא תעלה כסף
const PING_PROMPT =
  'This is a connection test. Reply with JSON only: "greeting" is one short friendly sentence in Hebrew, and "ok" is true.';
const PING_SCHEMA = {
  type: "object",
  properties: {
    greeting: { type: "string" },
    ok: { type: "boolean" },
  },
  required: ["greeting", "ok"],
  additionalProperties: false,
};
const PING_MAX_TOKENS = 1024;
const POST_MAX_TOKENS = 8000; // ARCHITECTURE סעיף 4, "הגבלות"
const FIELD_MAX_TOKENS = 2000; // הנחה: שדה בודד, גם תיאור יוטיוב, קצר בהרבה מזה

// ===== תשובות =====
function corsHeaders() {
  return {
    "access-control-allow-origin": process.env.ALLOWED_ORIGIN || "",
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type, authorization",
    "access-control-max-age": "86400",
    vary: "Origin",
  };
}

// תמיד JSON, גם בשגיאה
function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(), "content-type": "application/json; charset=utf-8" },
  });
}

function fail(status, code, message) {
  return json(status, { ok: false, error: { code, message } });
}

// ===== הפונקציה =====
export default async function handler(req) {
  try {
    // 1. בקשת OPTIONS: כותרות CORS בלבד
    if (req.method === "OPTIONS") return json(200, { ok: true });

    // 2. מקור הבקשה. בלי ALLOWED_ORIGIN, כל בקשה נדחית
    const allowed = process.env.ALLOWED_ORIGIN;
    if (!allowed || req.headers.get("origin") !== allowed) {
      return fail(403, "forbidden_origin", "הבקשה הגיעה ממקור לא מורשה.");
    }

    if (req.method !== "POST") return fail(400, "bad_request", "הבקשה לא תקינה.");

    // 3. אימות המשתמש: בלי token תקין של Supabase Auth, אין פנייה למודל
    const user = await verifyUser(req);
    if (!user) {
      return fail(401, "unauthorized", "צריך להיכנס מחדש. רעננו את הדף והיכנסו שוב.");
    }

    // 4. בדיקת הקלט
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
      return fail(400, "bad_request", "הבקשה ארוכה מדי.");
    }
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return fail(400, "bad_request", "הבקשה לא תקינה.");
    }
    if (!body || typeof body !== "object" || !["ping", "post", "field"].includes(body.mode)) {
      return fail(400, "bad_request", "הבקשה לא תקינה.");
    }
    // המודל חייב להיות ברשימה, ובודקים את זה לפני כל פנייה לספק
    const model = typeof body.model === "string" ? findModel(body.model) : null;
    if (!model) {
      return fail(400, "model_not_allowed", "המודל שנבחר לא נמצא ברשימה. בחרי מודל אחר ונסי שוב.");
    }

    // 5. בניית הבקשה למודל
    let job;
    if (body.mode === "ping") {
      job = { prompt: PING_PROMPT, schema: PING_SCHEMA, maxTokens: PING_MAX_TOKENS, mode: "ping" };
    } else if (body.mode === "field") {
      const req = validateFieldRequest(body);
      if (typeof req === "string") {
        console.error(`generate: bad field request (${req})`);
        if (req === "prompt_too_long") return fail(400, "bad_request", "ההנחיה ארוכה מדי. אפשר עד 2,000 תווים.");
        if (req === "note_too_long") return fail(400, "bad_request", "ההערה ארוכה מדי. אפשר עד 300 תווים.");
        if (req === "current_too_long") return fail(400, "bad_request", "הטקסט בשדה ארוך מדי.");
        return fail(400, "bad_request", "הבקשה לא תקינה.");
      }
      job = {
        prompt: buildFieldPrompt(req), schema: FIELD_SCHEMA, maxTokens: FIELD_MAX_TOKENS, mode: "field",
        check: (result) => checkFieldValue(result.value, req),
      };
    } else {
      const req = validatePostRequest(body);
      if (typeof req === "string") {
        console.error(`generate: bad post request (${req})`);
        if (req === "prompt_too_long") return fail(400, "bad_request", "ההנחיה ארוכה מדי. אפשר עד 2,000 תווים.");
        if (req === "prompt_empty") return fail(400, "bad_request", "צריך לכתוב בהנחיה תיאור קצר של הסרטון.");
        return fail(400, "bad_request", "הבקשה לא תקינה.");
      }
      job = {
        prompt: buildPostPrompt(req), schema: buildPostSchema(req.targets), maxTokens: POST_MAX_TOKENS, mode: "post",
        finish: (result) => unifySharedEdits(result, req.targets),
        // מודל איטי כותב את הפוסט בכמה קריאות מקבילות, ראו splitTargets
        parts: model.split_post
          ? splitTargets(req.targets).map(({ targets, shared }) => ({
              prompt: buildPostPrompt({ ...req, targets, shared }), schema: buildPostSchema(targets),
            }))
          : null,
        merge: (results) => fillSharedEdits(mergeParts(results), req.targets),
      };
    }

    // 6-7. פנייה לספק של המודל, עם זמן קצוב, ובדיקת התשובה
    return await runModel(model, job);
  } catch (err) {
    console.error("generate: unexpected error:", err);
    return fail(500, "server_error", "משהו השתבש בשרת. נסי שוב.");
  }
}

async function runModel(model, job) {
  const unavailable = () =>
    fail(502, "ai_unavailable", `המודל ${model.label} לא זמין כרגע. אפשר לבחור מודל אחר בפס העליון ולנסות שוב.`);

  const provider = PROVIDERS[model.provider];
  const apiKey = provider && process.env[provider.envKey];
  if (!apiKey) {
    console.error(`generate: no provider or missing key for model ${model.id}`);
    return unavailable();
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const ask = ({ prompt, schema }) => provider.call({
      apiModel: model.api_model, apiKey, prompt, schema, maxTokens: job.maxTokens, signal: controller.signal,
    });
    // בלי חלקים: קריאה אחת. עם חלקים: כולם במקביל, וכישלון של אחד מכשיל את כל הפוסט, כמו קודם
    const result = job.parts
      ? job.merge(await Promise.all(job.parts.map(ask)))
      : await ask(job);
    // לא סומכים על הספק: בודקים שהתשובה תואמת לסכמה
    const valid = job.mode === "ping" ? matchesPing(result)
      : matchesSchema(result, job.schema) && (!job.check || job.check(result));
    if (!valid) {
      console.error(`generate: ${model.id} answer does not match schema`);
      return fail(502, "ai_invalid", "המודל החזיר תשובה לא תקינה. נסי שוב.");
    }
    // מצב field מחזיר { ok, value } (ARCHITECTURE סעיף 4, "מה חוזר מהפונקציה")
    if (job.mode === "field") return json(200, { ok: true, mode: job.mode, model: model.id, value: result.value });
    return json(200, { ok: true, mode: job.mode, model: model.id, result: job.finish ? job.finish(result) : result });
  } catch (err) {
    if (err.name === "AbortError") {
      return fail(504, "ai_timeout", "המודל לא ענה בזמן. נסי שוב.");
    }
    // הפרטים הגולמיים רק ליומן הפונקציה, בלי המפתח
    console.error(`generate: ${model.id}:`, err.message);
    if (err instanceof ProviderError && err.kind === "unavailable") return unavailable();
    if (err instanceof ProviderError && err.kind === "invalid") {
      return fail(502, "ai_invalid", "המודל החזיר תשובה לא תקינה. נסי שוב.");
    }
    return fail(502, "ai_error", "משהו השתבש בפנייה למודל. נסי שוב.");
  } finally {
    clearTimeout(timer);
    controller.abort(); // אם חלק אחד נכשל, לא ממשיכים לשלם על האחרים
  }
}

function matchesPing(r) {
  return (
    r !== null &&
    typeof r === "object" &&
    !Array.isArray(r) &&
    Object.keys(r).length === 2 &&
    typeof r.greeting === "string" &&
    typeof r.ok === "boolean"
  );
}

// מודל AI מדומה: מחליף את /api/generate באב הטיפוס.
// מחזיר טקסט קבוע אחרי השהיה קצרה, באותו מבנה שהפונקציה האמיתית מחזירה (ARCHITECTURE סעיף 4).
// בודק שהמודל ברשימה, כמו הפונקציה, ומחזיר טקסט שונה לכל מודל (ARCHITECTURE סעיף 7).
// "הדגמת שגיאה" גורמת לקריאות הבאות להיכשל, כדי שאפשר יהיה לראות את מצב השגיאה.

import { MODELS, findModel } from "../../netlify/functions/lib/models.mjs";

const DELAY_POST = 2000;
const DELAY_FIELD = 1200;

// "" - בלי שגיאה, "timeout" - המודל לא ענה בזמן, "unavailable" - מודל לא זמין
export const FAIL_MODES = ["", "timeout", "unavailable"];
let failMode = "";

export function setFailMode(mode) {
  failMode = FAIL_MODES.includes(mode) ? mode : "";
}

export function getFailMode() {
  return failMode;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const TIMEOUT = { ok: false, error: { code: "ai_timeout", message: "המודל לא ענה בזמן. נסי שוב." } };

// הנחה: נוסח ההודעה של model_not_allowed לא מופיע במסמכים
const NOT_ALLOWED = { ok: false, error: { code: "model_not_allowed", message: "המודל שנבחר לא נמצא ברשימה. בחרי מודל אחר ונסי שוב." } };

function unavailable(model) {
  return { ok: false, error: { code: "ai_unavailable",
    message: `המודל ${model.label} לא זמין כרגע. אפשר לבחור מודל אחר בפס העליון ולנסות שוב.` } };
}

// הבדיקות לפי הסדר של הפונקציה: קודם המודל ברשימה, ואחר כך הקריאה לספק
function check(payload) {
  const model = findModel(payload.model);
  if (!model) return { error: NOT_ALLOWED };
  if (failMode === "timeout") return { error: TIMEOUT };
  if (failMode === "unavailable") return { error: unavailable(model) };
  // לכל מודל סגנון משלו. מודל שלישי ברשימה חוזר לסגנון הראשון
  return { style: MODELS.indexOf(model) % 2 };
}

// "Jar-Pome" ← "Jar Pome"
function niceName(videoName) {
  return videoName.replace(/[-_]+/g, " ");
}

function linkLines(linkIds) {
  return linkIds.map((id) => (id === "landing" ? `Learn the full technique: [[LINK:landing]]` : `More: [[LINK:${id}]]`));
}

// טקסט קבוע לכל שדה. style הוא הסגנון של המודל, ו-variant 1 הוא הנוסח של "נסה שוב"
function fieldText(field, { name, version, linkIds, ytSeconds }, style = 0, variant = 0) {
  const secs = version === "long" ? ytSeconds || "long" : version;
  const long = version === "long";
  // בכל שדה ארבעה נוסחים: [סגנון 0, סגנון 0 "נסה שוב", סגנון 1, סגנון 1 "נסה שוב"]
  const texts = {
    on_screen_text: [`${name}, poured by hand`, `Slow pour, warm glow: ${name}`,
                     `Meet ${name}`, `${name}: one pour, one flame`],
    voiceover: long
      ? [`In this ${secs}-second video we make ${name} from start to first light, step by step.`,
         `Let's slow down and pour ${name} together, from melting the wax to the very first flame.`,
         `Over the next ${secs} seconds, I'll walk you through ${name}, from choosing the wax to lighting the wick.`,
         `Grab a cup of tea. In ${secs} seconds we'll go from a pot of wax to a glowing ${name}.`]
      : [`A ${secs}-second look at ${name}. Simple, warm, and made at home.`,
         `${name} in ${secs} seconds: melt, pour, and let it glow.`,
         `Here's ${name}, start to finish, in just ${secs} seconds.`,
         `${secs} seconds, one jar, and a little patience: this is ${name}.`],
    on_image_text: [`${name} · ${version}`, `Made by hand · ${version}`,
                    `${name} · step ${version}`, `Poured at home · ${version}`],
    title: [`${name} - Handmade Candle`, `How I Made ${name} at Home`,
            `${name}: A Candle You Can Make Today`, `The Story Behind ${name}`],
    description: [
      [`Poured by hand, one candle at a time.`, ...linkLines(linkIds)].join("\n"),
      [`A cozy little project for a slow weekend.`, ...linkLines(linkIds)].join("\n"),
      [`Every candle starts with a quiet moment and a warm pot of wax.`, ...linkLines(linkIds)].join("\n"),
      [`Small batch, slow pour, and a scent that fills the room.`, ...linkLines(linkIds)].join("\n"),
    ],
    tags: ["handmade candle, diy candle, cozy home", "candle making, home decor, slow living",
           "candle diy, handmade gifts, hygge", "soy candle, craft at home, warm light"],
    pinned_comment: ["Which scent should I pour next?", "Would you light this one in the kitchen or the bedroom?",
                     "Have you ever made a candle at home? Tell me below.", "What color should the next jar be?"],
    thumbnail_description_he: ["נר בעבודת יד על שולחן עץ, באור חם", "תקריב של הנר הדולק, ברקע חלון ואור ערב",
                               "ידיים יוצקות שעווה לצנצנת זכוכית", "הנר המוכן על אדן החלון, לצד ספר פתוח"],
  };
  return texts[field][style * 2 + variant];
}

// מצב post: כתיבת פוסט שלם
export async function generatePost(payload) {
  await wait(DELAY_POST);
  const { error, style } = check(payload);
  if (error) return error;
  const name = niceName(payload.video_name);
  const result = {};
  for (const target of payload.targets) {
    const ctx = { name, linkIds: target.link_ids, ytSeconds: payload.yt_long_seconds };
    const out = { versions: {} };
    for (const version of target.versions) {
      out.versions[version] = Object.fromEntries(
        target.version_fields.map((f) => [f, fieldText(f, { ...ctx, version }, style)]));
    }
    for (const field of target.fields) out[field] = fieldText(field, ctx, style);
    result[target.network] = out;
  }
  return { ok: true, result };
}

// מצב field: "נסה שוב" על שדה בודד
export async function generateField(payload) {
  await wait(DELAY_FIELD);
  const { error, style } = check(payload);
  if (error) return error;
  const ctx = {
    name: niceName(payload.video_name), version: payload.version,
    linkIds: payload.link_ids, ytSeconds: payload.yt_long_seconds,
  };
  return { ok: true, value: fieldText(payload.field, ctx, style, 1) };
}

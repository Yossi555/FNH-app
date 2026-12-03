// מצב "field": "נסה שוב" על שדה בודד (ARCHITECTURE סעיף 4). Milestone 5.
// בדיקת הבקשה, הסכמה ובדיקת התשובה. הרשימה הסגורה היא אותה CATALOG של מצב "post".

import { CATALOG, MAX_PROMPT_CHARS, MAX_NOTE_CHARS } from "./post.mjs";

// הנחה: הטקסט הנוכחי עד 5,000 תווים. השדה הארוך ביותר, תיאור היוטיוב, קצר מזה בהרבה
export const MAX_CURRENT_CHARS = 5000;

const isStr = (v) => typeof v === "string";
const MARKER = /\[\[LINK:([a-z0-9_]+)\]\]/g;

// הנחה: סימוני לינק מותרים רק בשדה "תיאור", כמו בכללי הלינקים של הפרומפט.
// בשדה אחר המודל לא מקבל מזהי לינקים, ולכן גם לא כותב סימון
export function fieldLinkIds(field, linkIds) {
  return field === "description" ? linkIds : [];
}

// מחזיר את הבקשה המנוקה, או מחרוזת שמתארת למה היא לא תקינה (ליומן בלבד, לא לדפדפן)
export function validateFieldRequest(body) {
  if (!isStr(body.post_number) || !/^\d{4}$/.test(body.post_number)) return "post_number";
  if (!isStr(body.video_name) || !body.video_name.trim() || body.video_name.length > 100) return "video_name";
  // הנחה: במצב field ההנחיה יכולה להיות ריקה, כי ההערה והטקסט הנוכחי מספיקים כדי לכתוב מחדש
  const prompt = body.prompt ?? "";
  if (!isStr(prompt)) return "prompt";
  if (prompt.length > MAX_PROMPT_CHARS) return "prompt_too_long";
  const note = body.note ?? "";
  if (!isStr(note)) return "note";
  if (note.length > MAX_NOTE_CHARS) return "note_too_long";
  if (!isStr(body.current_value)) return "current_value";
  if (body.current_value.length > MAX_CURRENT_CHARS) return "current_too_long";

  const yt = body.yt_long_seconds ?? null;
  if (yt !== null && !(Number.isInteger(yt) && yt > 0 && yt <= 3600)) return "yt_long_seconds";

  const spec = CATALOG[body.network];
  if (!spec) return `network:${body.network}`;
  const version = body.version ?? null;
  if (version === null) {
    if (!spec.fields.includes(body.field)) return `field:${body.field}`;
  } else {
    if (!isStr(version) || !spec.versions.includes(version)) return `version:${version}`;
    if (!spec.version_fields.includes(body.field)) return `field:${body.field}`;
    if (version === "long" && yt === null) return "long_without_seconds";
  }
  const linkIds = body.link_ids ?? [];
  if (!Array.isArray(linkIds) || !linkIds.every((id) => isStr(id) && spec.link_ids.includes(id))) return "link_ids";

  return {
    post_number: body.post_number,
    video_name: body.video_name.trim(),
    prompt: prompt.trim(),
    yt_long_seconds: yt,
    network: body.network,
    version,
    field: body.field,
    current_value: body.current_value,
    note: note.trim(),
    link_ids: fieldLinkIds(body.field, [...new Set(linkIds)]),
  };
}

export const FIELD_SCHEMA = {
  type: "object",
  properties: { value: { type: "string" } },
  required: ["value"],
  additionalProperties: false,
};

// לא סומכים על הספק: ערך ריק, או סימון לינק שלא מותר בשדה הזה, הם תשובה לא תקינה
export function checkFieldValue(value, req) {
  if (!isStr(value) || !value.trim()) return false;
  return [...value.matchAll(MARKER)].every((m) => req.link_ids.includes(m[1]));
}

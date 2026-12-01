// כניסה מדומה: מחליפה את Supabase Auth באב הטיפוס.
// כל סיסמה שאינה ריקה מתקבלת. סיסמה ריקה מחזירה שגיאה, כדי שאפשר יהיה לראות את מצב השגיאה.
// הסשן נשמר ב-localStorage, כמו ש-supabase-js שומר אותו (ARCHITECTURE סעיף 3).

const SESSION_KEY = "fnh-prototype-session";

// התפקידים לפי ARCHITECTURE סעיף 3: owner = בעל העסק, user = המשתמשת
const USERS = {
  yossi: { id: "yossi", name: "יוסי", role: "owner" },
  sarit: { id: "sarit", name: "שרית", role: "user" },
};

export async function signIn(userId, password) {
  await new Promise((r) => setTimeout(r, 300)); // השהיה קצרה, כמו בקריאה לשרת
  const user = USERS[userId];
  if (!user || !password) {
    return { user: null, error: { message: "הסיסמה שגויה. נסו שוב." } };
  }
  try { localStorage.setItem(SESSION_KEY, user.id); } catch { /* בלי שמירה, הסשן יסתיים ברענון */ }
  return { user, error: null };
}

export async function signOut() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* אין מה למחוק */ }
}

// user_metadata מדומה: מה שהמשתמש יכול לשנות בעצמו, כמו הבחירה של המודל (ARCHITECTURE סעיף 3).
// נשמר ב-localStorage לפי משתמש, בתוך החריגה המאושרת של אב הטיפוס.
// באב הטיפוס הבחירה נשמרת רק בדפדפן הזה, ולא עוברת בין הטלפון למחשב.
const META_KEY = "fnh-prototype-user-metadata";

function readAllMeta() {
  try {
    return JSON.parse(localStorage.getItem(META_KEY)) || {};
  } catch {
    return {};
  }
}

export function getUserMetadata(userId) {
  return readAllMeta()[userId] || {};
}

// כמו supabase.auth.updateUser({ data }): ממזג את השדות החדשים לתוך user_metadata
export async function updateUser(userId, { data }) {
  await new Promise((r) => setTimeout(r, 150));
  const all = readAllMeta();
  all[userId] = { ...all[userId], ...data };
  try {
    localStorage.setItem(META_KEY, JSON.stringify(all));
  } catch {
    return { data: null, error: { message: "השמירה נכשלה." } };
  }
  return { data: { user_metadata: all[userId] }, error: null };
}

export function getSessionUser() {
  try {
    return USERS[localStorage.getItem(SESSION_KEY)] || null;
  } catch {
    return null;
  }
}

// אימות המשתמש מול Supabase Auth (ARCHITECTURE סעיף 4, צעד 3).
// ה-token מגיע בכותרת "Authorization: Bearer <token>", ונבדק בקריאה ל-GET <SUPABASE_URL>/auth/v1/user
// עם המפתח הציבורי. רק תשובה 200 נחשבת משתמש מחובר. בלי הבדיקה הזו, כל אחד יכול לקרוא לפונקציה
// ולבזבז את התקציב של מפתח ה-AI, כי CORS לא מגן מפני קריאה שלא נעשית מדפדפן.

const AUTH_TIMEOUT_MS = 8_000;

// מחזיר את המשתמש של Supabase, או null כשה-token חסר, לא תקין או שהבדיקה נכשלה
export async function verifyUser(req) {
  const header = req.headers.get("authorization") || "";
  const match = header.match(/^Bearer\s+(\S+)$/i);
  if (!match) return null;

  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    console.error("auth: SUPABASE_URL or SUPABASE_ANON_KEY is missing");
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AUTH_TIMEOUT_MS);
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/auth/v1/user`, {
      headers: { apikey: anonKey, authorization: `Bearer ${match[1]}` },
      signal: controller.signal,
    });
    if (res.status !== 200) return null;
    const user = await res.json();
    return user && typeof user.id === "string" ? user : null;
  } catch (err) {
    // בלי ה-token עצמו ביומן
    console.error("auth: token check failed:", err.name === "AbortError" ? "timeout" : err.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

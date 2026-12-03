// כניסה, יציאה וקריאת התפקיד (ARCHITECTURE סעיף 3).
// Supabase Auth: הכניסה בסיסמה, והתפקיד נקרא מ-app_metadata.role, שמשתמש לא יכול לשנות בעצמו.
// הסשן נשמר ב-localStorage על ידי supabase-js עצמו.
// כש-USE_MOCK הוא true, הכל עובר ל-js/mock/auth.js, כמו באב הטיפוס.

import { USE_MOCK, USERS, LOGIN_EMAILS } from "./config.js";
import { supabase } from "./supabase.js";
import * as mock from "./mock/auth.js";

let currentUser = null; // { id, role, name }
let currentMeta = {};   // user_metadata, למשל ai_model

// משתמש של Supabase ← המשתמש של האפליקציה. בלי תפקיד מוכר מחזיר null
function toAppUser(sbUser) {
  const role = sbUser?.app_metadata?.role;
  if (!USERS[role]) return null;
  return { id: sbUser.id, role, name: USERS[role].name };
}

function setFrom(sbUser) {
  currentUser = toAppUser(sbUser);
  currentMeta = currentUser ? { ...(sbUser.user_metadata || {}) } : {};
}

// נקרא פעם אחת בטעינת הדף: משחזר סשן שמור, אם יש
export async function initAuth() {
  if (USE_MOCK) {
    currentUser = mock.getSessionUser();
    return;
  }
  const { data } = await supabase.auth.getSession();
  setFrom(data.session?.user);
  // הסשן השמור מחזיק עותק ישן של user_metadata. בחירת מודל ממכשיר אחר נמצאת רק בשרת,
  // ולכן קוראים את המשתמש מחדש. בלי רשת נשארים עם העותק השמור
  if (currentUser) {
    const { data: fresh, error } = await supabase.auth.getUser();
    if (!error && fresh.user) setFrom(fresh.user);
  }
  // סשן שמור של משתמש בלי תפקיד: מנתקים, כדי שלא יישאר תקוע
  if (data.session && !currentUser) await supabase.auth.signOut({ scope: "local" });
}

// כשהסשן נגמר מבחוץ, למשל כשה-token לא מתחדש, מודיעים לאפליקציה
export function onSignedOut(callback) {
  if (USE_MOCK) return;
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT" && currentUser) {
      currentUser = null;
      currentMeta = {};
      callback();
    }
  });
}

// userId הוא "yossi" או "sarit", מכרטיסי הבחירה במסך הכניסה
export async function login(userId, password) {
  if (USE_MOCK) {
    const { user, error } = await mock.signIn(userId, password);
    if (error) throw new Error(error.message);
    currentUser = user;
    return user;
  }
  if (!password) throw new Error("צריך להקליד סיסמה.");
  const email = LOGIN_EMAILS[userId];
  if (!email) throw new Error("הסיסמה שגויה. נסו שוב.");

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(loginErrorMessage(error));

  const user = toAppUser(data.user);
  // הכרטיס שנבחר חייב להתאים לתפקיד שהוגדר ב-Supabase
  const expected = userId === "yossi" ? "owner" : "user";
  if (!user || user.role !== expected) {
    await supabase.auth.signOut({ scope: "local" });
    throw new Error("לחשבון הזה לא הוגדר תפקיד. פנו ליוסי.");
  }
  setFrom(data.user);
  return currentUser;
}

function loginErrorMessage(error) {
  if (error.code === "invalid_credentials" || error.status === 400) return "הסיסמה שגויה. נסו שוב.";
  if (error.status === 429) return "יותר מדי ניסיונות. חכו כמה דקות ונסו שוב.";
  if (!error.status || error.name === "AuthRetryableFetchError") {
    return "אין חיבור לשרת. בדקו את החיבור לאינטרנט ונסו שוב.";
  }
  return "הכניסה נכשלה. נסו שוב.";
}

// יציאה מהמכשיר הזה בלבד. גם אם השרת לא עונה, הסשן נמחק מהדפדפן
export async function logout() {
  if (USE_MOCK) {
    await mock.signOut();
  } else {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch { /* הסשן המקומי נמחק בכל מקרה */ }
  }
  currentUser = null;
  currentMeta = {};
}

export function getUser() {
  return currentUser;
}

// ה-token של המשתמש המחובר, לקריאה לפונקציה ב-Netlify. בלי סשן מחזיר null
export async function getAccessToken() {
  if (USE_MOCK) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token || null;
}

// user_metadata של המשתמש המחובר
export function getUserMetadata() {
  if (!currentUser) return {};
  return USE_MOCK ? mock.getUserMetadata(currentUser.id) : currentMeta;
}

// supabase.auth.updateUser({ data }) ממזג את השדות לתוך user_metadata. זורק שגיאה אם השמירה נכשלה
export async function updateUserMetadata(data) {
  if (USE_MOCK) {
    const { error } = await mock.updateUser(currentUser.id, { data });
    if (error) throw new Error(error.message);
    return;
  }
  const { data: result, error } = await supabase.auth.updateUser({ data });
  if (error) throw new Error("השמירה נכשלה.");
  currentMeta = { ...(result.user?.user_metadata || {}) };
}

export function isOwner() {
  return currentUser?.role === "owner";
}

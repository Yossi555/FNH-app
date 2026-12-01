// החיבור ל-Supabase (ARCHITECTURE סעיף 7). supabase-js נטען מ-CDN כ-ES module, בלי שלב בנייה.
// עם המפתח הציבורי בלבד, ובלי משתמש מחובר, אי אפשר לקרוא או לכתוב כלום (RLS ו-revoke).

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

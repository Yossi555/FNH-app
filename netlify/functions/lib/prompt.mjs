// הפרומפט של מצב "post" (ARCHITECTURE סעיף 4, "הפרומפט"). הוא גלוי בריפו, כמו שהוחלט ב-PRD.
//
// ארבעה חלקים:
// 1. כללי שרית: טון, לא מכירתי, שפה, קריינות לפי אורך הגרסה
// 2. דוגמאות: שני פוסטים אמיתיים של שרית מתוך srit-samples (014 ו-018), בצורה של שדות האפליקציה
// 3. לינקים: המודל כותב משפט מקדים וסימון [[LINK:<id>]], ולא כתובת
// 4. הפוסט עצמו: ההנחיה של שרית, שם הווידאו והשדות שצריך למלא
//
// ההוראות למודל באנגלית, כי כל הטקסטים שהוא כותב באנגלית (חוץ מתיאור התמונה הממוזערת).
//
// הנחות (Milestone 4, 2.12.2026):
// - קצב דיבור של 2.5 מילים בשנייה, לפי ההערה של שרית בקובץ האינסטגרם. מ-MVP שלב 9 הוא רק תקרה.
// - החלטה של יוסי: עריכה אחת לכל אורך. אותה עריכה עולה לכל הרשתות שיש להן את האורך הזה, ולכן הטקסט
//   על המסך והקריינות של גרסה זהים בכל הרשתות. רק הכותרת, התיאור, התגיות וההערה המוצמדת שונים לכל רשת.
// - הדוגמאות מ-srit-samples הן מהשיטה הקודמת, שבה לכל רשת הייתה עריכה משלה. הן משמשות רק לטון ולאורך.
//   הן סודרו מחדש לפי עריכה: טקסט אחד וקריינות אחת לכל אורך, ואחריהם הטקסטים של כל רשת.
//   הכתובות הוחלפו בסימון, ופרקי הזמנים (Chapters) הוסרו מתיאור היוטיוב, כי המודל לא רואה את הסרטון.
// - בהערה המוצמדת של 014 ביוטיוב שורטס הכתובת הוסרה, כי ביוטיוב שורטס אין לינקים.
// - הסימון [[LINK:landing]] נכתב בכל רשת שיש לה דף נחיתה, גם בפוסט לא מכירתי, כדי שדף הנחיתה שנבחר
//   (או שייבחר אחר כך) יופיע תמיד. לכן בדוגמה B נוסף לתיאור בפייסבוק משפט עדין עם הסימון,
//   שלא היה במקור של שרית.
//
// MVP שלב 9 (7.12.2026), לפי קובץ הכללים של שרית והחלטות של יוסי:
// - נוספו קהל היעד, ארבעה סגנונות פוסט, ואורך לכל שדה בכל רשת (FIELD_SPECS).
// - הקריינות קצרה יותר ומשאירה מקום לשקט ול-ASMR (VOICEOVER_WORDS).
// - התיאור בפייסבוק עולה גם לאינסטגרם, שמגביל ל-5 האשטאגים, ולכן יש בו 3-5.
// - פרקי זמנים ביוטיוב נכתבים רק כשהזמנים מופיעים בהנחיה, כי המודל לא רואה את הסרטון.
// - הדוגמאות קוצרו כדי שיתאימו לאורכים החדשים, ולדוגמאות של פייסבוק נוספו האשטאגים שלא היו במקור.
//
// תיקון אחרי בדיקה של פלט אמיתי (7.12.2026):
// - תיאור היוטיוב יצא קצר מ-100 מילים, ולכן נוסף לו מבנה עם אורך לכל חלק. התיאור בדוגמה A הוארך,
//   ולדוגמה B נוסף תיאור. התוספות נכתבו לפרומפט ואינן מהמקור של שרית.
// - נאסרו במפורש פרטים טכניים, תוכן קורסים ונר דולק שלא מופיעים בהנחיה. בדוגמה A נכתב שתוכן הקורסים
//   הגיע מההנחיה, כדי שהמודל לא יעתיק אותו לפוסטים אחרים.
// - הערת הסטודיו בדוגמה A מדברת רק על הרימון, ונאסר להעתיק משפטים מהדוגמאות, כי Claude העתיק
//   הערה כללית יותר לכל תיאורי היוטיוב.

// קצב הדיבור: התקרה לסרטון קצר מהרגיל (למשל גרסה ארוכה של 15 שניות)
const WORDS_PER_SECOND = 2.5;
// מספר המילים בקריינות, לפי הגרסה. כל גרסה היא עריכה אחת לכל הרשתות, ולכן יש לה טווח אחד
const VOICEOVER_WORDS = { 10: [10, 15], 15: [25, 38], 30: [30, 45], 60: [35, 55], long: [35, 55] };

// מה כל שדה, במילים שהמודל מבין
const FIELD_GUIDE = {
  on_screen_text: "Text overlaid on the video. A short hook, at most two short lines, with one or two emoji.",
  voiceover: "Narration script read aloud over the video. It does not fill the whole video: see the word range of each version.",
  on_image_text: "Short text overlaid on this Pinterest image (one image per step of the process).",
  description: "The post caption under the video or image.",
  title: "The title.",
  pinned_comment: "A comment the channel pins under the Short, usually a question that invites replies.",
  tags: "Comma-separated tags (YouTube or Pinterest search keywords), no # signs.",
  thumbnail_description_he: "IN HEBREW: a short description of the thumbnail image to prepare, followed by the big English text to put on it, in quotes.",
};

const NETWORK_GUIDE = {
  facebook: "Facebook Reels (also posted to Instagram through Facebook)",
  tiktok: "TikTok",
  youtube_shorts: "YouTube Shorts",
  youtube: "YouTube (regular video). The on-screen text appears only at the opening and the ending",
  pinterest: "Pinterest (4 images, one per step)",
  threads: "Threads (one image)",
  facebook_groups: "Facebook groups (one image)",
};

// האורך והמבנה של כל שדה בכל רשת, לפי קובץ הכללים של שרית. בספירת המילים לא נכללים האשטאגים וסימוני לינק
const VIDEO_TEXT = "one or two lines, 4-7 words each";
const FIELD_SPECS = {
  facebook: {
    on_screen_text: VIDEO_TEXT,
    description: "45-75 words in 2-3 short paragraphs, warm and personal, with an open question to the audience. The very last line is 3-5 focused hashtags, never more than 5, because the same caption goes to Instagram",
  },
  tiktok: {
    on_screen_text: VIDEO_TEXT,
    description: "12-25 words, one or two lines, then 6-8 focused hashtags",
  },
  youtube_shorts: {
    on_screen_text: VIDEO_TEXT,
    title: "40-60 characters including hashtags: #shorts and one or two more",
    pinned_comment: "15-25 words, one or two sentences that invite replies or gently mention the courses",
  },
  youtube: {
    on_screen_text: "exactly two lines: the opening text (3-6 words), then the ending text (2-5 words)",
    title: "55-75 characters, clear and informative",
    description: "100-160 words, never under 100. Aim for about 120: an opening paragraph about what the viewer sees (40-55 words), a studio note that stays with what the instruction shows (30-45 words), a question to the viewers (10-20 words), an invitation to the courses with its link (15-25 words), then the fixed links. Reach the length by describing the look and the mood of what the instruction shows, not by adding facts",
    tags: "5-7 key phrases",
    thumbnail_description_he: "what the close-up shows, in Hebrew, and 2-3 big English words in capital letters",
  },
  pinterest: {
    on_image_text: "5-8 words, a clean headline",
    title: "45-65 characters, descriptive and search-friendly",
    description: "25-45 words, one short paragraph rich in inspiration and decor keywords",
    tags: "5-6 keywords",
  },
  threads: {
    description: "25-45 words in 3 short lines with a blank line between them, light and sharp, ending with a short question. No hashtags",
  },
  facebook_groups: {
    description: "40-65 words, one maker talking to other makers: share a technical or personal detail that the instruction supports, then ask a professional question that opens a discussion. Not promotional: no courses, no sales, no hashtags",
  },
};

const RULES = `You write social media texts for Fun N' Handy, a small studio that hand-sculpts realistic wax candles (flowers, fruit, gemstones, seasonal pieces) and sells online candle-making courses.
The audience: women aged 35-65 who love DIY, handmade art and home decor, mostly in the United States.

Rules:
1. Tone: aesthetic, calming, luxurious, experiential, warm and intriguing. Show, don't tell. Use emoji sparingly.
2. Post style: the instruction may name one of four styles, in Hebrew or English. If it names none, write in the everyday style. No style is pushy.
   - Everyday (שוטף): beautiful studio moments, precise details, textures, colors, and scent when the instruction mentions it. Spark curiosity.
   - Holidays and events (חגים): build the seasonal mood, with the candles as part of it.
   - Sales (מכירתי): a natural, never aggressive invitation to the online courses, to learn the techniques step by step.
   - Organic (אורגני): start a conversation with open questions about design, scents and colors, or a professional question to makers.
3. Language: every text is in English, for an American audience. The only exception is thumbnail_description_he, which is in Hebrew.
4. Voiceover: short on purpose. It leaves room for quiet moments and the natural ASMR sound. Each version gives a word range: stay inside it and never go over the maximum. Write it to be read aloud: no emoji, no hashtags.
5. Each network has its own voice and each field has its own length, given in the task. Stay inside every range and count before you answer. Hashtags and link markers do not count as words.
6. Write only what the instruction and the video name support. Do not invent facts, tips, prices, dates or offers. This holds in every field, including the professional question in Facebook groups:
   - No technical details the instruction does not give: wax temperature or softness, cracking, tools, materials, drying times, the order of the steps.
   - No list or claim of what the courses include (lessons, formulas, suppliers, secrets) unless the instruction gives it. Without it, say only that the courses teach the technique step by step.
   - Do not say the candle is lit, glowing or scented unless the instruction says so.
   - The facts in the examples belong to those posts only. Never carry them over.
   You cannot see the video, so write YouTube chapters only if the instruction gives their times.
7. One edit per length: each video length is a single edit, and the same edit is uploaded to every network that uses that length (for example, the 15-second edit goes to Facebook, TikTok and YouTube Shorts). The on-screen text and the voiceover are burned into the video, so for a given version they must be identical, word for word, in every network where that version appears. Write them once and repeat them. Only the texts outside the video (title, description, tags, pinned comment) are written separately for each network.`;

const LINK_RULES = `Links:
- Never write a URL.
- Where a link belongs, write a short lead-in sentence and then the marker [[LINK:<id>]] on its own line.
- Use only the link ids listed for that network. A network with no link ids gets no markers at all.
- [[LINK:landing]] is the landing page chosen for this post. Include it once in the description of every network that lists it, with a gentle lead-in that matches how salesy the instruction asks to be.
- yt_fixed_1, yt_fixed_2 and yt_fixed_3 are the channel's fixed links. Put them at the end of the YouTube description, each marker on its own line, after one short lead-in line such as "Follow us for more craft inspiration:".`;

// שתי דוגמאות אמיתיות של שרית. 014 מזמין לקורס, 018 הוא רגע מהסטודיו בלי מכירה
const EXAMPLES = `Examples of the studio's real posts, written before the studio moved to one edit per length.
Use them for the voice only. Do not reuse their sentences, not even with the flower or fruit swapped. In particular, write the opening line, the studio note and the question fresh for this video, from what its own instruction shows. Only the short lead-in lines before links may repeat.
The lengths given in the task come first.

=== Example A: a post that invites to the courses ===
Video: Pomegranate. Shows: hand-embedding wax seeds into a realistic pomegranate candle. The instruction asked to invite to the courses, and listed what they include: step-by-step videos, color formulas, temperature guidelines, supplier links and wick guidelines.

Video edits (each edit is written once and used as is on every network that has its length):
[edit 10]
on_screen_text: Handmade gifts that amaze everyone! 🍎✨
voiceover: Nothing beats the reaction when people realize this pomegranate is actually a wax candle!
[edit 15]
on_screen_text: Handmade gifts that amaze everyone! 🍎✨
voiceover: There's no better feeling than gifting something you made with your own hands, especially when no one believes it's actually a candle! Tap the link in our bio to explore our courses!
[edit 60, horizontal, YouTube only]
on_screen_text: Hyper-Realistic Pomegranate Candle
Learn all steps & secrets
voiceover: Welcome back! Today we're showing you a key step in creating one of our most mind-blowing designs: the hyper-realistic pomegranate candle. If you want to learn the full step-by-step process, color secrets, and direct global supplier links, check the description below to explore our courses!

Network texts:
[facebook] description:
The best gifts are the ones people can't believe you made yourself! 🍎✨🕯️
When you give someone a handcrafted pomegranate candle with real-looking wax seeds embedded inside, the reaction is always pure astonishment. No one believes it's actually made of wax!
Who would you surprise with one? 👇
Ready to create unforgettable gifts? Click here to explore our courses:
[[LINK:landing]]
#candlemaking #pomegranate #handmadegifts #waxart

[tiktok] description:
Is it a real pomegranate or a candle?! 🍎✨ The reaction when gifting this is priceless! Learn the full process in our courses, link in bio ✨ #candlemaking #pomegranate #satisfying #crafttok #asmr #fyp #uniquegifts #waxart

[youtube_shorts] title: Hyper-Realistic Pomegranate Candle 🍎✨ #shorts #diy
[youtube_shorts] pinned_comment: Ready to make hyper-realistic candles that amaze everyone? Our step-by-step courses and supplier links are waiting for you.

[youtube] title: DIY Hyper-Realistic Pomegranate Candle: Hand-Embedding Wax Seeds
[youtube] description:
Watch how we hand-embed realistic wax seeds into a reddish pomegranate candle for the ultimate mind-blowing handmade gift! Seed after seed, the open fruit fills with deep red color, until it is hard to believe that it is made of wax.

Studio note: look closely at the seeds. They sit tightly side by side like tiny red gems, and each one was pressed into the fruit by hand.

Who would you surprise with a candle like this one? Tell us in the comments!

🍎 Learn all our candle making steps & secrets in our digital academy courses:
[[LINK:landing]]

Inside our courses, you'll discover:
Step-by-step video guidance for sculpting realistic fruit and seeds.
Exact color formulas and temperature guidelines for seamless embedding.
Direct global supplier links for all wax types, dyes, and tools.
Complete wick guidelines for burning realistic sculpted shapes safely.

Follow us for more craft inspiration:
[[LINK:yt_fixed_1]]
[[LINK:yt_fixed_2]]
[[LINK:yt_fixed_3]]
[youtube] tags: Pomegranate Candle, Hyper Realistic Candle, Fruit Candle DIY, Fun N' Handy, Handcrafted Gifts, Candle Masterclass, Wax Seeds Tutorial
[youtube] thumbnail_description_he: צילום תקריב של שיבוץ גרעיני השעווה ברימון. טקסט גדול על התמונה: "NOT REAL FRUIT! 🍎🤯"

[pinterest] title: DIY Pomegranate Candle: Embedding Realistic Wax Seeds 🍎✨
[pinterest] description: Watch the satisfying process of hand-embedding wax seeds into a reddish pomegranate candle! Discover how to make hyper-realistic candles step-by-step, plus material secrets and supplier links inside our online courses.
[pinterest] tags: Pomegranate Candle, Hyper Realistic DIY, Handcrafted Gifts, Candle Making Secrets, Wax Art, Creative DIY

=== Example B: a quiet studio moment, not salesy ===
Video: Pome. Shows: a hollow wax pomegranate shell being filled with ruby wax seeds. The instruction did not ask to sell.

Video edits (each edit is written once and used as is on every network that has its length):
[edit 10]
on_screen_text: The art of realistic wax fruit 🍎✨
voiceover: From a hollow wax shell to a ruby-filled pomegranate. Pure studio mindfulness.
[edit 15]
on_screen_text: The art of realistic wax fruit 🍎✨
voiceover: Watching a hollow wax shell transform into a realistic pomegranate is pure studio magic. Placing each handcrafted wax seed inside brings the whole piece to life with unbelievable texture and color.
[edit 30]
on_screen_text: Hollow wax shell | Pomegranate! 🍎✨
Satisfying seed placement 🔴
voiceover: First, we shape the hollow wax pomegranate shell, and then we embed the handcrafted wax seeds inside! The texture transformation is incredible. Would you keep this as decor or burn it?

Network texts:
[facebook] description:
A peaceful studio transformation today 🍎✨🔴
There's something deeply meditative about watching an empty wax form come to life with rich textures and deep reddish tones.
What's your favorite kind of detail in studio work - smooth surfaces or intricate textures? Let us know below! 👇
If you'd like to try it yourself, our courses are here:
[[LINK:landing]]
#candlemaking #waxart #pomegranate #studiolife

[tiktok] description: Shaping a wax pomegranate shell and filling it with ruby wax seeds 🍎✨ Would you burn this or keep it on display? #candlemaking #satisfying #pomegranate #waxart #asmr #crafttok #fyp #diydecor

[youtube_shorts] title: Realistic Pomegranate Candle! 🍎✨ #shorts #satisfying
[youtube_shorts] pinned_comment: What's your favorite fruit design to see made out of wax - pomegranates, lemons, or figs? Tell us below! 👇

[youtube] title: Satisfying Pomegranate Candle Shell & Seed Assembly | Studio ASMR
[youtube] description:
Spend a quiet moment with us in the studio as a hollow wax shell slowly turns into a realistic pomegranate. One by one, the ruby wax seeds find their place inside, and the empty form fills with rich color and texture.

Studio note: the contrast is what makes this piece so satisfying to watch. The shell is smooth and calm, the seeds are bright and full of detail, and together they look like fruit that was just opened.

Would you keep this pomegranate on display, or would you light it? Tell us in the comments!

If you'd like to try making sculpted candles yourself, our online courses teach the technique step by step:
[[LINK:landing]]

Follow us for more craft inspiration:
[[LINK:yt_fixed_1]]
[[LINK:yt_fixed_2]]
[[LINK:yt_fixed_3]]
[youtube] thumbnail_description_he: צילום תקריב של שיבוץ הגרעינים בתוך הקליפה. טקסט גדול על התמונה: "WAX POMEGRANATE 🍎✨"

[pinterest] title: Satisfying Wax Pomegranate Shell & Seed Embedding Tutorial 🍎✨
[pinterest] description: Watch the mesmerizing transformation as a hollow wax shell is filled with handcrafted ruby wax seeds to create a realistic pomegranate candle design.
[pinterest] tags: Pomegranate Candle, Wax Sculpting, Satisfying DIY, Aesthetic Studio, Candle ASMR, Handcrafted Decor`;

// אורך הגרסה בשניות. "long" לוקח את yt_long_seconds, ו-img1-img4 הן תמונות ולא וידאו
function versionSeconds(version, ytLongSeconds) {
  if (version === "long") return ytLongSeconds;
  return /^\d+$/.test(version) ? Number(version) : null;
}

// טווח המילים של הקריינות. בסרטון קצר מהרגיל התקרה היא מה שאפשר להקריא בזמן הזה
function voiceoverRange(version, secs) {
  const [min, max] = VOICEOVER_WORDS[version];
  const cap = Math.min(max, Math.round(secs * WORDS_PER_SECOND));
  // הנחה: כשהתקרה יורדת, הגבול התחתון הוא לכל היותר 85% ממנה, כדי שיישאר טווח
  const low = Math.min(min, Math.round(cap * 0.85));
  return `${low}-${cap} words, never more than ${cap}`;
}

function describeTarget(t, ytLongSeconds) {
  const lines = [`- ${t.network}: ${NETWORK_GUIDE[t.network]}`];
  for (const v of t.versions) {
    const secs = versionSeconds(v, ytLongSeconds);
    if (secs) {
      const words = t.version_fields.includes("voiceover") ? ` Voiceover: ${voiceoverRange(v, secs)}.` : "";
      lines.push(`  - version "${v}": a ${secs}-second video. Fields: ${t.version_fields.join(", ")}.${words}`);
    } else {
      lines.push(`  - version "${v}": image ${v.slice(3)} of ${t.versions.length}. Fields: ${t.version_fields.join(", ")}.`);
    }
  }
  if (t.fields.length) lines.push(`  - fields for the whole network: ${t.fields.join(", ")}`);
  for (const f of [...t.version_fields, ...t.fields]) {
    const spec = FIELD_SPECS[t.network][f];
    if (spec) lines.push(`  - ${f} length: ${spec}.`);
  }
  lines.push(`  - link ids: ${t.link_ids.length ? t.link_ids.join(", ") : "none"}`);
  return lines.join("\n");
}

// גרסה שמופיעה ביותר מרשת אחת היא אותה עריכה, ולכן מזכירים אותה למודל במפורש
// shared: בפוסט מחולק, העריכה מתבקשת פעם אחת בלבד, ומסבירים למודל לאילו רשתות היא תעלה
function sharedEdits(targets, shared) {
  if (shared) {
    const once = Object.entries(shared).map(([v, nets]) =>
      `- version "${v}" is one edit uploaded as is to ${nets.join(", ")}. It is requested only once, under ${nets[0]}: write it to fit all of them.`);
    return once.length ? `\nShared edits:\n${once.join("\n")}\n` : "";
  }
  const byVersion = {};
  for (const t of targets) {
    if (!t.version_fields.includes("voiceover")) continue; // רק וידאו. תמונות פינטרסט לא משותפות
    for (const v of t.versions) (byVersion[v] ||= []).push(t.network);
  }
  const lines = Object.entries(byVersion)
    .filter(([, nets]) => nets.length > 1)
    .map(([v, nets]) => `- version "${v}" is one edit used in ${nets.join(", ")}: write its on_screen_text and voiceover once and repeat them identically in each of these networks.`);
  return lines.length ? `\nShared edits:\n${lines.join("\n")}\n` : "";
}

function fieldGuideFor(targets) {
  const used = new Set(targets.flatMap((t) => [...t.version_fields, ...t.fields]));
  return [...used].map((f) => `- ${f}: ${FIELD_GUIDE[f]}`).join("\n");
}

// בונה את הפרומפט המלא לפוסט. req הוא הבקשה אחרי validatePostRequest
export function buildPostPrompt(req) {
  return `${RULES}

${LINK_RULES}

${EXAMPLES}

=== Your task ===
Write all the texts for this post.

Video name: ${req.video_name}

The writer's instruction for this post (it may be in Hebrew or English; follow it):
"""
${req.prompt}
"""

Networks, versions and fields to write:
${req.targets.map((t) => describeTarget(t, req.yt_long_seconds)).join("\n")}
${sharedEdits(req.targets, req.shared)}
What each field is:
${fieldGuideFor(req.targets)}

Return only JSON that matches the given schema: one object per network, with "versions" holding one object per version, and every field filled.`;
}

// ===== מצב "field": "נסה שוב" על שדה בודד (Milestone 5) =====
// אותם כללים, כללי לינקים ודוגמאות, ואחריהם השדה, הטקסט הנוכחי וההערה של שרית (ARCHITECTURE סעיף 4).
// הנחה: בלי הערה, המודל כותב חלופה חדשה לאותו שדה, באותו אורך ובאותו טון.

function describeField(req) {
  const lines = [`Network: ${req.network} - ${NETWORK_GUIDE[req.network]}`];
  if (req.version === null) {
    lines.push(`Field: ${req.field} (for the whole network). ${FIELD_GUIDE[req.field]}`);
  } else {
    const secs = versionSeconds(req.version, req.yt_long_seconds);
    if (secs) {
      lines.push(`Field: ${req.field} of version "${req.version}", a ${secs}-second video. ${FIELD_GUIDE[req.field]}`);
      if (req.field === "voiceover") {
        lines.push(`Voiceover length: ${voiceoverRange(req.version, secs)}.`);
      }
      // עריכה אחת לכל אורך: הטקסט הזה עולה לכל הרשתות שיש להן את האורך הזה
      lines.push(`This version is one edit uploaded as is to every network that uses a ${secs}-second video, so write it to fit all of them, not only ${req.network}.`);
    } else {
      lines.push(`Field: ${req.field} of image ${req.version.slice(3)}. ${FIELD_GUIDE[req.field]}`);
    }
  }
  const spec = FIELD_SPECS[req.network][req.field];
  if (spec) lines.push(`Length of this field: ${spec}. If the writer's note asks for a different length or structure, follow the note.`);
  lines.push(`Link ids for this field: ${req.link_ids.length ? req.link_ids.join(", ") : "none (write no link markers)"}`);
  return lines.join("\n");
}

// בונה את הפרומפט לשדה בודד. req הוא הבקשה אחרי validateFieldRequest
export function buildFieldPrompt(req) {
  const note = req.note
    ? `The writer's note about what to change (it may be in Hebrew or English; follow it):\n"""\n${req.note}\n"""`
    : "The writer gave no note: write a fresh alternative in the same voice, within the length given above.";
  const instruction = req.prompt
    ? `The writer's instruction for the whole post (it may be in Hebrew or English):\n"""\n${req.prompt}\n"""`
    : "The writer's instruction for the whole post is empty.";
  return `${RULES}

${LINK_RULES}

${EXAMPLES}

=== Your task ===
Rewrite one field of this post. Change only this field.

Video name: ${req.video_name}

${instruction}

${describeField(req)}

The current text of the field:
"""
${req.current_value}
"""

${note}

If the current text has link markers that are allowed for this field, keep them unless the note asks otherwise.

Return only JSON that matches the given schema: {"value": "<the new text of the field>"}.`;
}

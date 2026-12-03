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
// - קצב קריינות של 2.5 מילים בשנייה, לפי ההערה של שרית בקובץ האינסטגרם.
// - החלטה של יוסי: עריכה אחת לכל אורך. אותה עריכה עולה לכל הרשתות שיש להן את האורך הזה, ולכן הטקסט
//   על המסך והקריינות של גרסה זהים בכל הרשתות. רק הכותרת, התיאור, התגיות וההערה המוצמדת שונים לכל רשת.
// - הדוגמאות מ-srit-samples הן מהשיטה הקודמת, שבה לכל רשת הייתה עריכה משלה. הן משמשות רק לטון ולאורך.
//   הן סודרו מחדש לפי עריכה: טקסט אחד וקריינות אחת לכל אורך, ואחריהם הטקסטים של כל רשת.
//   הכתובות הוחלפו בסימון, ופרקי הזמנים (Chapters) הוסרו מתיאור היוטיוב, כי המודל לא רואה את הסרטון.
// - בהערה המוצמדת של 014 ביוטיוב שורטס הכתובת הוסרה, כי ביוטיוב שורטס אין לינקים.
// - הסימון [[LINK:landing]] נכתב בכל רשת שיש לה דף נחיתה, גם בפוסט לא מכירתי, כדי שדף הנחיתה שנבחר
//   (או שייבחר אחר כך) יופיע תמיד. לכן בדוגמה B נוסף לתיאור בפייסבוק משפט עדין עם הסימון,
//   שלא היה במקור של שרית.

const WORDS_PER_SECOND = 2.5;
// הקריינות יצאה ארוכה מהיעד בגרסאות 30 ו-long (למשל 85 מילים במקום 75), ולכן היעד הוא טווח עם תקרה.
// הנחה: 85% מהתקרה כגבול תחתון, כדי שהקריינות לא תהיה קצרה מדי
const MIN_WORDS_RATIO = 0.85;

// מה כל שדה, במילים שהמודל מבין
const FIELD_GUIDE = {
  on_screen_text: "Text overlaid on the video. A short hook, at most two short lines, with one or two emoji.",
  voiceover: "Narration script read aloud over the video. Its length must fit the version length (see the word count).",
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

const RULES = `You write social media texts for Fun N' Handy, a small studio that hand-sculpts realistic wax candles (flowers, fruit, gemstones, seasonal pieces) and sells online candle-making courses.

Rules:
1. Tone: aesthetic, experiential, artistic, warm and sophisticated.
2. Not salesy, unless the instruction says otherwise. Focus on curiosity, on sensory details (ASMR, look, texture, scent, glow) and on community engagement, for example a closing question to the audience. When the courses are mentioned, invite gently.
3. Language: every text is in English, for an American audience. The only exception is thumbnail_description_he, which is in Hebrew.
4. Voiceover: fits the length of its version, at ${WORDS_PER_SECOND} spoken words per second of video. Each version gives a word range: stay inside it and never go over the maximum, because a longer voiceover does not fit the video. Count the words before you answer. Write it to be read aloud: no emoji, no hashtags.
5. Each network has its own voice, as in the examples: TikTok captions are short with hashtags at the end; Facebook captions are a few short paragraphs; YouTube descriptions are longer and structured; Pinterest titles and descriptions are search-friendly.
6. Write only what the instruction and the video name support. Do not invent facts, prices, dates or offers.
7. One edit per length: each video length is a single edit, and the same edit is uploaded to every network that uses that length (for example, the 15-second edit goes to Facebook, TikTok and YouTube Shorts). The on-screen text and the voiceover are burned into the video, so for a given version they must be identical, word for word, in every network where that version appears. Write them once and repeat them. Only the texts outside the video (title, description, tags, pinned comment) are written separately for each network.`;

const LINK_RULES = `Links:
- Never write a URL.
- Where a link belongs, write a short lead-in sentence and then the marker [[LINK:<id>]] on its own line.
- Use only the link ids listed for that network. A network with no link ids gets no markers at all.
- [[LINK:landing]] is the landing page chosen for this post. Include it once in the description of every network that lists it, with a gentle lead-in that matches how salesy the instruction asks to be.
- yt_fixed_1, yt_fixed_2 and yt_fixed_3 are the channel's fixed links. Put them at the end of the YouTube description, each marker on its own line, after one short lead-in line such as "Follow us for more craft inspiration:".`;

// שתי דוגמאות אמיתיות של שרית. 014 מזמין לקורס, 018 הוא רגע מהסטודיו בלי מכירה
const EXAMPLES = `Examples of the studio's real posts, written before the studio moved to one edit per length.
Use them for the voice and the length of each field; do not copy their sentences.

=== Example A: a post that invites to the courses ===
Video: Pomegranate. Shows: hand-embedding wax seeds into a realistic pomegranate candle. The instruction asked to invite to the courses.

Video edits (each edit is written once and used as is on every network that has its length):
[edit 10]
on_screen_text: Handmade gifts that amaze everyone! 🍎✨
voiceover: Nothing beats the reaction when people realize this pomegranate is actually a wax candle! Learn all our secrets in our bio link.
[edit 15]
on_screen_text: Handmade gifts that amaze everyone! 🍎✨
voiceover: There's no better feeling than gifting something you made with your own hands, especially when no one believes it's actually a candle! Embedding these handcrafted wax seeds creates a hyper-realistic pomegranate that leaves everyone speechless. Want to master every step, technique, and material secret? Tap the link in our bio to explore our courses!
[edit 60, horizontal, YouTube only]
on_screen_text: Hyper-Realistic Pomegranate Candle
Learn all steps & secrets - link in description.
voiceover: Welcome back! Today we're showing you a key step in creating one of our most mind-blowing designs: the hyper-realistic pomegranate candle. By hand-embedding individually sculpted wax seeds into the reddish wax body, we achieve a texture and finish that leaves everyone doing a double-take. Making gifts that bring this much amazement is pure joy. If you want to learn the full step-by-step process, color secrets, and direct global supplier links, check the description below to explore our courses!

Network texts:
[facebook] description:
The best gifts are the ones people can't believe you made yourself! 🍎✨🕯️
When you give someone a handcrafted pomegranate candle with real-looking wax seeds embedded inside, the reaction is always pure astonishment. No one believes it's actually made of wax!
Want to learn how to master hyper-realistic candle sculpting from scratch?
In our Fun N' Handy digital academy courses, we break down every single step: full video lessons, color recipes, wick rules, and direct supplier links for all materials.
Ready to create unforgettable gifts? Click here to explore our courses:
[[LINK:landing]]

[tiktok] description:
Is it a real pomegranate or a candle?! 🍎✨ The reaction when gifting this is priceless! Learn the full step-by-step process, techniques, and supplier links in our candle courses! Link in bio ✨ #candlemaking #pomegranate #satisfying #crafttok #asmr #fyp #uniquegifts #waxart

[youtube_shorts] title: Hyper-Realistic Pomegranate Candle (Wax Seeds!) 🍎✨ #shorts #diy
[youtube_shorts] pinned_comment: Ready to make hyper-realistic candles that amaze everyone? Our step-by-step courses and supplier links are waiting for you.

[youtube] title: DIY Hyper-Realistic Pomegranate Candle: Hand-Embedding Wax Seeds Tutorial Preview
[youtube] description:
Watch how we hand-embed realistic wax seeds into a reddish pomegranate candle for the ultimate mind-blowing handmade gift!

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
[youtube] thumbnail_description_he: צילום תקריב של שיבוץ גרעיני השעווה ברימון. טקסט גדול על התמונה: "NOT A REAL FRUIT! 🍎🤯"

[pinterest] title: DIY Pomegranate Candle: Embedding Wax Seeds for a Realistic Look 🍎✨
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
Creating a hollow wax shell and carefully arranging ruby wax seeds inside. There's something deeply meditative about watching an empty wax form come to life with rich textures and deep reddish tones.
What's your favorite kind of detail in studio work - smooth surfaces or intricate textures? Let us know below! 👇
If you'd like to try it yourself, our courses are here:
[[LINK:landing]]

[tiktok] description: Shaping a wax pomegranate shell and filling it with ruby wax seeds 🍎✨ Would you burn this or keep it on display? #candlemaking #satisfying #pomegranate #waxart #asmr #crafttok #fyp #diydecor

[youtube_shorts] title: Building a Realistic Pomegranate Candle! 🍎✨ #shorts #satisfying
[youtube_shorts] pinned_comment: What's your favorite fruit design to see made out of wax - pomegranates, lemons, or figs? Tell us below! 👇

[youtube] title: Satisfying Pomegranate Candle Shell & Seed Assembly | Studio ASMR
[youtube] thumbnail_description_he: צילום תקריב של שיבוץ הגרעינים בתוך הקליפה. טקסט גדול על התמונה: "WAX POMEGRANATE 🍎✨"

[pinterest] title: Satisfying Wax Pomegranate Shell & Seed Embedding Tutorial 🍎✨
[pinterest] description: Watch the mesmerizing transformation as a hollow wax shell is filled with handcrafted ruby wax seeds to create a realistic pomegranate candle design.
[pinterest] tags: Pomegranate Candle, Wax Sculpting, Satisfying DIY, Aesthetic Studio, Candle ASMR, Handcrafted Decor`;

// אורך הגרסה בשניות. "long" לוקח את yt_long_seconds, ו-img1-img4 הן תמונות ולא וידאו
function versionSeconds(version, ytLongSeconds) {
  if (version === "long") return ytLongSeconds;
  return /^\d+$/.test(version) ? Number(version) : null;
}

function describeTarget(t, ytLongSeconds) {
  const lines = [`- ${t.network}: ${NETWORK_GUIDE[t.network]}`];
  for (const v of t.versions) {
    const secs = versionSeconds(v, ytLongSeconds);
    if (secs) {
      const max = Math.round(secs * WORDS_PER_SECOND);
      const min = Math.round(max * MIN_WORDS_RATIO);
      lines.push(`  - version "${v}": a ${secs}-second video. Fields: ${t.version_fields.join(", ")}. Voiceover: ${min}-${max} words, never more than ${max}.`);
    } else {
      lines.push(`  - version "${v}": image ${v.slice(3)} of ${t.versions.length}. Fields: ${t.version_fields.join(", ")}.`);
    }
  }
  if (t.fields.length) lines.push(`  - fields for the whole network: ${t.fields.join(", ")}`);
  lines.push(`  - link ids: ${t.link_ids.length ? t.link_ids.join(", ") : "none"}`);
  return lines.join("\n");
}

// גרסה שמופיעה ביותר מרשת אחת היא אותה עריכה, ולכן מזכירים אותה למודל במפורש
function sharedEdits(targets) {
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
${sharedEdits(req.targets)}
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
        const max = Math.round(secs * WORDS_PER_SECOND);
        const min = Math.round(max * MIN_WORDS_RATIO);
        lines.push(`Voiceover length: ${min}-${max} words, never more than ${max}.`);
      }
      // עריכה אחת לכל אורך: הטקסט הזה עולה לכל הרשתות שיש להן את האורך הזה
      lines.push(`This version is one edit uploaded as is to every network that uses a ${secs}-second video, so write it to fit all of them, not only ${req.network}.`);
    } else {
      lines.push(`Field: ${req.field} of image ${req.version.slice(3)}. ${FIELD_GUIDE[req.field]}`);
    }
  }
  lines.push(`Link ids for this field: ${req.link_ids.length ? req.link_ids.join(", ") : "none (write no link markers)"}`);
  return lines.join("\n");
}

// בונה את הפרומפט לשדה בודד. req הוא הבקשה אחרי validateFieldRequest
export function buildFieldPrompt(req) {
  const note = req.note
    ? `The writer's note about what to change (it may be in Hebrew or English; follow it):\n"""\n${req.note}\n"""`
    : "The writer gave no note: write a fresh alternative of the same length and in the same voice.";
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

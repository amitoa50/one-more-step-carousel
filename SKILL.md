---
name: one-more-step-carousel
description: "Makes Instagram carousels in Hebrew that people keep swiping, from five ready templates: המסע (a message travels from slide to slide), הטשטוש (a chat gets sharper), המעטפה (an envelope opens), הכבלים (pick an option and follow its cable to the answer), הזום (closer and closer to a tiny note). Takes one idea from any business, writes the text, draws the slides in code (1080x1350 images or videos) and gives a preview to swipe. Use whenever the user asks for a carousel, a multi-slide Instagram post, moving slides or a swipe game, even without naming a template. Hebrew triggers: קרוסלה, קרוסלות, קרוסלה מונפשת, קרוסלה אינטראקטיבית, שקופיות לאינסטגרם, פוסט עם כמה תמונות, טמפלייט לקרוסלה, סגנון המסע, סגנון המעטפה. Not for a single image, a reel, or a presentation."
---

# One More Step Carousel

One idea in, a finished carousel out. The pictures and the movement are already built, and everything is drawn in code, so the Hebrew is always correct and there is nothing to pay for.
Your job is the idea and the words: fill in a spec file. Do not write new HTML.

Talk to the user in simple Hebrew. Most of them are not technical.

## The five templates

| `only` | Name for the user | What the viewer does | Fits | Output |
|---|---|---|---|---|
| `travel` | המסע | Swipes to see where a small message ends up | a process, steps, a customer story | 6 videos + a closing image |
| `chat` | הטשטוש | Swipes until a blurred chat is readable | a secret, a surprise, a common mistake | 6 images |
| `envelope` | המעטפה | Opens an envelope and pulls out the letter | a tip, an invitation, an announcement | 7 images |
| `cable` | הכבלים | Picks one of four options and follows its colour | frequent questions, kinds of customers | 4 images |
| `quote` | הזום | Gets closer to a tiny handwritten note | a detail everyone misses | 7 images |

## Workflow

1. **Get three things:** what the business does, the one idea of this post, and what the reader should do at the end. If the user already said them, do not ask. Optional: Instagram handle, logo file, brand colour.
2. **Choose one template** by the table and say why in one line. If the user named one, use it.
3. **Write the text** by the rules in "Writing". Show it to the user as a short table (slide, text) and wait for a yes. Changing a word now is quicker than after the build.
4. **Fill the spec.** Copy `examples/לקוח-שנעלם.json` into the user's folder, keep the part of the chosen template plus `end`, and set `"only"`. Every field, with its length: `references/templates.md`.
5. **Quick build:** `node <skill>/scripts/build.mjs <spec.json> --quick`. Takes seconds. `FIX` means a field is missing or a text is too long: shorten the text. `OK` means only that the text fits.
6. **Look** at `sheet.png` and at the busiest slide in full size, with the checklist below. Fix and repeat.
7. **Full build:** the same command without `--quick`. Only `travel` makes videos, about half a minute in total.
8. **Hand over** `preview.html` first: it opens in any browser and swipes like on a phone. Then the folder with the numbered files, to upload in that order, in 4:5. Videos are silent; music is added in Instagram.

Asked for all five on one idea: `--only all` builds five separate carousels from a spec that holds all the parts. Give each template a different angle of the idea.
Asked to *show* the five templates in one post: leave `only` out. That builds a 7-page carousel of videos in which every page shows a whole template working. It needs `cover` and `ask`, and takes one to three minutes.

## Writing

- Hebrew people say out loud, plural ("אתם"). Read every slide aloud. If it sounds like an ad, write it again.
- Open on the customer's moment. What did they say, ask, or stop answering?
- The payoff must be worth the swipes. If the last slide says something obvious, choose another idea.
- Facts, prices, results and customer stories come only from the user. An invented chat or price quote is fine as an illustration, never as a real testimonial. In doubt, set `"tag": "דוגמה"` in the showcase, or say it in the caption.
- No promise of income or results.
- One request at the end. Offer a guide or a file only if the user has one.

## Checklist

- The first slide works alone: a stranger understands the subject in two seconds and wants to swipe.
- In `cable` the four answers are really different, and each fits its own question.
- In `quote` the rows add up to the total (the script checks).
- Nothing covers a word that matters. Names, prices and dates are right.

## Direction

In `travel` and `cable` something crosses from slide to slide, so the side of the next slide matters. The default is a next slide that comes from the right. In some phones set to Hebrew it may come from the left; we have not verified this. Ask the user to open any carousel on their phone and look. `--both` builds both versions; the second is named "הבאה משמאל". The other three look the same either way.

## Needs

Node.js 22+, and Chrome or Edge. FFmpeg only for videos. If something is missing the script says what: explain it in one sentence, and install only after the user agrees.

Never publish or schedule for the user.

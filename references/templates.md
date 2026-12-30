# Spec file

One JSON file. `\n` breaks a line, and lines never wrap by themselves unless noted. Text shrinks a little to fit. If it is still too long the script says so.

## General

| Field | Meaning |
|---|---|
| `only` | `travel`, `chat`, `envelope`, `cable` or `quote`. Leave out for the showcase of all five |
| `label` | name in the preview |
| `handle` | Instagram name, for example `@mybusiness`. Shown on the closing slide |
| `logo` | square image, path relative to the spec. Shown on the closing slide |
| `color`, `accent` | brand colours, like `#6A35F2`. Background and call box of the closing slide |
| `direction` | `next-from-left` if the next slide comes from the left (see Direction in SKILL.md) |
| `end` | the closing slide: `title` (2 lines, up to 13 characters each), `call` (up to 18), `text` (one line that may wrap, up to 60). Leave out for no closing slide |
| `caption` | text for the post, saved as caption.txt |

## travel
- `titles`: exactly 6, each up to 2 lines of 10 characters. Slide 1 opens the story, 2 it was seen, 3 waiting, 4 a night passes, 5 something new, 6 the answer. The skies are fixed (morning, noon, sunset, night, sunrise, day), so the story should pass through one night.
- `first`: the message that travels on slides 1 to 4. `second`: the message on 5 and 6. Up to 14 characters.
- `reply`: the answer on the last slide, up to 11.

## chat
- `name`: who the chat is with. A first name that is not a real customer, or a type such as "לקוחה חדשה". `status`: small line under it.
- `mine`: your message, 2 lines of up to 18. `gap`: "שלושה ימים אחר כך". `theirs`: the payoff, 3 lines of up to 16.
- `cue`: the question on the blurred slides, up to 16.

## envelope
- `title`: 2 lines of up to 12, above the closed envelope.
- `letter`: exactly 2 parts. First, black: 2 lines of up to 13. Second, red, the payoff: 3 lines of up to 12.
- `sign`: who signed.

## cable
- `titles`: exactly 3 (the question, the tangle, the answers), up to 2 lines of 11.
- `from`: exactly 4 options, up to 13. `to`: the answer to each one, in the same order, up to 15. The cables cross by themselves.

## quote
- `title`: 2 lines of up to 11. `doc`: name of the document, up to 11.
- `rows`: exactly 3 amounts. `total`: `["סה״כ", "₪ 4,800"]`. They must add up. No prices to show? Quantities or hours work too.
- `secret`: the tiny note, 4 lines of up to 9. The whole carousel is built for this sentence.
- `signature`: small text at the bottom of the page.

## Only for the showcase of all five
All five parts, and also:
- in every part: `name` (in `chat` it is `title`, because `name` is the person): the page title. `text`: how the style works, 2 lines of up to 38. `fits`: "מתאים ל", one line.
- `cover`: `big` (a number), `title`: exactly 3 lines, up to 10, 17 and 17.
- `ask`: the last page: `title` (2 lines of 15), `call`, `text`.
- `tag`: a sticker on every example, usually "דוגמה".

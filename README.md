# Waypin UEQ

A branded web version of the User Experience Questionnaire (UEQ) for the Waypin prototype tests. It has no build step and no dependencies, so you can host it as a plain static site (GitHub Pages, Netlify, Vercel, Cloudflare Pages…).

- **Full UEQ** (26 items, 6 scales) or **UEQ-S** (8 items: pragmatic, hedonic, overall)
- English and Spanish, switchable on the welcome screen
- Every answer is stored in a **Google Sheet** through a free Apps Script endpoint, with a copy kept on the device until the sheet confirms it
- Built on the Waypin brand book: Periwinkle / Ink / Paper, the six route colours, Inter, the self-drawing route, the map pin, and sheets that slide up on a spring
- Accessible: real radio buttons inside a fieldset with a legend, keys 1–7 to answer, visible focus, progress announced to screen readers, 44px+ targets, reduced-motion and high-contrast support

```
index.html          markup for all screens
css/styles.css      brand tokens, layout and motion
js/config.js        ← the only file you need to edit
js/items.js         UEQ items (EN/ES), scales and scoring
js/app.js           flow, saving and admin page
assets/             logo
backend/Code.gs     Google Apps Script that writes to the sheet
```

## 1. Set up saving (about 5 minutes)

1. Create a new Google Sheet, for example "Waypin UEQ responses".
2. In the sheet, open **Extensions → Apps Script**. Delete the sample code and paste in everything from `backend/Code.gs`.
3. Change `TOKEN` at the top to any private word. This stops random posts from landing in your sheet.
4. Click **Deploy → New deployment**. Choose the type **Web app**, then set:
   - Execute as: **Me**
   - Who has access: **Anyone**

   Click Deploy and approve the permissions when Google asks.
5. Copy the **Web app URL** (it ends in `/exec`). If you open it in a browser you should see `{"ok":true,...}`.
6. Open `js/config.js`, paste the URL into `endpoint`, and put the same word you used for `TOKEN` into `token`.

The first response creates a `Responses` tab with a header row. If you change `Code.gs` later, deploy again with **Manage deployments → Edit → New version**, so the URL stays the same.

If `endpoint` is left empty, the site still works and answers are only kept on the device (see the admin page below).

## 2. Deploy

Upload the whole folder to any static host. Test it locally with:

```
npx serve .        # or: python3 -m http.server
```

## 3. Link to it from the prototypes

You can pass these URL parameters:

| Parameter | Values | Effect |
|---|---|---|
| `platform` | `ios`, `android` | Records the version tested and hides that question |
| `lang` | `en`, `es` | Starting language |
| `v` | `full`, `short` | Full UEQ (26) or UEQ-S (8) |
| `p` | any code, e.g. `P07` | Pre-fills the participant code |

Examples:

- Android test in Spanish: `https://your-site/?platform=android&lang=es`
- iOS test, short version, participant 3: `https://your-site/?platform=ios&v=short&p=P03`

In Figma, add an **Open link** action with the matching URL to the "Finished" button on each prototype's last tester-guide frame.

## 4. The data

Each response becomes one row:

| Columns | Meaning |
|---|---|
| `responseId` | Unique ID, so repeated sends are ignored |
| `receivedAt`, `submittedAt`, `startedAt`, `durationSec` | Timing |
| `study`, `participant`, `platform`, `language`, `version` | Context |
| `changes` | How many answers the person changed |
| `item_1` … `item_26` | Full UEQ raw answers, 1–7 (left word = 1) |
| `ueqs_1` … `ueqs_8` | UEQ-S raw answers, 1–7 |
| `score_*` | Scale means from −3 to +3 (already reversed where needed) |
| `comment`, `itemTimesMs`, `viewport`, `timezone`, `userAgent` | Extra information |

The item order and left/right word positions match the official questionnaire, so the raw `item_*` / `ueqs_*` columns can be pasted straight into the official **UEQ Data Analysis Tool** (Excel) from [ueq-online.org](https://www.ueq-online.org). That tool also gives you the benchmark comparison and the reliability (Cronbach's alpha) checks.

## 5. Admin page

Open `/?admin=1` on the testing device to see how many responses are stored there and how many are still waiting to be sent. From there you can **export them as CSV**, **send pending ones now**, or clear the device between sessions. If a test machine was offline, the answers are sent automatically the next time the page loads while online.

## 6. Settings in `js/config.js`

| Key | Default | |
|---|---|---|
| `endpoint` | `''` | Apps Script web app URL |
| `token` | `'waypin-ueq-2026'` | Must match `TOKEN` in `Code.gs` |
| `defaultVersion` | `'full'` | `full` or `short` |
| `defaultLanguage` | `'en'` | `en` or `es` |
| `study` | `'Waypin prototype test · Dec 2026'` | Saved with every row |
| `askComment` | `true` | Shows the optional comment screen |
| `showResults` | `true` | Shows the participant their own scale scores at the end |

Set `showResults` to `false` if you don't want earlier participants' scores to influence anyone who might see the screen.

## Notes

- **Spanish wording:** the Spanish UEQ-S items were checked against the official PDF. The Spanish wording of the full 26-item version in `js/items.js` should be compared with the official Spanish UEQ before you run tests in Spanish.
- **Privacy:** nothing identifies a person unless you put it in the participant code. The site uses no cookies and no analytics. It loads Inter from Google Fonts; to avoid that request, self-host the font and remove the `<link>` tags in `index.html`.
- **Security:** the token only keeps out casual spam, because anyone can read it in the page source. The script limits text length and strips leading `=` `+` `-` `@` so nothing in a response can run as a spreadsheet formula.

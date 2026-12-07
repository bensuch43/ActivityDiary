# Activity Diary (PWA)

A single-page, offline-first activity and mood diary. All data stays in the browser's local storage on the device.

## Files

| File | Purpose |
|---|---|
| `index.html` | The app. Settings are in the `CONFIG` block at the top of the script. |
| `sw.js` | Service worker. Precaches the app shell and serves it offline (stale-while-revalidate). |
| `manifest.json` | Install metadata: name, colours, icons. |
| `icon.svg`, `icon-192.png`, `icon-512.png` | App icons. |
| `icon-maskable-512.png` | Android adaptive icon (artwork kept inside the safe zone). |
| `apple-touch-icon.png` | iOS home-screen icon (180×180). |

## Deploy

1. Put all the files in one folder on any static host that serves **HTTPS**. Examples: GitHub Pages, Azure Static Web Apps, or a SharePoint-free web server. Service workers don't run over plain HTTP, except on `localhost`.
2. Open the URL on the phone.
   - **Android/Chrome:** use the menu, then **Install app**.
   - **iOS/Safari:** tap **Share**, then **Add to Home Screen**.
3. After you deploy an update, users get it on their **second** launch, because the cached copy opens first and refreshes in the background. Bump `CACHE` in `sw.js` only if you rename or remove shell files.

## Export a date range

**Menu**, then **Export a date range…**, opens a sheet with presets (This week, Last week, Last 4 weeks, This month, Last month, Everything) and From/To date pickers. The sheet opens on the week you're looking at. It shows the range, the number of days and the number of entries. Then choose:

- **PDF:** one A4 landscape page per Monday–Sunday week. Weeks with nothing logged are skipped. Days outside the range are hatched, and each page header shows the range and its page number.
- **Share link:** the whole range in one link. The sheet shows the link's length before you send it. Past `CONFIG.shareLinkMaxChars` (8,000), the link option switches off.
- **CSV:** one row per entry, named `activity-diary-<from>-to-<to>.csv`.
- **Text:** a plain-text summary to share or copy.

The menu's **Share week as link** and **Print / save week as PDF** still give you the viewed week in one tap.

## Share as link

**Menu**, then **Share week as link**, puts the whole visible week into the URL fragment (`#…`). The link opens a read-only page: week summary, averages, mood mix and a day-by-day timeline. Nothing is stored on the recipient's device unless they tap **Add to my diary**, which merges the entries and warns first how many filled slots would be overwritten. The page also has **Copy as text** and **Print / PDF**.

- **Format (version 2):** `[2, first day yyyymmdd, number of days, rows]`. Version 1 links (one week) still open. Compact JSON, then `deflate-raw`, then base64url. The first character is `z` for compressed or `j` for plain, whichever is shorter. A busy week with 31 entries comes to about 380 characters.
- **Privacy:** browsers never send the fragment to the web server. The diary content is still visible to anyone who has the link, and to whatever app you send it through.
- **Mood list:** links store the built-in moods by their **position** in `CONFIG.moods`. Only add new moods to the **end** of the list. Reordering or removing moods changes how older links decode.
- **Length:** some messaging apps cut very long URLs short. If a full week won't send cleanly, use **Export week (CSV)** or **Back up (JSON)** instead.

## Printed week / PDF

**Print / save week as PDF** prints a designed A4 landscape page. It has a header band with the week's totals and averages, a mood-mix bar, and the full 7 × 9 grid. A busy week is scaled down to fit one page instead of having text cut off. At less than 62% scale it runs onto a second page instead, because the text would be too small to read. Mood colours are set in `CONFIG.moodColours`.

## Accessibility and motion

- Animations switch off when the device has *Reduce motion* turned on.
- The 3D pointer tilt only runs with a mouse or trackpad.
- On touch screens, swipe left or right on the day list to move between days.

# Aryan & Mahima: save-the-date page

One static page (`index.html`, CSS and JS inline), one calendar file, no backend, no tracking, no outside requests.

## Test locally
- Start: `python3 tools/serve.py`, then open http://localhost:8000 (or the Wi-Fi address it prints, on your phone).
- Check the calendar file: `tools/check-ics.sh` (must say ALL GOOD).
- Make the WhatsApp preview image: with the server running, `tools/make-og.sh 2` renders `og/og-v2.html` to `og/og-v2.jpg`.

## How the page behaves
- **iPhone / Mac / PC:** the big button opens `aryan-mahima-wedding.ics`. iPhone shows one sheet; the guest taps **Add All**.
- **Android:** many Android phones can't open a `.ics` file, so the button adds the wedding to Google Calendar, then turns into
  "Step 2: add the ticket reminder". Samsung users also get a link to the `.ics` file.
- **In-app browsers** (WhatsApp on Android, Instagram, Facebook): a small hint appears with "Open in Chrome" (Android) or
  "Open in Safari" steps (iPhone), plus Copy link. Normal browsers never see it.
- **English only, phones only.** The page is one phone-width column (it shows centred on a computer).
  The Hindi/Marathi switch was removed for now; it is in commit 83020fb if you want it back, and its fonts are still in `fonts/`.

## The wedding look
- The page is a boarding pass on a plain warm-cream background: a sindoor header with a marigold edge,
  "Your home" to NAG (Nagpur), the dates, a tear line, and a stub with the countdown between two painted clay kalash.
- The couple's portrait (`img/couple.webp`, background and white outline removed) stands in the arch, between two marigold
  strands, just behind the pass.
  On screens 630px tall or less it steps aside so the button stays on the first screen.
- `scene.js` draws the live background on one canvas: the marigold toran with swaying strands and jasmine strings,
  twinkling lights and falling petals.
  It pauses when the tab is hidden and shows a still frame for guests who turn off motion. About 3 KB gzipped.
- The split-flap "Boarding in N days" on the stub counts the days to 13 March (India time). It hides itself after 14 March.
- The arch, strands, kalash, lotus and petal rangoli are inline SVG in `index.html`; their colours come from the CSS tokens.

## Background music
- A "Play music" button sits at the top right. It only appears when `audio/bhageshri.m4a` exists, and the song only
  downloads when a guest taps it (phones never allow music to start by itself). It loops, and pauses when the guest leaves the page.
- **Rights first:** "Bhageshri" by Janapriyan Levine is a copyrighted recording. Get the artist's permission or a licence
  that covers playing it on a public website before adding it.
- Add it as AAC so every phone can play it: `afconvert -f m4af -d aac@44100 -b 96000 <your file> audio/bhageshri.m4a`
  (about 0.7 MB per minute). A 1 to 2 minute excerpt that loops keeps it light.
- `tools/serve.py` answers byte-range requests, so the song also plays on an iPhone during local testing.

## Calendar file rules
- Never change the UIDs: guests would get duplicate events. `tools/check-ics.sh` fails if they change.
- Keep CRLF line endings (`.gitattributes` does this).
- If an event changes after guests have the file, raise its `SEQUENCE` by 1.
- The ticket reminder is an all-day event on 10 Jan 2027 with an alert at 10:00 (`TRIGGER:PT10H`).
  Apple Calendar uses that alert. Google Calendar ignores alerts in imported files and uses the guest's own default.
  Outlook uses its own all-day reminder.

## Fonts
(The two Devanagari fonts are unused while the page is English only.)
Self-hosted in `fonts/`, trimmed to the letters this page uses (see `fonts/LICENSE.md`).
The Hindi and Marathi fonts only contain the heading words ("Save the Date", names, date, city).
**If you change those words, re-make the fonts** (needs `brew install fonttools`, and the original fonts from github.com/google/fonts):

```bash
pyftsubset TiroDevanagariHindi-Regular.ttf --text="तारीख़ याद रखिए आर्यन और महिमा 13 और 14 मार्च 2027 नागपुर" --unicodes="U+0020,U+0030-0039,U+2013,U+0026,U+200C-200D,U+25CC" --layout-features='*' --no-hinting --desubroutinize --flavor=woff --output-file=fonts/tiro-deva-hindi.woff
```

(same for Marathi with `TiroDevanagariMarathi-Regular.ttf`, the Marathi words and `fonts/tiro-deva-marathi.woff`).

## Changing the couple photo
1. Use a picture with the background already removed (transparent PNG or WebP).
2. Keep the top part (head to waist), 540px wide, saved as WebP under about 80 KB, at `img/couple.webp`.
   If its size changes, update `width`/`height` on the `<img class="couple">` in `index.html`.
3. If guests have already received the link, re-make the preview as a new version (`og/og-v3.html`, `tools/make-og.sh 3`),
   point `og:image` and `twitter:image` at `og-v3.jpg`, and share the link as `/?v=3`.

## Deploy (paused for now)
1. Create the Vercel project (Framework: Other, no build command, output = root) and note the `*.vercel.app` name.
2. Replace `https://aryan-mahima.vercel.app` everywhere (`grep -rn "vercel.app" .`): og:url, og:image, twitter:image, this file.
3. Check headers: `curl -I https://<your-url>/aryan-mahima-wedding.ics` and `curl -I https://<your-url>/og/og-v2.jpg`.
4. WhatsApp preview: run the URL through the Facebook Sharing Debugger ("Scrape again"), then share it as `https://<your-url>/?v=2`.
   Never overwrite an old `og-vN.jpg`; it is cached for a year.

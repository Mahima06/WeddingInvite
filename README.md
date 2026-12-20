# Aryan & Mahima: save-the-date page

Test locally:  `python3 tools/serve.py`  then open http://localhost:8000 (or the Wi-Fi address it prints, on your phone).
Check the file: `tools/check-ics.sh`

Before deploying:
1. Replace `https://aryan-mahima.vercel.app` in index.html (og:url, og:image, twitter:image) with the final URL.
2. When the real photo arrives: put it at img/photo.jpg (square, under 100 KB), point the <img> at it, and make og/og-v2.jpg (1200x630, under 300 KB). Update the og:image / twitter:image URLs and share the link as /?v=2.
3. Deploy: push to GitHub, import in Vercel (Framework: Other, no build command, output = root).
4. Verify headers: `curl -I https://<your-url>/aryan-mahima-wedding.ics`
Never edit the UIDs in the .ics after guests have received it.

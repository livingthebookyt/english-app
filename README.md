# إنجليزي الشغل (English for work app)
Static web app. No build step, no backend. Open index.html over HTTP(S) (service worker and mic need http://localhost or https).
Preview: cd app && python3 -m http.server 8000
Files: index.html, app.js, content.js (all lessons + placement test), sw.js (offline), a/*.mp3 (273 clips, 1.7 MB, Piper en_US-lessac-medium, 24 kbps mono).
Add words: edit UNITS in content.js, then regenerate audio for new ids (clip id = unit key + index, "s" suffix = sentence).

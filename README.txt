HACKII VIP PRNG Game
====================

Files:
- index.html : main page
- style.css  : styles (VIP neon dark theme)
- script.js  : logic (crypto-seeded PRNG, 60s round, preview at 20s)
- README.txt : this file

How it works:
- Each round is 60 seconds.
- The script generates a cryptographically-seeded deterministic result at round start.
- A preview (the same result) is shown at 20s (i.e., 40 seconds before lock).
- Final locked result is displayed at 00s and will match the preview.
- The seed used for the round is displayed in the notice when final locks, so you can reproduce the result offline if needed.

To use:
- Open index.html in a browser (mobile-friendly).
- Click "Start Round" or let it auto-start.
- The "HACKII 🇮🇳 VIP" branding is included as requested.

Notes:
- This is a client-side app and uses window.crypto.getRandomValues() to seed the PRNG.
- If you want a server-side reproducible system (signed results, audit logs), I can prepare a server implementation too.

Made for you: HACKII 🇮🇳
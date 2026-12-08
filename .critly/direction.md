# Direction

Subject: jaal's landing page. jaal is a browser for Windows and Mac with an agent built in: it does tasks in its own tabs, sorts open tabs, and keeps a timeline of the day. It runs on the visitor's ChatGPT or Claude plan.
Job: show what the browser does for you, in the order a day goes, and take an email for the waitlist.
Kept: the page is one day. Scrolling moves a clock from 8:00 AM to 11:30 PM. The sky behind the page follows the clock from day through gold and dusk to night, and each feature is a sheet of paper at the hour you would use it. Also tried: a day sky at the top and a dusk sky at the bottom with flat cream sections between. The sky was decoration there, and nothing tied the sections together.
References: Arc's and Zen's sites (the product window as the hero), pixel-art skies (flat colors, ordered dither, no blending), Rewind's timeline in the app (the rail at the bottom is the same idea).

## Materials
- Type: Fraunces (soft, optical size 72 to 120) for headlines and numbers only. Instrument Sans for everything else. The window drawings use the system face, like the app.
- Palette: the app icon's Clay (#c4502a for buttons, #ab4322 for text on paper) and Ink (#2a1d16) on paper (#fcf8f1) and sand (#f0e6d6). Skies are in `lib/sky.ts`: day blue, golden hour, dusk, night. White text on the day sky stays on #3470d0 or darker.
- Shape: panels are large sheets with a 22 to 40 px radius. Demos sit in a sand well inside them. Inside a window drawing, radius 14 outside and 10 inside.
- Imagery: the jaal window and its parts, drawn in HTML from the app's design with real site icons. No stock art, no letter tiles.
- Signature: the dithered sky (4 px cells, 8 by 8 Bayer, flat colors only) and the day rail.
- Voice: plain, specific, unhurried. Each headline says what the visitor gets. Numbers come with what was measured and when.
- Motion: each demo plays the feature once it is on screen and stops off screen. The agent's cursor glides, and what it changes appears when it arrives. The sky runs at 12 frames a second. Reduced motion holds everything still.

## Standard
Layout, navigation, controls and states follow the platform and Critly's concepts. `critly check` on the running page ends with 0 errors.

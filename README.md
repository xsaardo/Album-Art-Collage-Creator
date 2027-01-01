> **Note:** This application is a fork of [xsaardo/Album-Art-Collage-Creator](https://github.com/xsaardo/Album-Art-Collage-Creator). The original project is usually deployed at https://xsaardo.github.io/Album-Art-Collage-Creator/

# Features
- Create a collage of album art by searching through the iTunes Search API (no API key required)
- Customize number of rows, columns, album art dimensions, background color and margins (all settings update live, no "Go" button needed)
- Seamless grid: no borders or gaps between album covers, centered on the screen
- Download the collage as a PNG
- Randomly shuffle artwork around ("Shuffle Images" button)
- Drag and drop albums to move them around (dropping on another cell swaps them)

![Sample album art collage](https://github.com/xsaardo/Album-Art-Collage-Creator/blob/master/21083467_1641936972491803_133626312758074998_o.jpg "Sample album art collage")

# Changes compared to the original version
- **Search backend:** replaced the Last.fm API (whose key now returns error 33 "Pro Required") with the iTunes Search API, called directly with `fetch()`. No API key is needed.
- **Removed dependencies and secrets:** deleted the 1.4 MB Browserify `bundle.js` (which contained the `lastfmapi` library and the hardcoded Last.fm `api_key`/`secret`). `index.html` now loads `albumart.js` directly.
- **Error handling:** handles cancelled prompts, empty search results and network/HTTP errors with user-facing messages instead of uncaught exceptions. Covers are requested at 600x600.
- **Grid layout:** removed borders and spacing between images (fixed the invalid CSS `border` declaration) and centered the collage vertically and horizontally.
- **Album Art Size:** the input field is now actually applied to the grid.
- **Redesigned UI:** modern, responsive interface based on the layout of the original app (header with instructions, settings panel, collage area, footer with credits), with all settings always visible and applied live. All texts are in English.
- **New features:** "Shuffle Images", drag and drop, background color, margins and a "Download PNG" button that exports the collage as `collage.png` using a canvas.
- **Code cleanup:** removed accidental globals, replaced inline `onclick` attributes with `addEventListener`, added `<meta charset="utf-8">`.

# Additional features to be added
- User profiles, saving/sharing collages
- Autogenerate collages based on Spotify/etc music listening history
- Embedded Spotify player

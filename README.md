# colinblackshear.com

Colin Blackshear's site. Visitors land in the studio, a 3D room where each body of work is an object to click into. The films live in a 3D 1970s TV (`tv/`) that powers on and plays a reel; a channel dial flips between films and music.

- `index.html` is the studio. `tv/index.html` is the TV room: the 3D set (Three.js), the channels, and the sound.
- The films are streamed from Vimeo. Each channel's entry in the `WORKS` list takes a `vimeo` id.
- Every push to `main` deploys to GitHub Pages.

## Interactive lab

`lab/` holds the Interactive section. Each experiment lives in its own folder (`lab/808/`, `lab/many-doors/`) and gets one entry in `lab/experiments.js`, which the lab index reads. To add an experiment, drop a folder in and add an entry; `status: 'soon'` shows a placeholder.

### Many Doors

`lab/many-doors/` is the Many Doors series. The hub (`lab/many-doors/`) is a short visual intro and then a hall of doors, one per tradition. Behind each door is a journey, a few minutes of click-through at `lab/many-doors/<book>/`, with the full illustrated book at `<book>/book/` and the daily walk at `<book>/walk/`. The atlas of twenty-six traditions is at `atlas/` and the capstone book at `doors/`. The Tibetan pair (The Bardo Manual and The Forty-Nine Day Walk) is at `lab/many-doors/tibetan/` and `tibetan/walk/`; those two are kept by hand. `lab/bardo/` only redirects there, for old links. The pages are built in the Spirit Project, not by hand here. To add or update books, run `python3 tools/many-doors.py <spirit-books folder>`, which copies every page in its `books.json` and points the links between them at the site. Bump `doors` in the lab entry when the shelf grows.

The Rhythm Composer's MP3 download uses LAME (https://lame.sourceforge.net) through lamejs, included unmodified under the LGPL in `lab/808/vendor/`.

`music/` is the radio. Stations come from `music/tracks.js`: drop an audio file in `music/tracks/` and add a line there. `wordmark.js` draws the neon name on any `<svg data-wordmark>`.

## The studio

The homepage (`index.html`) is the artist's room: one 3D space where each body of work is an object you click into. The TV goes to `tv/`, the radio to `music/`, the door to `lab/`, the easel and the empty plinth show a short card for now, and the Kaleidobox on its plinth opens a playable teaser. Pieces are listed in `PIECES` at the top of the room's script.

`studio/kaleidobox.js` is the teaser of Colin's Kaleidobox (the full app is at kaleidobox.app). Visitors get Play, Colin's scenes and two knobs; the rest of the rack is shown locked. The link, the rail of tools and the scenes are in `KB_CONFIG` and `SCENES` at the top, so the teaser can follow the real box as it changes. `#kaleidobox` on the homepage opens it straight away; the old `studio/` address redirects there.

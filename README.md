# Pañcāṅga

An interactive 3D view of the astronomy behind the Vedic calendar, in English and Telugu.

**[Open the app](https://g-abhi.github.io/panchaangam-viz/)**

[<img src="docs/tour.gif" width="460" alt="The quick tour: what the app shows, how to move around the 3D view, how to read the rings, how to change the date and place, the five parts of the calendar, and eclipses and animations">](https://g-abhi.github.io/panchaangam-viz/?tutorial=1)

A Pañcāṅga describes where the Sun and Moon are. This app shows the calendar and the sky side by side, so you can see why today is a particular Tithi, Nakṣatra or month.

- **Calendar values** for any date from 1800 to 2399, any time and any city: Tithi, Vāra, Nakṣatra and Pāda, Yoga, Karaṇa, lunar month (Amānta and Pūrṇimānta, with Adhika months), solar month, year (Saṃvatsara), Ayana, Lagna, sunrise, sunset, moonrise and moonset.
- **3D sky** with the Sun, Earth, Moon, five planets, Rāhu and Ketu, the 12 Rāśis and the 27 Nakṣatras. Click anything for details.
- **Eclipses** visible from the chosen place, with local timings and the shadow drawn in 3D.
- **Three animations** that explain the sidereal and solar day, the length of the lunar month, and Jupiter's backward motion.
- **A glossary** of key terms, linked from the texts, and a **search** (`/`) for terms, articles and parts of the 3D view.
- **A six-page tour**, short articles, light and dark modes, and links that open a given view or a given moment and place.

## Run it

You need Node.js 20 or later.

```bash
npm install
npm run dev       # development server
npm test          # calendar, time and content tests
npm run lint
npm run build     # production build in dist/
npm run deploy    # publish dist/ to GitHub Pages
```

The app is served from `/panchaangam-viz/`. Change `base` in `vite.config.js` to host it elsewhere. `.env.example` lists the one optional setting.

## How the code is organized

```
src/
  App.jsx            loads the ephemeris, then the application
  Panchanga.jsx      application state and layout
  lib/               calculations; no React (panchanga.js is the place to start)
  data/              names, interface text and articles in both languages
  hooks/             theme, URL, split pane, city search, animation playback
  components/
    panel/           calendar panel and time controls
    scene/           three.js scene
    facts/           articles
    modals/          explainer animations and feedback
    tour/            quick tour
    ui/              basic controls
tests/               run in plain Node, against the real ephemeris
docs/ACCURACY.md     methods, conventions and known limits
```

`computePanchanga(jd, location, lang)` in `src/lib/panchanga.js` returns everything the panel shows and works without the interface.

## Links

| Parameter | Example values |
| --- | --- |
| `focus` | `sun`, `moon`, `jupiter`, `rahu`, `leo`, `rohini`, `pada-2`, `tithi` |
| `star` | `betelgeuse`, `regulus`, `theta-hydrae`; with `focus`, its Nakṣatra or Rāśi: `?focus=ardra&star=betelgeuse` |
| `constellation` | `orion`, `hydra`, `corvus`; used in the same way: `?focus=mrigashira&constellation=orion` |
| `view` | `chakra`, `solar`, `earth-moon` |
| `tab` | `at-a-glance`, `fun-facts`, `glossary` |
| `term` | with `tab=glossary`, the entry to show: `tithi`, `adhika-masa` |
| `lang` | `en`, `te` |
| `tutorial` | `1` |
| `time` | a moment in universal time: `2027-01-12T01:18:58Z` |
| `lat`, `lon`, `place` | with `time`, the place in degrees and its name: `17.385`, `78.4867`, `Hyderabad, Telangana, India` |
| `camera` | with `time`, where the camera is and what it looks at, as the link button writes them |

The link button next to the calendar button makes a link with `time`, the place and `camera`. Otherwise they are never in the address, because they can be someone's birth details.

## Accuracy

Positions come from the Swiss Ephemeris with the Lahiri ayanamsa. In the 3D view, distances from the Sun, directions and angles are to scale; body sizes and the Moon's distance are enlarged. Positions, rise and set times and eclipses have been compared with NASA JPL, the US Naval Observatory and timeanddate.com. Read [docs/ACCURACY.md](docs/ACCURACY.md) before relying on the output, especially for choosing the date of a festival or ritual.

This is an independent project. It is not affiliated with or endorsed by any space agency or government.

## License and credits

The code is under [GPL-3.0-or-later](LICENSE). It bundles `country-state-city`, which is GPL-3.0, and `swisseph-wasm` and the Swiss Ephemeris by Astrodienst AG, which are under AGPL-3.0: anyone who runs a changed copy on a website must offer its source code to the visitors. The background stars come from the Yale Bright Star Catalogue, 5th edition (Hoffleit and Warren, 1991).

The planet textures in `public/assets` are AI-generated illustrations, not spacecraft imagery.

The theme is adapted from [Vintage Paper by tweakcn](https://tweakcn.com/). See [CONTRIBUTING.md](CONTRIBUTING.md) to help, and [CHANGES.md](CHANGES.md) for what changed before the public release.

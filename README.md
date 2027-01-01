# Panchaangam

An interactive 3D view of the astronomy behind the Vedic calendar, in English and Telugu.

A Panchaangam describes where the Sun and Moon are. This app shows the calendar and the sky side by side, so you can see why today is a particular Tithi, Nakshatra or month.

- **Calendar values** for any date from 1800 to 2399 and any city: Tithi, Varam, Nakshatra and Pada, Yoga, Karana, lunar month (Amanta and Purnimanta, with Adhika months), solar month, year (Samvatsara), Ayanam, Lagnam, sunrise, sunset, moonrise and moonset.
- **3D sky** with the Sun, Earth, Moon, five planets, Rahu and Ketu, the 12 Rasis and the 27 Nakshatras. Click anything for details.
- **Eclipses** visible from the chosen place, with local timings and the shadow drawn in 3D.
- **Two animations** that explain the sidereal and solar day, and the length of the lunar month.
- **A six-page tour**, short articles, light and dark modes, and links that open a given view.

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

## How the code is organised

```
src/
  App.jsx            loads the ephemeris, then the application
  Panchaangam.jsx    application state and layout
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
| `star` | `betelgeuse`, `regulus`, `theta-hydrae`; with `focus`, its Nakshatra or Rasi: `?focus=arudra&star=betelgeuse` |
| `constellation` | `orion`, `hydra`, `corvus`; used in the same way: `?focus=mrigashira&constellation=orion` |
| `view` | `chakra`, `solar`, `earth-moon` |
| `tab` | `at-a-glance`, `fun-facts` |
| `lang` | `te` |
| `tutorial` | `1` |

## Accuracy

Positions come from the Swiss Ephemeris with the Lahiri ayanamsa. In the 3D view, distances from the Sun, directions and angles are to scale; body sizes and the Moon's distance are enlarged. Read [docs/ACCURACY.md](docs/ACCURACY.md) before relying on the output, especially for choosing the date of a festival or ritual.

This is an independent project. It is not affiliated with or endorsed by any space agency or government.

## Licence and credits

The code is under [GPL-3.0-or-later](LICENSE), because it bundles `country-state-city`, which is GPL-3.0. It also bundles `swisseph-wasm` and the Swiss Ephemeris by Astrodienst AG, which are under AGPL-3.0: anyone who runs a changed copy on a website must offer its source code to the visitors. The background stars come from the Yale Bright Star Catalogue, 5th edition (Hoffleit and Warren, 1991).

The planet textures in `public/assets` are AI-generated illustrations, not spacecraft imagery.

The theme is adapted from [Vintage Paper by tweakcn](https://tweakcn.com/). See [CONTRIBUTING.md](CONTRIBUTING.md) to help, and [CHANGES.md](CHANGES.md) for what changed before the public release.

# Changes before the public release

## Calculation fixes

0. **Planets in the wrong place.** `swisseph-wasm` 0.0.2 reserves room for 4 numbers in `calc_ut`, but Swiss Ephemeris writes 6, and the extra 2 damaged its cached planet data. After the first few calculations, Mercury, Venus, Mars, Jupiter and Saturn were wrong, Saturn by up to 27° on January 1, 2027, in the table and in the 3D view. Jupiter's Rasi, which times Pushkaralu, was affected too. The Sun could be damaged the same way: it was off by up to 3.75° in a stress test, though the Sun and Tithi were right on all 300 dates tried through the app's own calculation. The Moon, Rahu and Ketu were right in both. The library fixed this in 0.0.4; the app now uses 1.1.0, and a test compares the Sun, Moon and planets with a separate calculation over 30 years.
1. **Wrong lunar month near a new moon.** For about 12 hours either side of every new moon, the month (and its Adhika status) could come from the wrong new moon. The search now starts from the actual Sun–Moon angle.
2. **No year name before 1927.** The Samvatsaram was blank for earlier dates, although the calendar offers dates from 1800.
3. **Eclipses on the wrong day.** An eclipse was shown for any time within a day of its maximum, using the UTC date. It now appears only on the observer's local day.
4. **Eclipse shadow drawn all day.** The 3D shadow now appears only while the eclipse is happening. "Go to the maximum" jumps to it.
5. **Lunar "obscuration" was wrong.** It repeated the magnitude as a percentage of area. It is now shown for solar eclipses only, and capped at 100%.
6. **Date picker in UTC+0 zones** could land on the previous day. It also marked today and the selected day in the browser's time zone, not the chosen city's.
7. **Live time fell behind** after the tab was hidden or the computer slept.
8. **Picking the same date twice** did not go back to it. The date picker's arrows also missed clicks and its menus closed by themselves while the clock ran.
9. **Events two or more days away** were marked "(+1)". The number of days is now counted.
10. **No sunrise in polar regions** now shows "—".
11. **Degree labels** could show 13°19′ instead of 13°20′.

## Interface fixes

12. A failed start-up left a spinner forever. There is now a message and a retry button. The panel also keeps working if WebGL fails. Planet images now load together instead of one by one, with a "Loading the sky" message, so the 3D view no longer stays black for several seconds on a first visit.
13. `?view=earth-moon` links opened near the Sun.
14. Selecting a distant body only turned the camera. It now travels there.
15. Labels were huge up close and unreadable from afar. They keep one size, and the Moon, Rahu and Ketu labels move aside so that they do not cover each other. The Moon's label always shows; Rahu and Ketu hide only in the widest view.
16. Many texts stayed in English in Telugu mode, including dates, status, errors and button labels for screen readers.
17. Dialogs now keep keyboard focus, close one at a time with Escape, and respect reduced-motion settings.
18. The feedback setting in `.env.example` had a different name from the one the code reads.
19. The linter could not start. Fixed, and it passes with no warnings.

## Factual corrections

20. Removed statements that suggested NASA or ISRO involvement or data.
21. Removed the article on Navagraha shrines, which described them as heliocentric.
22. The Jupiter–Saturn, Chinese calendar and "round Earth" articles no longer claim more than the evidence supports. The Chinese New Year rule now mentions its exceptions.
23. 27 and 28 Nakshatras: both counts are Vedic. The article said 27 replaced 28.
24. Saturn's rotation updated to the Cassini value (about 10 h 33 m 38 s).
25. Venus's backward spin: the cause is still debated.
26. Pushkaralu: Sagittarius is now Pushkaravahini (Tapti), with a note that lists vary.
27. Drift against the seasons: one day in about 71 years, not 72.
28. σ Sagittarii is in the Teapot's handle, not its lid.
29. Moon phase table: Shukla and Krishna Ashtami now sit at the quarter phases correctly.
30. Removed "combined planetary energy" from the Yoga description. Explained that Uttarayanam here is sidereal and that Varam changes at midnight.
31. "Janma Rasi" renamed "Moon Rasi": it is a birth sign only for someone born at that moment.

## Language corrections

32. **Telugu:** చిత్ర (was చిత్త), మన్మథ, హేవిళంబి, మీన. కోణీయ దూరం for elongation (was "length"). ఉపచ్ఛాయ for penumbral. గ్రహణ పరిమాణం for magnitude (was "intensity"). చాంద్రమాసం for synodic month. రాశి for a single sign (was "zodiac"). సౌర కుటుంబం for solar system. Moon phases have Telugu names.
33. **English:** consistent Dhanishta, Sarvajittu, Shobhana, Naga, Amanta, Purnimanta, Samvatsaram, Rasi, Ayanamsa and Makara Sankranti. Old `focus=dhanista` links still work.

## Design

34. New light theme based on tweakcn's Vintage Paper, a matching dark theme, and a black sky in both. The choice is remembered.
35. Removed neon glows, pulsing tags, wide capitals and phrases such as "Astronomical Sandbox" and "Cosmic Engine Stats". Small text is larger and darker. All dropdowns share one style, with even space around the arrow. Numbered lists read down each column, so the Tithi list has Shukla on the left and Krishna on the right.
36. The beams and rings now match the colors named in the legend. The Moon and Mercury are lighter, to stand out from the black sky. Selecting or pointing at a Nakshatra shows its four Padas, and a Rasi shows the nine Padas in it. A "?" explains the degrees and arcminutes in the graha table. The Rahu and Ketu cards and a new article explain how the two nodes are used to calculate solar and lunar eclipses, quoting Surya Siddhanta 4.6 and 4.9, and how close the Moon must be to a node for an eclipse, by modern measurement and by the Surya Siddhanta's own values.
37. New six-page tour covering the 3D controls, how to read the scene, time and place, the five parts, eclipses and animations. It waits when you point at it and stops advancing once you navigate.

    The constellations are now the real stars, at their true positions and brightness, in place of small invented drawings. Selecting a Nakshatra or Rasi shows it with its stars and an outline of its symbol, such as a lion for Simha. Stars and constellation lines can be clicked: a star selects its Nakshatra, and a second click its Rasi. Every star in the app is now real: about 5,000, practically all that the eye can see, from the Yale Bright Star Catalogue (the decorative dots in the tour and animations are gone). A selected Rasi lights its whole constellation, Shatabhisha and Revati show their 100 and 32 stars, and every Nakshatra's outline passes through its stars. More real stars are joined up in ten Rasis, and the inside of a selected shape is tinted. The tour shows this with the real stars of Magha and Leo. The name of a selected Rasi or Nakshatra is bold on its ring. A new article explains why a Nakshatra's stars can lie outside its Rasi. Every card explains the origin of the name. The weekday links to its graha, and Moonrise and Moonset have up and down arrows like Sunrise and Sunset.

## Code

38. Split the 5,156-line `Panchaangam.jsx` into `lib`, `data`, `hooks` and `components`. Removed the unused 5,651-line `backup.jsx`, other dead code and unused packages.
39. Added tests for the calendar, time zones, links and both languages.
40. Added a README, contribution guide, accuracy notes and license.

## Phones and tour

41. On an upright phone the details card is a sheet under the 3D view instead of covering it. Phones held sideways show the panel and the sky side by side. Links, help buttons and stars are easier to tap, and fields no longer make iOS zoom in.
42. Every page of the quick tour has an animated drawing. Readers who ask their device for less motion see a still one.

## Packages

43. `swisseph-wasm` 0.0.2 to 1.1.0. Its eclipse, rise and set, and ascendant functions now work, so our replacements for them are gone. Its ephemeris data is 2 MB instead of 12 MB. Values from 1800 to 2399 stay within 3 arcseconds of the old version; events move by about 4 seconds around 2027, because of a newer correction for Earth's rotation.
44. Vite 8, which clears the two known security warnings, ESLint 10, Lucide 1 and smaller updates. React 18, three.js and Tailwind 3 stay on their current versions, because moving them means changing the 3D view and every style together.

## Stars and grahas

45. Pointing at a star in a figure shows its name and what it belongs to. Before, stars outside the 27 Nakshatras, such as Alphard, could be clicked with no visible result.
46. Ashlesha's serpent follows the real stars of Hydra. Its five own stars, in the head, are marked apart from the rest. The Hydra figure now runs to the tail.
47. Selecting a graha draws a straight line from Earth through it to its place on the Rasi ring, with the exact position, and lights up that Rasi. The Sun and Moon keep their beams.
48. Pada tags move aside for the names on the ring.
49. Distances from the Sun are now to scale, with the real oval orbits, and the rings and stars are centered on Earth. Before, distances were compressed and the rings were centered on the Sun, so a planet could appear in front of the wrong Rasi.
50. Dropdowns no longer show a second arrow in browsers that draw their own.
51. Mercury no longer has black patches at its poles. Its picture had strips of empty space above and below the map.
52. Mercury has a new surface picture, made by `scripts/make-mercury-texture.py`. It has no seam and no stretched poles. The craters are invented, not a map of the real ones.
53. The cards of the Sun, Moon, Earth and planets show the distance at that moment in AU, kilometers and yojanas, with the Surya Siddhanta verses that give the size of each orbit.
54. Fun Facts has the Navagraha Stotram, with the meaning of each verse and a link from each graha to the 3D view.
55. The Pushkaralu list no longer highlights Jupiter's current Rasi, which could be read as the festival being on now. The note about highlighting moved to the lunar months list, the only one that still follows the selected time.
56. The Pushkaralu article says that the main celebration lasts about 12 days from Jupiter's entry into the Rasi.
57. The Shashtipurthi article has the 60 year names in a list that opens, numbered down four columns, and the lunar months are numbered down the columns from Chaitra.
58. English text gives the Sanskrit words for month and year in brackets, as Maasa and Samvatsara, instead of Maasams and Samvatsarams.
59. The cards show distances in AU, kilometers and yojanas only. The Surya Siddhanta's Earth-centered orbits and the eclipse limits we had worked out from its numbers are gone; its eclipse steps and verses 4.6 and 4.9 stay in Fun Facts.
60. The card of a Nakshatra explains when its stars are not in the constellation of its Rasi: Mula (stars in Scorpius, counted in Sagittarius), the nine with stars outside the zodiac, and the six cut by a Rasi boundary.
61. Page 2 of the tutorial stays for exactly one run of its drawing (12 seconds), and the button that opens the panel has a right arrow on every screen size.
62. The four example eclipses say where each one is seen, and English names them as solar (Surya Grahana) and lunar (Chandra Grahana).
63. The tutorial works like a story: click the right side to go on and the left side to go back. Skip, Back and Next are gone. Resting the mouse on it no longer pauses the timer; pressing and holding does, as does the pause button, which now resumes where it stopped.
64. The button that opens the panel has an eye in place of the arrow.
65. Each verse of the Navagraha Stotram has a small picture of its graha, as the 3D view shows it.
66. The Navagraha article explains Rahu Kalam and Yamagandam.
67. The Bhugol article has a picture of Earth, showing India, that opens Earth in the 3D view.
68. Each month in the lunar months list opens its Nakshatra in the 3D view; months named after a pair have a link for each.
69. In the table of Nakshatras whose stars lie outside their Rasi, every name is a link, including the stars and constellations. A chosen star or constellation is named in the 3D view and is part of the address, with its Nakshatra or Rasi: `?focus=arudra&star=betelgeuse`.
70. Every mention of a graha, Earth, Rasi, Nakshatra, star or drawn constellation in articles, cards, tables, help, the legend and the animation windows is a link to it in the 3D view (the first mention in each paragraph). `src/lib/skyNames.js` finds the names.
71. All tables share one style: small gray column names, no bold first column, more space between rows.
72. The Pushkaralu article explains why Jupiter seems to move backward, and which of its two entries into a Rasi has set recent festivals.
73. An animation shows why Jupiter seems to move backward and how it enters Leo twice before the Godavari Pushkaralu of 2027. It opens from the Pushkaralu article and Jupiter's card.
74. The button that hides the panel is an X, like the other close buttons.
75. In English, a term with an English name shows it first, with the Sanskrit name in parentheses: Jupiter (Guru), Leo (Siṃha), Day (Vāra).
76. Sanskrit is spelled in IAST throughout: Pañcāṅga, Nakṣatra, Rāśi. Noto Serif supplies the letters that Lora lacks. Telugu-style forms were replaced by the Sanskrit ones, such as Pūrṇimā for Pournami. Links with the old spellings still work.
77. A Glossary tab explains 40 key terms. The first mention of a term in a text, with a dotted underline, opens its entry, and a button leads back to the same place.
78. The README shows the quick tour as an animation. `node scripts/record-tour.mjs` records it again.
79. English text uses American spelling and dates: color, center, September 7, 2025.
80. Graha, Rāśi, Nakṣatra and Pāda link to the glossary like the other key terms. Labels, table headings, notes and sources have links too; titles, buttons and the tour do not. A link covers both names: Jupiter (Guru).
81. Glossary meanings are hidden until their term is chosen. A term opened from a link is already open.
82. In the animation of Jupiter's backward motion, the Rāśis no longer move with Earth. Fixed parallel lines show the direction of the start of Leo, which is the same from everywhere on Earth's orbit.
83. Search (the magnifying glass, `/` or Ctrl/Cmd+K) opens grahas, Rāśis, Nakṣatras, stars, constellations, glossary terms, articles, views and animations. It finds both languages and the usual spellings of Sanskrit.
84. The date pop-up also sets the time: hour, minute and AM/PM (24-hour typing works too), or sunrise, in the time zone of the chosen place. Picking a date keeps the time instead of going to midnight. Times that a clock change skips or repeats are explained.
85. A button copies a link to the time, place and view on the screen. The address bar never shows them unless such a link was opened. One's own position is rounded to about a kilometer.
86. The language is always in the address, English too, so a link opens in the language it was copied in.
87. The end of the Nakṣatra is directly below its name, and the Pāda has an end time of its own below it. Before, the one time under the Pāda could be read as the Pāda's.
88. Times of events are rounded to the nearest minute, like those of the US Naval Observatory, and no longer cut off.
89. A solar eclipse that is under way at sunrise or sunset lists the sunrise or sunset, not the contact below the horizon.
90. The help for a graha's degrees no longer says that the rings are centered on the Sun; they are centered on Earth.
91. The Telugu words for Pañcāṅga, Ayana, sidereal and backward motion link to the glossary, as the English ones do.

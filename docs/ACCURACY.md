# Accuracy and conventions

## Method

| Value | How it is found |
| --- | --- |
| Positions | Swiss Ephemeris, geocentric and apparent, sidereal zodiac |
| Ayanamsa | Lahiri (Chitrapaksha), about 24.2° in 2026 |
| Tithi | Moon − Sun longitude, in steps of 12° |
| Karana | The same angle, in steps of 6° |
| Nakshatra, Pada | Moon's longitude, in steps of 13°20′ and 3°20′ |
| Yoga | Sun + Moon longitude, in steps of 13°20′ |
| Lunar month | Named by the Rasi the Sun enters between two new moons. If it enters none, the month is Adhika |
| Samvatsaram | 60-year cycle with Prabhava in 1987–88, changing at the new moon that begins Chaitra |
| Rahu, Ketu | Mean lunar nodes |
| Eclipses | Local circumstances for the chosen place |

Ending times are solved from the ephemeris.

## Where this differs from a printed Panchaangam

- **The day changes at local midnight here.** Traditionally it runs from sunrise to sunrise, and a day is named after the Tithi at sunrise. Before sunrise, the weekday (Varam) shown here is therefore one ahead of the traditional one.
- **Values are for the instant shown**, not for sunrise.
- **Festival dates are not calculated.** They follow further rules (sunrise, midday, pradosha and others) that vary by region and tradition.
- **Other ayanamsas** or older computation methods (Surya Siddhanta, Vakya) can shift ending times by minutes to hours.
- **Skipped (Kshaya) months** are rare and are not marked.
- **Altitude** is taken as sea level for searched cities, and the real horizon is not modelled.

## The 3D view

- Sizes are exaggerated and distances follow a square-root scale. Directions are computed.
- The rings are centred on the Sun, while Rasis and Nakshatras are defined as seen from Earth. The highlighted segments use the calculated longitude and always agree with the panel.
- The stars behind the rings are real: positions and brightness come from the star catalogue that ships with the Swiss Ephemeris (five faint ones from published Hipparcos and Gaia values). They are placed by sidereal longitude and ecliptic latitude, as seen from the Sun's place in the model. The Pleiades are drawn 5 times larger so that their stars can be told apart. The small background stars come from the same catalogue: 840 naked-eye stars, down to magnitude 6. The catalogue is nearly complete for the brighter ones but lists only some of the faintest. Lines between stars are a drawing aid; they follow the usual figures, with a few added to fainter stars of the same constellation.
- The stars of each Nakshatra follow E. Burgess's identification (1860). Texts differ on some of them, and Shatabhisha and Revati show only their principal star.
- The outlines shown for a selected Rasi or Nakshatra (a lion for Simha, a hand for Hasta) are our own drawings of the traditional symbols, fitted to the real stars. Nakshatra symbols differ between texts; the app shows one per Nakshatra.
- The 27 Nakshatras are equal divisions of 13°20′, but their stars are not evenly spaced. Some therefore stand outside their own division: Arcturus, the star of Swati, is about 6° before it.
- The explanations of names follow standard dictionaries. Where the origin is uncertain or only traditional, the card says so.

## Content that varies by tradition

- **Pushkaralu rivers.** Lists differ, notably for Scorpio and Sagittarius.
- **Deva and Asura groups of the grahas.** Sources differ, notably on Ketu. The app shows one grouping and says so.
- **The 60-year cycle and Jupiter–Saturn conjunctions.** The periods are close (about 59.6 years), but the app does not claim that one was derived from the other.

## Eclipse distance limits

The limits in the Rahu and Ketu article (15° and 18° for solar, 9° and 12° for lunar) are checked against every New and Full Moon from 2001 to 2100, using the mean nodes. The same article gives average limits worked out from the Surya Siddhanta's own numbers: 12° and 17½°. They differ slightly because that text takes the Moon's greatest latitude as 4½° (verse 1.68), and the modern value is about 5.1°.

## What the tests check

`npm test` compares the app with independently known dates: Ugadi 2025, the Adhika months of 2023 and 2026, Makara Sankranti 2025, the total lunar eclipse of 7 September 2025 from Hyderabad and the total solar eclipse of 8 April 2024 from Dallas, among others.

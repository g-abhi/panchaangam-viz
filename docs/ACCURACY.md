# Accuracy and conventions

## Method

| Value | How it is found |
| --- | --- |
| Positions | Swiss Ephemeris, geocentric and apparent, sidereal zodiac |
| Ayanāṃśa | Lahiri (Citrāpakṣa), about 24.2° in 2026 |
| Tithi | Moon − Sun longitude, in steps of 12° |
| Karaṇa | The same angle, in steps of 6° |
| Nakṣatra, Pāda | Moon's longitude, in steps of 13°20′ and 3°20′ |
| Yoga | Sun + Moon longitude, in steps of 13°20′ |
| Lunar month | Named by the Rāśi the Sun enters between two new moons. If it enters none, the month is Adhika |
| Year (Saṃvatsara) | 60-year cycle with Prabhava in 1987–88, changing at the new moon that begins Caitra |
| Rāhu, Ketu | Mean lunar nodes |
| Eclipses | Local circumstances for the chosen place; what happens below the horizon is left out |

Ending times are solved from the ephemeris. Times of events (endings, rise and set, eclipses) are rounded to the nearest minute; the clock itself is not.

Rise and set are for the upper edge of the disc, with average refraction. Moonrise here can be a few minutes earlier, and moonset later, than in a Pañcāṅga that uses the center of the disc.

## How it compares with other sources

Checked in January 2027:

| Compared with | What | Result |
| --- | --- | --- |
| NASA JPL Horizons | Longitudes of the Sun, Moon and five planets, before the ayanāṃśa is taken off, on 16 dates from 1800 to 2399 (Saturn: 6 dates, to 2200) | Within 0.5″ from 1800 to 2027, and within about 3″ in 2050 |
| US Naval Observatory | Sunrise, sunset, moonrise and moonset in Hyderabad, New York, Sydney and London on two days | Within a minute |
| US Naval Observatory | The 25 New and Full Moons of 2027 | Within a minute |
| timeanddate.com | Eclipses visible from Hyderabad, 2027 to 2036 | The same 19; the two compared in detail agree within a minute |
| Drik Panchang | Tithi, Nakṣatra, Pāda, Yoga, Karaṇa and Lagna in Hyderabad on two days | Within about two minutes |

**The far future is less certain.** Earth's rotation slows irregularly, so nobody can say exactly how clocks will run against the sky centuries from now. The app and NASA's figures already differ by about 7 minutes of time in 2399, which moves the Moon by 0.06°.

## Where this differs from a printed Pañcāṅga

- **The day changes at local midnight here.** Traditionally it runs from sunrise to sunrise, and a day is named after the Tithi at sunrise. Before sunrise, the weekday (Vāra) shown here is therefore one ahead of the traditional one.
- **Values are for the instant shown**, not for sunrise.
- **Festival dates are not calculated.** They follow further rules (sunrise, midday, pradoṣa and others) that vary by region and tradition.
- **Other ayanamsas** or older computation methods (Sūrya Siddhānta, Vākya) can shift ending times by minutes to hours.
- **Skipped (Kṣaya) months** are rare and are not marked.
- **Altitude** is taken as sea level for searched cities, and the real horizon is not modeled.

## The 3D view

- Distances from the Sun are true to each other, and orbits have their real, slightly oval shape. The Sun is not at their center: Saturn's distance from it varies between about 9.0 and 10.1 times Earth's, and Mercury's by half. They are drawn flat, in the plane of Earth's orbit. The globes and the Moon's distance are greatly enlarged, or they would be too small to see.
- The rings and stars are centered on Earth, because Rāśis and Nakṣatras are directions seen from Earth. They move with Earth around the Sun. A straight line from Earth through a graha therefore reaches the ring at its calculated longitude, the one in the panel. Selecting a planet, Rāhu or Ketu draws that line.
- The stars behind the rings are real: positions and brightness come from the star catalog that ships with the Swiss Ephemeris (five faint ones from published Hipparcos and Gaia values). They are placed by sidereal longitude and ecliptic latitude. The Pleiades are drawn 5 times larger so that their stars can be told apart. The other stars come from the Yale Bright Star Catalogue: every star down to magnitude 6, about the limit of the eye under a dark sky, except within 2° of the enlarged Pleiades. A selected Rāśi lights the stars that carry a letter or number of its constellation. Lines between stars are a drawing aid; they follow the usual figures, with a few added to fainter stars of the same constellation.
- The stars of each Nakṣatra follow E. Burgess's identification (1860). Texts differ on some of them. Śatabhiṣā (100 stars) and Revatī (32) are not listed star by star in the texts, so the choice is ours: the nearest stars around λ Aquarii that are fainter than it, and the nearest ones north of ζ Piscium, which the Sūrya Siddhānta calls the southernmost of its group.
- The outlines shown for a selected Rāśi or Nakṣatra (a lion for Siṃha, a hand for Hasta) are our own drawings of the traditional symbols. Each Nakṣatra's outline is placed and bent to pass through its real stars (Śatabhiṣā's circle goes around them), but most have only one to five stars, so the rest of the outline follows no stars. Āśleṣā is the exception: only the five stars in the serpent's head are the Nakṣatra, and its body follows other real stars of Hydra, from ζ to λ Hydrae. Nakṣatra symbols differ between texts; the app shows one per Nakṣatra.
- The 27 Nakṣatras are equal divisions of 13°20′, but their stars are not evenly spaced. Some therefore stand outside their own division: Arcturus, the star of Svātī, is about 6° before it.
- The explanations of names follow standard dictionaries. Where the origin is uncertain or only traditional, the card says so.

## Spelling of Sanskrit

Sanskrit is written in IAST, the scholarly standard, which Vignanam also uses. Where a term has an English name, that comes first and the Sanskrit name follows in parentheses. Exceptions:

- Telugu names (Ugadi, Pushkaralu) and the names of rivers keep their usual spelling.
- Links use plain letters (`?focus=ashlesha`), as do comments and names in the code.

`tests/content.test.js` checks that the common terms are not spelled without their marks.

## Content that varies by tradition

- **Yojanas.** The cards turn modern distances into yojanas with the Sūrya Siddhānta's figure for Earth's diameter, 1,600 yojanas (1.59), and the real 12,742 km. That makes a yojana about 7.96 km. Other texts imply other lengths.

- **Navagraha Stotra.** The text follows Vignanam. Other copies differ in a few words: `kṣīrodārṇavasambhavam` for the Moon, `maṅgalaṃ` for Mars, `sattvaguṇopetaṃ` for Mercury and `mahāvīryaṃ` for Rāhu. In Ketu's verse, `tārakāgrahamastakam` has been explained in more than one way. The closing verses on benefits are translated as part of the hymn, not as claims by the app.
- **Rāhu Kāla and Yamagaṇḍa.** That these make up for Rāhu and Ketu having no weekday is a popular tradition; we found no early text for it. Yamagaṇḍa is given to Ketu, Yama or Jupiter, depending on the source. The weekly sums in the article assume an average day of 12 hours from sunrise to sunset. They balance only when Rāhu and Ketu are counted as a pair: 8 × 21 = 168 hours.
- **Pushkaralu rivers.** Lists differ, notably for Scorpio and Sagittarius.
- **Pushkaralu dates.** When Jupiter enters a Rāśi twice because of its retrograde motion, the article says recent festivals used the later entry. This rests on the dates of the Tungabhadra (November 20, 2020) and Godavari (announced for June 26, 2027) festivals, not on a rule found in a text. Some lists give the first entry for other years.
- **Deva and Asura groups of the grahas.** Sources differ, notably on Ketu. The app shows one grouping and says so.
- **The 60-year cycle and Jupiter–Saturn conjunctions.** The periods are close (about 59.6 years), but the app does not claim that one was derived from the other.

## Eclipse distance limits

The limits in the Rāhu and Ketu article (15° and 18° for solar, 9° and 12° for lunar) are checked against every New and Full Moon from 2001 to 2100, using the mean nodes.

## What the tests check

`npm test` compares the app with independently known dates: Ugadi 2025, the Adhika months of 2023 and 2026, Makara Saṅkrānti 2025, the total lunar eclipse of September 7, 2025, from Hyderabad the total solar eclipse of April 8, 2024, from Dallas, and US Naval Observatory rise and set times, among others.

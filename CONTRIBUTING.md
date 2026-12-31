# Contributing

Bug reports, corrections to the Telugu or English text, and code are all welcome.

**Reporting a wrong calendar value.** Please include the date, time, city, the value shown, the value you expected, and the printed or online Panchaangam you compared with. Check [docs/ACCURACY.md](docs/ACCURACY.md) first: some differences come from convention.

**Correcting content.** Give a source for factual changes. Keep traditional belief and measured fact clearly apart. English and Telugu text live next to each other in `src/data/`, and both must be updated together; the tests check that neither has gaps.

**Changing code.**

1. Run `npm install`, then `npm run dev`.
2. Keep calculations in `src/lib/`, free of React, and add a test with a date you can verify independently.
3. Use the theme colours in `src/index.css` instead of fixed colours. Add the `scene` class to anything drawn over the 3D view.
4. Check your change in both languages, both themes and at phone width.
5. Run `npm run lint`, `npm test` and `npm run build` before opening a pull request.

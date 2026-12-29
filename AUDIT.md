# Audit, December 2026

Weather Wise: Was once made to pass a coding challenge, now given a makeover and two strong feet to stand on, security upgrades to fit my security-first development architecture and strategy. Thanks for taking your time to go through it and even contribute to it and [weather-wise-api](https://github.com/Morg3an/weather-wise-api/blob/main).

This file covers the website. The server side has its own
[audit](https://github.com/Morg3an/weather-wise-api/blob/main/AUDIT.md).

Each entry says what was wrong, what it caused, how it was fixed and how that was
checked. This repo has no automated tests. "Browser check" means a scripted
browser used the built site with sample API replies. Those scripts are not in the
repo.

## Before and after

| | May 2025 | December 2026 |
|---|---|---|
| Direct packages (used by the site + development only) | 42 + 7 | 9 + 9 |
| Installed packages | 738 | 390 |
| Files in `src/components/ui` | 33 | 5 |
| TypeScript files in `src` | 50 | 18 |
| Lines in those files | 4,543 | 997 |
| Packages flagged by `npm audit` | 74 | 2 |
| Of those, critical / high / moderate / low | 7 / 31 / 32 / 4 | 0 / 1 / 1 / 0 |
| JavaScript on first load | 122 kB | 116 kB |

Both versions were measured on 29 December 2026 with Node 22, from a clean
`npm ci`. The first column is commit `1b9e0ac`.

| Before | After |
|---|---|
| ![The page before the audit](docs/screenshots/before-1280.png) | ![The page after the audit](docs/screenshots/after-1280.png) |

Both screenshots use sample weather. The 1° temperatures on the left came from the
API (finding 4 in its audit).

## Findings

| # | Severity | Finding |
|---|---|---|
| 1 | High | 74 packages with known security problems |
| 2 | High | The forecast arrows did not show the high and low |
| 3 | High | The page never said which city it was showing |
| 4 | High | The page could not read the corrected forecast |
| 5 | Medium | A late location could replace a newer search |
| 6 | Medium | Dates used the visitor's timezone |
| 7 | Medium | Missing readings were shown as real ones |
| 8 | Medium | Errors showed status codes |
| 9 | Medium | Forecast cards overlapped |
| 10 | Medium | An unfinished AI feature was public |
| 11 | Medium | Parts of the page did not work with a screen reader or keyboard |
| 12 | Medium | The build ignored type and lint errors |
| 13 | Medium | The README did not match the project |
| 14 | Low | Exact locations were sent to the API |
| 15 | Low | The location button could wait forever |
| 16 | Low | The footer year was fixed when the site was built |
| 17 | Low | Unused code, packages and files |
| 18 | Low | A slash at the end of the API address broke every search |
| 19 | Low | Loading had no time limit |
| 20 | Low | Each new place used twice the weather requests it needed |

## High

### 1. 74 packages with known security problems

- **Wrong:** `npm audit` flagged 74 packages, 7 of them critical. Of the 74, 55
  were packages the site itself depended on, including Next.js 15.2.3.
- **Impact:** a live site would have run code with published security holes.
- **Fix:** removed the packages nobody used and moved Next.js to 15.5.31.
  (`82d0a88`, `5a64cb5`)
- **Checked by:** `npm audit` after a clean install. Two remain, listed under
  known limits.

### 2. The forecast arrows did not show the high and low

- **Wrong:** the up arrow showed the day's temperature and the down arrow showed
  what it feels like. Each day also had a time, such as "Tue, 15:00".
- **Impact:** visitors read two unrelated numbers as the high and the low.
- **Fix:** the arrows show the day's maximum and minimum, and each card shows only
  the weekday. (`c18f0ad`)
- **Checked by:** browser check with different values for all four temperatures.

### 3. The page never said which city it was showing

- **Wrong:** the title of the weather card was empty.
- **Impact:** nobody could tell if a search or a location had found the right
  place.
- **Fix:** the card shows the city's name, or "Current location" when the API has
  no name for it. (`c18f0ad`)
- **Checked by:** browser check with and without a city name.

### 4. The page could not read the corrected forecast

- **Wrong:** the page expected each forecast day inside two extra layers. The
  API's audit removed those layers. The page also printed every reply to the
  browser's console.
- **Impact:** with the corrected API, the page dropped all five days and showed no
  error.
- **Fix:** the page reads the new format, and the types describe it.
  (`a1ad455`, `c18f0ad`)
- **Checked by:** the page in a browser against the new API with sample weather.

## Medium

### 5. A late location could replace a newer search

- **Wrong:** a visitor could ask for their location and then search for a city
  while the browser was still looking. The location then replaced the search.
  Search was also locked while anything was loading.
- **Impact:** the page showed a different place from the last one asked for.
- **Fix:** a new search cancels the one before it, and a late location is ignored.
  Search stays available. (`c18f0ad`)
- **Checked by:** browser check with a slow reply followed by a fast one, and with
  a location found or refused after a search.

### 6. Dates used the visitor's timezone

- **Wrong:** dates were worked out from the visitor's clock.
- **Impact:** a city on the other side of the world could show the wrong day.
- **Fix:** dates use the city's own offset from UTC. If it is missing, they use
  UTC. (`c18f0ad`)
- **Checked by:** browser check with three offsets and different visitor
  timezones.

### 7. Missing readings were shown as real ones

- **Wrong:** a missing temperature became 0 °C, and a forecast day with one missing
  value disappeared.
- **Impact:** a gap in the data looked like real, freezing weather.
- **Fix:** a missing number is shown as "–", and the day stays. Wind is hidden only
  when it is missing, so 0 km/h is shown. (`c18f0ad`)
- **Checked by:** browser check with every value missing, and with no wind.

### 8. Errors showed status codes

- **Wrong:** a misspelled city gave "Request failed (404/404)".
- **Impact:** visitors could not tell a typing mistake from a broken service.
- **Fix:** each kind of failure has a plain message that says what to do.
  (`c18f0ad`)
- **Checked by:** browser check with 404, 422, 429, 500, 502, 503 and no
  connection, each followed by a search that works.

### 9. Forecast cards overlapped

- **Wrong:** each card had a fixed width that was wider than its column.
- **Impact:** at 1280px wide the cards covered each other and stuck out of the box.
- **Fix:** each card fills its column. (`c18f0ad`)
- **Checked by:** browser check for overlap and sideways scrolling at 375, 640,
  768, 1024 and 1280px.

### 10. An unfinished AI feature was public

- **Wrong:** the page had a "Suggest Activities" button for a feature that was
  never finished. The server function behind it could be called by anyone and had
  no limit.
- **Impact:** the page promised something it did not do. With a key set, strangers
  could have used up its quota. This comes from reading the code.
- **Fix:** removed the feature and its packages. One line in the README roadmap
  records it. (`82d0a88`)
- **Checked by:** a search of the code, a clean install and a build.

### 11. Parts of the page did not work with a screen reader or keyboard

- **Wrong:** loading and results were not announced. Card titles were not headings.
  The button that closes a message had no name. Buttons lost keyboard focus while
  the page loaded.
- **Impact:** people using a screen reader or only a keyboard could lose their
  place or miss that the weather had changed.
- **Fix:** all four are corrected, and the forecast arrows say "High" and "Low".
  (`2fc279a`, `c18f0ad`)
- **Checked by:** browser check of roles, names and focus. Not tried with a real
  screen reader.

### 12. The build ignored type and lint errors

- **Wrong:** the build was set to skip both checks, and linting was not set up.
- **Impact:** broken code could have gone live without a warning.
- **Fix:** linting is set up, and the build stops on either kind of error.
  (`5a64cb5`)
- **Checked by:** `npm run typecheck`, `npm run lint` and `npm run build`, which all
  pass.

### 13. The README did not match the project

- **Wrong:** it sent people to port 3000, but the site runs on 9002. It recommended
  pnpm, but the repo has only an npm lockfile. It named a design library the
  project does not use, and a dark mode that nobody could turn on. `npm start` also
  used port 3000, which the API refuses.
- **Impact:** anyone who followed it opened a page that was not there.
- **Fix:** rewrote the README, moved `npm start` to port 9002, and added a button
  for light and dark mode. (`5a64cb5`, `a33f363`)
- **Checked by:** following the README on a fresh copy.

## Low

### 14. Exact locations were sent to the API

- **Wrong:** the page sent a visitor's coordinates as the browser gave them.
- **Impact:** a precise location could end up in a server's access log.
- **Fix:** coordinates are rounded to two decimals, about 1 km, before they are
  sent. (`c18f0ad`)
- **Checked by:** browser check of the address that was requested.

### 15. The location button could wait forever

- **Wrong:** there was no time limit on finding a location.
- **Impact:** if the browser never answered, the button stayed switched off.
- **Fix:** it stops after 10 seconds and suggests a search. (`c18f0ad`)
- **Checked by:** browser check with a location that times out.

### 16. The footer year was fixed when the site was built

- **Wrong:** the year was written into the page during the build, and the browser
  then worked it out again.
- **Impact:** after New Year the two would differ, which causes an error in the
  browser until the site is rebuilt.
- **Fix:** removed the year. (`c18f0ad`)
- **Checked by:** browser check with the clock set to 2027.

### 17. Unused code, packages and files

- **Wrong:** nothing used 28 of the 33 UI files, two hooks, most of the packages or
  one of the two fonts. Editor settings were also in the repo.
- **Impact:** more to read and keep updated, and a font download for every new
  visitor that was never shown.
- **Fix:** removed them. (`a6770ee`, `5a64cb5`, `87b4962`, `efab2f3`)
- **Checked by:** a text search, a type check, lint and a clean build.

### 18. A slash at the end of the API address broke every search

- **Wrong:** the page added its path straight after `NEXT_PUBLIC_API_URL`. An
  address ending in `/` gave `//api/weather`, which the API answers with 404.
- **Impact:** one extra character in a setting broke every search, and the message
  gave no hint why.
- **Fix:** slashes at the end are removed, and an empty setting counts as missing.
- **Checked by:** a build with a slash at the end of the address, used in a browser
  with the API and sample weather.

### 19. Loading had no time limit

- **Wrong:** the page waited for the API for as long as the browser allowed.
- **Impact:** if the API stopped answering, visitors saw only a spinner.
- **Fix:** after 90 seconds the page says the service is unavailable. The limit was
  20 seconds at first, but the API's free host can take about a minute to wake.
  After 5 seconds the page explains the wait.
- **Checked by:** browser check with no reply, a 60-second reply, and a newer search
  made while the first was waiting.

### 20. Each new place used twice the weather requests it needed

- **Wrong:** the page asked the API for the current weather and the forecast at the
  same moment. The API shares one OpenWeather reply between them, but only once
  the first request has saved it.
- **Impact:** each place that was not already saved used two of the 1,000 free
  OpenWeather requests a day instead of one.
- **Fix:** the page asks for the forecast after the current weather has arrived.
- **Checked by:** counting the OpenWeather requests for one search, before and after.

## Known limits

- **`npm audit` still flags two packages.** Both come from the copy of PostCSS
  inside Next.js, which runs only when the site is built. The suggested fix is a
  move to Next.js 16.
- **There are no automated tests or GitHub Actions here.** The weather logic is
  tested in the API.
- **Some light mode text has low contrast.** The page title is 2.1 to 1 (the
  guideline for large text is 3 to 1). Error text is 3.1 to 1 and some grey-blue
  text is just under 4.5 to 1 (the guideline is 4.5 to 1).
- **At 320px wide, the page title causes a little sideways scrolling.** It fits
  from 375px.
- **Not tried with a real screen reader.**

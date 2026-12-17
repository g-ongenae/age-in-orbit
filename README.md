# Age in Orbit

Enter your birthday and optionally a local birth time to explore elapsed time, planetary years and mathematical patterns in calendar years. The example birthday is January 1, 2000. The site stores your choice in local storage on the current origin and makes no analytics requests.

## Run

Serve the static contents of `docs/` with any HTTP server. With npm and Python 3, run `npm run serve` and open http://127.0.0.1:4325/. No installation or build is needed for the website. For GitHub Pages use branch **main**, directory **/docs**.

## Development

With Node 24, run `npm ci` and `npm test`. For the browser checks, install Firefox with `PLAYWRIGHT_SKIP_BROWSER_GC=1 npx playwright install firefox`, start the site, then run `npm run browser`. Set CHROMIUM to override /usr/bin/chromium or URL to test another server.

Run `npm run lint` and `npm run format:check` to match GitHub Actions. Use `npm run format` to apply formatting.

- Calendar months clamp to the final day of a shorter month. Leap years and Math years include partial years. Math years shows only categories that match at least two distinct years, sorted by frequency. For prime classifications see [List of prime numbers](https://en.wikipedia.org/wiki/List_of_prime_numbers) and [2027 is prime year](https://community.wolfram.com/t/2027-is-prime-year/28811).
- Seasons count equinoxes and solstices strictly after birth through the current instant. Run `npm run seasons` to regenerate the 1800–2200 UTC table with [Astronomy Engine](https://github.com/cosinekitty/astronomy).
- Orbital ages are estimates using average sidereal periods, including [27.3217 days per lunar orbit](https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html). Earth years on the solar system tab are fractional orbits. The headline counts completed birthdays.

## License

Age in Orbit is released under the [MIT License](LICENSE). The self-hosted [DM Sans](docs/dm-sans-LICENSE.txt) and [Fraunces](docs/fraunces-LICENSE.txt) fonts retain their SIL Open Font Licenses.

# WeatherWise

A small website that shows the current weather and a five-day forecast for a city
or for your location. It is built with Next.js, TypeScript and Tailwind CSS, and
gets its data from [weather-wise-api](https://github.com/Morg3an/weather-wise-api).

See it live at <https://weather-wise-ecru-ten.vercel.app>. The API runs on a free
host that sleeps when quiet, so the first load can take about a minute.

![WeatherWise showing the weather for London, with sample data](docs/screenshots/after-1280.png)

- Search by city name, or use your browser's location. It opens on London.
- Dates and weekdays follow the city's timezone, not yours.
- A button switches between light and dark mode, and the choice is remembered.
- Locations are rounded to two decimals (about 1 km) before they are sent.

## Setup

You need [Node.js](https://nodejs.org) 20.9 or newer, npm, and
[weather-wise-api](https://github.com/Morg3an/weather-wise-api) running on port
8000. Its README explains how to start it and which weather key it needs.

```bash
git clone https://github.com/Morg3an/weather-wise.git
cd weather-wise
npm install
```

Create a file called `.env.local` with the address of the API:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the site and open <http://localhost:9002>:

```bash
npm run dev
```

Use port 9002. By default, the API refuses browsers on any other address.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site for development |
| `npm run typecheck` | Checks the types |
| `npm run lint` | Checks the code for common mistakes |
| `npm run build` | Builds the site, and stops on type or lint errors |
| `npm start` | Runs the built site on port 9002 |

## Going live

- Set `NEXT_PUBLIC_API_URL` before you run `npm run build`. The address is built
  into the site, so changing it later needs a new build.
- Set `FRONTEND_URL` in the API to the address of this site.
- Use `https`. Browsers share a visitor's location only with secure sites.

## Audit

[AUDIT.md](AUDIT.md) lists what was wrong with the 2025 version, and how each
problem was fixed and checked.

## Roadmap

- TODO: AI activity suggestions (planned in 2025, never finished, removed in the 2026 audit).

## License

[MIT](LICENSE)

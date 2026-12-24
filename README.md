# Krishi Mitra - Your Trusted Companion in Agriculture

**Live website:** https://krishi-mitra-om07.onrender.com

## 1. Project description

Krishi Mitra is a bilingual (English / Kannada) information website for the farmers of Hubli-Dharwad, Karnataka.
It gives farmers the information they need in one place: market prices, crop guidance, government schemes and the weather.
It is information-only: there is no marketplace and no payment.

Built with HTML, CSS and JavaScript (frontend), Node.js + Express (backend) and MySQL (database).

## 2. Features

- **Market Prices**: real wholesale (mandi) prices from Agmarknet, Government of India (through data.gov.in). Minimum, maximum and average price per quintal for Onion, Dry Chilli and Tomato. State drop-down, commodity filter, and a table showing the APMC with the highest and the lowest price for each commodity. If the chosen state has not reported today, the site shows another state and says so.
- **Crop Advisory**: crops by season with soil, sowing, irrigation, fertilizer and common pests and diseases.
- **Government Schemes**: what each scheme gives, who can apply, the documents needed and how to apply.
- **Weather**: current weather, 7-day forecast and farming alerts for Hubli-Dharwad (Open-Meteo).
- **English / Kannada** language button on every page.
- **Admin area** (login required): the Admin adds, edits and deletes crops, pests, schemes and documents. The Manager can only view.
- **Automated tests**: 70 Selenium WebDriver tests (JavaScript).

## 3. Login details (demo accounts)

Open `/login.html` (or the "Admin Login" link in the footer).

| Role | Username | Password | Can do |
|------|----------|----------|--------|
| Admin | `admin` | `admin123` | Add, edit, delete data |
| Manager | `manager` | `manager123` | View only |

The public pages (Home, Market Prices, Crop Advisory, Schemes, Weather) need no login.

## 4. Requirements

| Software | Used for | Download |
|----------|----------|----------|
| Node.js 18 or newer (includes npm) | Runs the server | https://nodejs.org |
| MySQL 8 or MariaDB (XAMPP is the easiest) | Database | https://www.apachefriends.org |
| Google Chrome (only for the tests) | Selenium tests | https://www.google.com/chrome |

Dependencies (installed by `npm install`): `express` and `mysql`. Dev tools: `nodemon`. Tests use `selenium-webdriver` (installed in `tests/`).

An internet connection is needed for the prices and the weather.

## 5. Set up and run

1. Install Node.js and XAMPP. Start **MySQL** from the XAMPP Control Panel.
2. Create the database. Open phpMyAdmin (http://localhost/phpmyadmin), choose Import, and import `database/schema.sql` first, then `database/data.sql`.
   (Or from a terminal in this folder: `mysql -u root < database/schema.sql` then `mysql -u root < database/data.sql`.)
3. Open a terminal in this folder and run:

```
npm install
npm start
```

4. Open http://localhost:3000

If your MySQL root user has a password, put it in `config/config.js` (the `password` line).
Importing `schema.sql` again drops and recreates the database, so import it once.

## 6. Run the tests (optional)

Start the website (`npm start`) in one terminal. In a second terminal:

```
cd tests
npm install
npm test
```

`npm test` runs all 38 tests. `node selenium-price-login.js` runs the 32 tests of the Prices and Login pages. `npm test -- FT-01` runs one test by its id. Screenshots are saved in `tests/screenshots`.

## 7. Deploy online (Render + TiDB Cloud)

The server reads these environment variables (set them on the hosting service). Without them it uses the local XAMPP settings.

| Variable | Meaning |
|---|---|
| `DB_HOST`, `DB_PORT` | Database host and port (TiDB Cloud uses port 4000) |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Database login and name (`krishimitra`) |
| `DB_SSL` | `true` for TiDB Cloud (secure connection) |

Build command: `npm install`. Start command: `node server.js`. `PORT` is set by the host.

## 8. Folder structure

| Path | What it is |
|------|-----------|
| `server.js` | Starts the Express server and registers the routes |
| `config/config.js` | Port, MySQL login, price API link, weather location |
| `database/schema.sql` | Creates the database and 9 tables (7 entities) |
| `database/data.sql` | Inserts crops, pests/diseases, schemes and documents |
| `database/db.js` | MySQL connection used by the routes |
| `database/queries.sql` | 24 SQL queries |
| `routes/auth.js`, `routes/authRoutes.js` | Password check, login token, `/api/login`, `/api/logout`, `/api/me` |
| `routes/adminRoutes.js` | `/api/admin/...` (add, edit, delete: Admin only; view: Admin and Manager) |
| `routes/priceRoutes.js` | `/api/prices`: real Agmarknet prices, state fallback, highest / lowest APMC |
| `routes/cropRoutes.js`, `routes/schemeRoutes.js` | `/api/crops`, `/api/schemes` (MySQL) |
| `routes/weatherRoutes.js` | `/api/weather/current`, `/forecast`, `/alerts` (Open-Meteo) |
| `public/` | HTML pages, `css/`, `js/` (one script per page, `language.js` for English / Kannada), images |
| `tests/` | Selenium tests |
| `docs/` | ER diagram and schema diagram (PNG) |

## 9. Notes

- Prices are the latest values reported to Agmarknet. Not every state reports every day, so the page shows the state and the date of the prices.
- Weather alerts are generated by this app from fixed limits. They are not official IMD warnings.
- Crop and scheme pages need MySQL running. Prices and weather need only the internet.

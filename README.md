# RideLoop

**RideLoop** is a European bike-rental web application built with PHP, MySQL, Leaflet, and vanilla JavaScript. Users can explore live bike stations across 8 European cities, filter by bike type, price, and rating, rent and return bikes at any station, leave station reviews, and manage their accounts.

---

## Features

- **Interactive European Station Map (`rent.php`, `rent.js`)**
  - Powered by [Leaflet](https://leafletjs.com/) and OpenStreetMap tiles across **8 cities** (Riga, Tallinn, Vilnius, Warsaw, Berlin, Stockholm, Helsinki, Prague) and **32 stations**.
  - Searchable, sortable **Station Sidebar** (with a slide-out drawer on mobile/tablet).
  - Real-time **Filters** by bike type (`City`, `Mountain`, `Electric`), max hourly price, minimum station rating, availability, and favorites.
  - **Live Active Ride HUD** with elapsed ride timer, estimated fare (capped at the daily rate), and **drop-off at any station**.
  - Deep-link URL support via `?city=<City>` and `?type=<city|mountain|electric>`.
  - Station ratings breakdown and persistent rider reviews (`localStorage`).

- **Modern Responsive Homepage (`index.php`)**
  - Scroll-linked hero section with quick city jump links and live stats strip.
  - **Why RideLoop**, **How It Works**, **Fleet & Pricing** (with interactive Hourly / Daily Pass toggle), **8-City Explorer**, and **FAQ** accordion.
  - Automatic **Active Ride resume banner** when a ride is in progress.
  - Client-side city detection (`city.js`) with `sessionStorage` caching and clean fallback.

- **Light / Dark Theme & Live Translations (`mode.js`, `style.css`)**
  - Token-driven light and dark themes with persistent preference (`localStorage`) and subtle dark-mode snowfall respecting `prefers-reduced-motion`.
  - Region & Language switcher with live UI translation (`EN`, `LV`, plus core navigation localization for `DE`, `ET`, `LT`, `PL`).
  - Responsive header, slide-out navigation drawer, and mobile bottom navigation bar.

- **Authentication & Database (`register.php`, `login.php`, `logout.php`, `database.php`, `migration.sql`)**
  - CSRF-protected registration and login using PDO prepared statements, `password_hash()` / `password_verify()`, and session regeneration.
  - Password visibility toggles and live password strength indicator.
  - Relational MySQL schema covering `users`, `cities`, `rent_places`, `bikes`, `prices`, `rentals`, `payments`, `reviews`, and `maintenance_log`.

---

## Fleet & Pricing

| Category | Models | Hourly Rate | Daily Cap |
| :--- | :--- | :---: | :---: |
| **City** | Urban Light, Urban Classic | €2.50 – €3 / h | €12 – €14 / day |
| **Mountain** | Trail Pro | €4 / h | €17 / day |
| **Electric** | Volt City, Volt Cargo | €6 – €7 / h | €24 – €28 / day |

---

## Project Structure

```text
RideLoop-website/
├── index.php               # Landing page (hero, pricing, city explorer, FAQ)
├── rent.php                # Interactive station map & rental explorer
├── rent.js                 # Map logic, filters, sidebar, rental HUD, reviews
├── register.php            # Registration controller (CSRF + validation + PDO)
├── login.php               # Login controller & view
├── logout.php              # Session teardown & redirect
├── database.php            # PDO MySQL connection (supports env overrides)
├── migration.sql           # MySQL database schema
├── style.css               # Unified light/dark design system
├── mode.js                 # Theme toggle, snowfall, i18n, drawer, home widgets
├── city.js                 # Cached client-side IP geolocation
├── hero.js                 # Scroll-linked hero animation
├── views/
│   └── register_view.php   # Registration form view
└── images/                 # Hero photography and media assets
```

---

## Local Setup

### Prerequisites
- **PHP 8.0+** (with `pdo_mysql` extension enabled)
- **MySQL 8.0+** or **MariaDB 10.4+** (e.g., via XAMPP, Laragon, or local install)

### 1. Clone the repository
```bash
git clone https://github.com/ArnisKal/RideLoop-website.git
cd RideLoop-website
```

### 2. Import the database schema
Import `migration.sql` into your MySQL server:

```bash
mysql -u root -p < migration.sql
```

### 3. Configure database credentials (optional)
By default, `database.php` connects to `localhost` with database `RideLoop`, user `root`, and an empty password. You can override these using environment variables:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `RIDELOOP_DB_HOST` | `localhost` | MySQL hostname |
| `RIDELOOP_DB_NAME` | `RideLoop` | Database name |
| `RIDELOOP_DB_USER` | `root` | Database username |
| `RIDELOOP_DB_PASS` | *(empty)* | Database password |

### 4. Run the application
Start PHP's built-in development server (or place the folder in your XAMPP/Laragon web root):

```bash
php -S localhost:8000
```

Then open [http://localhost:8000/index.php](http://localhost:8000/index.php) in your browser.

---

## Tech Stack

- **Backend:** PHP (PDO, Sessions, CSRF protection)
- **Database:** MySQL / MariaDB
- **Frontend:** HTML5, CSS3 Custom Properties, Vanilla JavaScript
- **Maps:** Leaflet 1.9.4 + OpenStreetMap
- **Typography:** Plus Jakarta Sans & Inter (Google Fonts)

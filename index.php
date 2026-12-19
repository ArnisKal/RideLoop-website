<?php
session_start();
$currentUser = $_SESSION['user'] ?? null;
$userInitial = $currentUser ? strtoupper(substr($currentUser['name'], 0, 1)) : '';

$citiesList = [
    ['name' => 'Riga',      'country' => 'Latvia',    'code' => 'lv', 'stations' => 4, 'from' => '€2.50'],
    ['name' => 'Tallinn',   'country' => 'Estonia',   'code' => 'ee', 'stations' => 4, 'from' => '€2.50'],
    ['name' => 'Vilnius',   'country' => 'Lithuania', 'code' => 'lt', 'stations' => 4, 'from' => '€2.50'],
    ['name' => 'Warsaw',    'country' => 'Poland',    'code' => 'pl', 'stations' => 4, 'from' => '€2.50'],
    ['name' => 'Berlin',    'country' => 'Germany',   'code' => 'de', 'stations' => 4, 'from' => '€2.50'],
    ['name' => 'Stockholm', 'country' => 'Sweden',    'code' => 'se', 'stations' => 4, 'from' => '€2.50'],
    ['name' => 'Helsinki',  'country' => 'Finland',   'code' => 'fi', 'stations' => 4, 'from' => '€2.50'],
    ['name' => 'Prague',    'country' => 'Czechia',   'code' => 'cz', 'stations' => 4, 'from' => '€2.50'],
];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="RideLoop — Rent city, mountain, and electric bikes across 8 European cities. Instant station map, fair hourly rates, and drop-off anywhere.">
    <title>RideLoop — Rent Bikes Across Europe</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
    <script src="mode.js"></script>
    <script src="city.js" defer></script>
    <script src="hero.js" defer></script>
</head>
<body>

    <div class="site_header_wrap">
        <header class="header">
            <div class="header_left">
                <button type="button" class="icon_btn menu_btn" id="menuBtn" aria-label="Open menu" aria-expanded="false" aria-controls="navDrawer">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
                </button>

                <a href="index.php" class="brand_link">
                    <span class="brand_mark" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="6.5" cy="16.5" r="3.5"/>
                            <circle cx="17.5" cy="16.5" r="3.5"/>
                            <path d="M6.5 16.5 10.5 8h4l3 8.5M10.5 8l2 8.5H6.5M14.5 8l-1-3h-2.5"/>
                        </svg>
                    </span>
                    <span>RideLoop</span>
                </a>

                <nav class="header_nav" aria-label="Main navigation">
                    <a href="rent.php" data-i18n="nav_map">Find a bike</a>
                    <a href="#how-it-works" data-i18n="nav_how">How it works</a>
                    <a href="#pricing" data-i18n="nav_pricing">Pricing</a>
                    <a href="#cities" data-i18n="nav_cities">Cities</a>
                </nav>
            </div>

            <div class="header_right">
                <a href="rent.php" class="city_pill" id="cityLink" title="Find bikes in your city">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z"/>
                        <circle cx="12" cy="11" r="2.2"/>
                    </svg>
                    <span id="city">Locating…</span>
                </a>

                <button type="button" class="lang_btn" id="langBtn" aria-haspopup="dialog" aria-label="Choose region and language">
                    <img src="https://flagcdn.com/w80/lv.png" alt="" id="langFlag">
                    <span id="langCode">EN</span>
                </button>

                <button type="button" class="icon_btn" data-theme-toggle aria-label="Switch to dark mode" aria-pressed="false">
                    <svg class="theme_moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                    <svg class="theme_sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
                </button>

                <div class="user_menu_wrap">
                    <?php if ($currentUser): ?>
                        <button type="button" class="user_avatar_btn" id="userMenuBtn" aria-expanded="false" aria-controls="userDropdown">
                            <span class="user_avatar_circle"><?= htmlspecialchars($userInitial) ?></span>
                            <span><?= htmlspecialchars($currentUser['name']) ?></span>
                        </button>
                        <div class="user_dropdown" id="userDropdown" hidden>
                            <div class="user_dropdown_head">
                                <strong><?= htmlspecialchars($currentUser['name']) ?></strong>
                                <small><?= htmlspecialchars($currentUser['email']) ?></small>
                            </div>
                            <a href="rent.php">Live station map</a>
                            <a href="logout.php" class="is_danger">Log out</a>
                        </div>
                    <?php else: ?>
                        <button type="button" class="icon_btn" id="userMenuBtn" aria-label="Account menu" aria-expanded="false" aria-controls="userDropdown">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/></svg>
                        </button>
                        <div class="user_dropdown" id="userDropdown" hidden>
                            <a href="login.php" data-i18n="nav_login">Log in</a>
                            <a href="register.php" data-i18n="nav_register">Sign up</a>
                            <a href="rent.php" data-i18n="nav_map">Find a bike</a>
                        </div>
                    <?php endif; ?>
                </div>
            </div>
        </header>
    </div>

    <div class="active_ride_bar" id="activeRideBar" hidden>
        <div class="active_ride_inner">
            <div class="active_ride_info">
                <span class="pulse_dot" aria-hidden="true"></span>
                <span class="active_ride_meta">Active ride: <strong id="activeRideBike">RideLoop Bike</strong></span>
                <span class="active_ride_timer" id="activeRideTimer">00:00</span>
            </div>
            <a href="rent.php" class="btn btn_sm btn_hero_primary" id="activeRideLink">Manage ride</a>
        </div>
    </div>

    <main>
        <div class="hero_wrap">
            <section class="hero" id="hero">
                <img src="images/bikeimage.jpg" alt="Cyclist riding along an open scenic road" class="hero_img">
                <div class="hero_content">
                    <span class="hero_eyebrow" data-i18n="hero_eyebrow">8 European cities · 32 live stations · 24/7 unlock</span>
                    <h1>
                        <span data-i18n="hero_title_1">Rent a bike anywhere</span><br>
                        <span class="hero_accent" data-i18n="hero_title_2">around the city</span>
                    </h1>
                    <p class="hero_lead" data-i18n="hero_lead">Unlock city, mountain, and electric bikes in seconds. Ride freely across Europe and drop off at any RideLoop station.</p>

                    <div class="hero_actions">
                        <a href="rent.php" class="btn btn_hero_primary" data-i18n="hero_cta_map">Find a bike near me</a>
                        <a href="#pricing" class="btn btn_hero_ghost" data-i18n="hero_cta_pricing">See pricing</a>
                    </div>

                    <div class="hero_quick_cities" aria-label="Quick city selection">
                        <span class="hero_quick_label" data-i18n="hero_jump">Jump to city:</span>
                        <a href="rent.php?city=Riga" class="quick_city_pill">Riga</a>
                        <a href="rent.php?city=Tallinn" class="quick_city_pill">Tallinn</a>
                        <a href="rent.php?city=Vilnius" class="quick_city_pill">Vilnius</a>
                        <a href="rent.php?city=Berlin" class="quick_city_pill">Berlin</a>
                        <a href="rent.php?city=Stockholm" class="quick_city_pill">Stockholm</a>
                        <a href="rent.php?city=Prague" class="quick_city_pill">Prague</a>
                    </div>
                </div>
            </section>
        </div>

        <section class="stats_strip" aria-label="RideLoop highlights">
            <div class="stats_grid">
                <div class="stat_item">
                    <span class="stat_value">8</span>
                    <span class="stat_label" data-i18n="stat_cities">European cities</span>
                </div>
                <div class="stat_item">
                    <span class="stat_value">32</span>
                    <span class="stat_label" data-i18n="stat_stations">Active stations</span>
                </div>
                <div class="stat_item">
                    <span class="stat_value">24/7</span>
                    <span class="stat_label" data-i18n="stat_access">Instant unlock</span>
                </div>
                <div class="stat_item">
                    <span class="stat_value">€2.50/h</span>
                    <span class="stat_label" data-i18n="stat_from">Starting rate</span>
                </div>
            </div>
        </section>

        <section class="section">
            <div class="container">
                <div class="section_head">
                    <span class="section_eyebrow" data-i18n="why_eyebrow">Why RideLoop</span>
                    <h2 data-i18n="why_title">Built for effortless everyday rides</h2>
                    <p data-i18n="why_lead">Whether you are commuting across town or exploring a new European capital, RideLoop gets you rolling fast.</p>
                </div>

                <div class="info_grid">
                    <article class="info_card">
                        <div class="info_icon_badge" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>
                        </div>
                        <h3 data-i18n="card_stations_t">Stations everywhere</h3>
                        <p data-i18n="card_stations_p">Pick up and drop off bikes across central squares, parks, and transit hubs in 8 major cities.</p>
                    </article>

                    <article class="info_card">
                        <div class="info_icon_badge" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="16.5" r="3.5"/><circle cx="17.5" cy="16.5" r="3.5"/><path d="M6.5 16.5 10.5 8h4l3 8.5M10.5 8l2 8.5H6.5M14.5 8l-1-3h-2.5"/></svg>
                        </div>
                        <h3 data-i18n="card_bikes_t">Bikes for every route</h3>
                        <p data-i18n="card_bikes_p">Choose agile city cruisers, trail-ready mountain bikes, or long-range electric bikes up to 70 km.</p>
                    </article>

                    <article class="info_card">
                        <div class="info_icon_badge" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/></svg>
                        </div>
                        <h3 data-i18n="card_prices_t">Clear, fair pricing</h3>
                        <p data-i18n="card_prices_p">Pay strictly per hour with automatic daily caps. Zero unlocking traps and zero hidden fees.</p>
                    </article>
                </div>
            </div>
        </section>

        <section class="section" id="how-it-works">
            <div class="container">
                <div class="section_head">
                    <span class="section_eyebrow" data-i18n="how_eyebrow">How it works</span>
                    <h2 data-i18n="how_title">From tap to riding in under a minute</h2>
                </div>

                <div class="steps_grid">
                    <article class="step_card">
                        <span class="step_num">01</span>
                        <h3 data-i18n="step1_t">Find a nearby station</h3>
                        <p data-i18n="step1_p">Open the live map, filter by bike type or price, and inspect real-time availability and rider ratings.</p>
                    </article>

                    <article class="step_card">
                        <span class="step_num">02</span>
                        <h3 data-i18n="step2_t">Pick your bike &amp; go</h3>
                        <p data-i18n="step2_p">Select your preferred model right in the station sheet and start your ride immediately.</p>
                    </article>

                    <article class="step_card">
                        <span class="step_num">03</span>
                        <h3 data-i18n="step3_t">Return at any station</h3>
                        <p data-i18n="step3_p">Park at your original hub or drop off at any other RideLoop station when your trip is done.</p>
                    </article>
                </div>
            </div>
        </section>

        <section class="section" id="pricing">
            <div class="container">
                <div class="section_head">
                    <span class="section_eyebrow" data-i18n="pricing_eyebrow">Fleet &amp; Rates</span>
                    <h2 data-i18n="pricing_title">Simple pricing for every ride</h2>
                    <p data-i18n="pricing_lead">Every bike includes an integrated lock, lights, and full city station drop-off access.</p>
                </div>

                <div class="pricing_toggle_wrap">
                    <div class="billing_toggle" id="billingToggle" role="group" aria-label="Billing interval">
                        <button type="button" class="is_active" data-rate="hour" aria-pressed="true" data-i18n="bill_hourly">Pay hourly</button>
                        <button type="button" data-rate="day" aria-pressed="false">
                            <span data-i18n="bill_daily">Daily pass</span>
                            <span class="save_badge">Save 40%</span>
                        </button>
                    </div>
                </div>

                <div class="fleet_grid">
                    <article class="fleet_card">
                        <div class="fleet_visual" aria-hidden="true">
                            <svg viewBox="0 0 72 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="14" cy="30" r="10"/><circle cx="58" cy="30" r="10"/>
                                <path d="M14 30 28 12h16l14 18M28 12l8 18h-22M44 12l-3-6h-6"/>
                            </svg>
                        </div>
                        <h3>City Bikes</h3>
                        <p class="fleet_desc">Urban Light &amp; Urban Classic — nimble frames for smooth city streets.</p>
                        <div class="fleet_price" data-price-hour="€2.50" data-price-day="€12">
                            <strong>€2.50</strong>
                            <span>/ hour</span>
                        </div>
                        <ul class="fleet_specs">
                            <li>7-speed smooth gear shifting</li>
                            <li>Front basket &amp; automatic LED lights</li>
                            <li>Ideal for quick errands &amp; commuting</li>
                        </ul>
                        <a href="rent.php?type=city" class="btn btn_secondary">Find city bikes</a>
                    </article>

                    <article class="fleet_card is_featured">
                        <span class="fleet_badge">Most popular</span>
                        <div class="fleet_visual" aria-hidden="true">
                            <svg viewBox="0 0 72 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="14" cy="30" r="10"/><circle cx="58" cy="30" r="10"/>
                                <path d="M14 30 28 12h16l14 18M28 12l8 18h-22M44 12l-3-6h-6"/>
                                <path d="M35 19l-4 7h6l-3 7" stroke-width="2.6"/>
                            </svg>
                        </div>
                        <h3>Electric Bikes</h3>
                        <p class="fleet_desc">Volt City &amp; Volt Cargo — effortless pedal assist across hills and bridges.</p>
                        <div class="fleet_price" data-price-hour="€6" data-price-day="€24">
                            <strong>€6</strong>
                            <span>/ hour</span>
                        </div>
                        <ul class="fleet_specs">
                            <li>Up to 70 km assisted range per charge</li>
                            <li>25 km/h smooth electric motor</li>
                            <li>Optional heavy-duty rear cargo rack</li>
                        </ul>
                        <a href="rent.php?type=electric" class="btn btn_primary">Find electric bikes</a>
                    </article>

                    <article class="fleet_card">
                        <div class="fleet_visual" aria-hidden="true">
                            <svg viewBox="0 0 72 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="14" cy="30" r="10"/><circle cx="58" cy="30" r="10"/>
                                <path d="M14 30 28 12h16l14 18M28 12l8 18h-22M44 12l-3-6h-6"/>
                                <path d="M24 18l-6 12"/>
                            </svg>
                        </div>
                        <h3>Mountain Bikes</h3>
                        <p class="fleet_desc">Trail Pro — rugged suspension built for forest parks and gravel paths.</p>
                        <div class="fleet_price" data-price-hour="€4" data-price-day="€17">
                            <strong>€4</strong>
                            <span>/ hour</span>
                        </div>
                        <ul class="fleet_specs">
                            <li>21-speed drivetrain &amp; front suspension</li>
                            <li>High-grip all-terrain tires &amp; disc brakes</li>
                            <li>Great for parks, trails, and weekend loops</li>
                        </ul>
                        <a href="rent.php?type=mountain" class="btn btn_secondary">Find mountain bikes</a>
                    </article>
                </div>
            </div>
        </section>

        <section class="section" id="cities">
            <div class="container">
                <div class="section_head">
                    <span class="section_eyebrow" data-i18n="cities_eyebrow">Coverage</span>
                    <h2 data-i18n="cities_title">Explore RideLoop cities</h2>
                    <p data-i18n="cities_lead">Select any city to jump straight to its live stations and bike inventory.</p>
                </div>

                <div class="cities_grid">
                    <?php foreach ($citiesList as $c): ?>
                        <a href="rent.php?city=<?= urlencode($c['name']) ?>" class="city_card">
                            <div class="city_card_top">
                                <img src="https://flagcdn.com/w80/<?= htmlspecialchars($c['code']) ?>.png" alt="" class="city_card_flag" loading="lazy">
                                <span class="city_card_arrow" aria-hidden="true">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
                                </span>
                            </div>
                            <h3><?= htmlspecialchars($c['name']) ?></h3>
                            <span class="city_card_country"><?= htmlspecialchars($c['country']) ?></span>
                            <div class="city_card_meta">
                                <span><?= (int)$c['stations'] ?> stations</span>
                                <span>from <?= htmlspecialchars($c['from']) ?>/h</span>
                            </div>
                        </a>
                    <?php endforeach; ?>
                </div>
            </div>
        </section>

        <section class="section" id="faq">
            <div class="container">
                <div class="section_head">
                    <span class="section_eyebrow">FAQ</span>
                    <h2>Common questions</h2>
                </div>

                <div class="faq_list">
                    <details class="faq_item" open>
                        <summary>Can I return my bike to a different station than where I picked it up?</summary>
                        <p>Yes! You can drop off your RideLoop bike at any RideLoop station in the city. Just tap the destination station on the live map and select “Return here”.</p>
                    </details>
                    <details class="faq_item">
                        <summary>Are there any unlocking fees or hidden charges?</summary>
                        <p>Never. You only pay the transparent hourly rate shown on the bike card, and longer rides automatically cap at the daily pass price.</p>
                    </details>
                    <details class="faq_item">
                        <summary>How far can I ride on an electric bike?</summary>
                        <p>Our Volt City models provide up to 70 km of pedal-assisted range on a single charge, and Volt Cargo models deliver up to 60 km with full rack load.</p>
                    </details>
                    <details class="faq_item">
                        <summary>Do I need an account to browse live stations?</summary>
                        <p>No — you can inspect every station, check stock, filter by bike type, and read rider reviews right away on the live map.</p>
                    </details>
                </div>
            </div>
        </section>

        <section class="section">
            <div class="container">
                <div class="cta_banner">
                    <div>
                        <h2 data-i18n="cta_title">Ready to ride today?</h2>
                        <p data-i18n="cta_lead">Open the interactive map to reserve your bike or create a free RideLoop account in seconds.</p>
                    </div>
                    <div class="cta_banner_actions">
                        <a href="rent.php" class="btn btn_hero_primary" data-i18n="cta_open_map">Open live map</a>
                        <?php if (!$currentUser): ?>
                            <a href="register.php" class="btn btn_hero_ghost" data-i18n="cta_account">Create free account</a>
                        <?php endif; ?>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <footer class="footer">
        <div class="footer_inner">
            <div class="footer_brand">
                <a href="index.php" class="brand_link">
                    <span class="brand_mark" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="6.5" cy="16.5" r="3.5"/><circle cx="17.5" cy="16.5" r="3.5"/>
                            <path d="M6.5 16.5 10.5 8h4l3 8.5M10.5 8l2 8.5H6.5M14.5 8l-1-3h-2.5"/>
                        </svg>
                    </span>
                    <span>RideLoop</span>
                </a>
                <p>Freedom to move across Europe on clean, modern bikes — ready whenever you are.</p>
            </div>

            <nav class="footer_col" aria-label="Rent">
                <h4>Rent</h4>
                <a href="rent.php">Find a bike</a>
                <a href="#cities">Stations &amp; Cities</a>
                <a href="#pricing">Pricing</a>
                <a href="#how-it-works">How it works</a>
            </nav>

            <nav class="footer_col" aria-label="Bikes">
                <h4>Fleet</h4>
                <a href="rent.php?type=city">City bikes</a>
                <a href="rent.php?type=electric">Electric bikes</a>
                <a href="rent.php?type=mountain">Mountain bikes</a>
            </nav>

            <nav class="footer_col" aria-label="Account">
                <h4>Account</h4>
                <?php if ($currentUser): ?>
                    <a href="rent.php">My map</a>
                    <a href="logout.php">Log out</a>
                <?php else: ?>
                    <a href="register.php">Register</a>
                    <a href="login.php">Log in</a>
                <?php endif; ?>
                <a href="#faq">Help &amp; FAQ</a>
            </nav>
        </div>

        <div class="footer_bottom">
            <span>© <?= date('Y') ?> RideLoop. All rights reserved.</span>
            <span>Riga · Tallinn · Vilnius · Warsaw · Berlin · Stockholm · Helsinki · Prague</span>
        </div>
    </footer>

    <!-- Mobile Bottom Nav -->
    <nav class="bottom_nav" aria-label="Mobile navigation">
        <a href="index.php" class="nav_item is_active">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>
            <span>Home</span>
        </a>
        <a href="rent.php" class="nav_item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>
            <span>Map</span>
        </a>
        <button type="button" class="nav_item" data-theme-toggle aria-label="Toggle theme">
            <svg class="theme_moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            <svg class="theme_sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2"/></svg>
            <span>Theme</span>
        </button>
        <a href="<?= $currentUser ? 'logout.php' : 'login.php' ?>" class="nav_item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/></svg>
            <span><?= $currentUser ? 'Account' : 'Log in' ?></span>
        </a>
    </nav>

    <!-- Slide-out Navigation Drawer -->
    <div class="drawer_backdrop" id="drawerBackdrop"></div>
    <aside class="drawer" id="navDrawer" role="dialog" aria-modal="true" aria-label="Navigation menu" aria-hidden="true">
        <div class="drawer_head">
            <a href="index.php" class="brand_link">
                <span class="brand_mark" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="16.5" r="3.5"/><circle cx="17.5" cy="16.5" r="3.5"/><path d="M6.5 16.5 10.5 8h4l3 8.5M10.5 8l2 8.5H6.5M14.5 8l-1-3h-2.5"/></svg>
                </span>
                <span>RideLoop</span>
            </a>
            <button type="button" class="region_close" id="drawerClose" aria-label="Close menu">&times;</button>
        </div>
        <nav class="drawer_nav">
            <a href="index.php" class="is_active">Home</a>
            <a href="rent.php" data-i18n="nav_map">Find a bike</a>
            <a href="#how-it-works" data-i18n="nav_how">How it works</a>
            <a href="#pricing" data-i18n="nav_pricing">Pricing</a>
            <a href="#cities" data-i18n="nav_cities">Cities</a>
            <a href="#faq">FAQ</a>
        </nav>
        <div class="drawer_footer">
            <?php if ($currentUser): ?>
                <a href="logout.php" class="btn btn_secondary">Log out (<?= htmlspecialchars($currentUser['name']) ?>)</a>
            <?php else: ?>
                <a href="login.php" class="btn btn_secondary" data-i18n="nav_login">Log in</a>
                <a href="register.php" class="btn btn_primary" data-i18n="nav_register">Sign up</a>
            <?php endif; ?>
        </div>
    </aside>

    <!-- Region & Language Modal -->
    <div class="region_backdrop" id="regionBackdrop"></div>
    <div class="region_modal" id="regionModal" role="dialog" aria-modal="true" aria-label="Choose region and language" aria-hidden="true">
        <div class="region_header">
            <h3>Region &amp; language</h3>
            <button type="button" class="region_close" id="regionClose" aria-label="Close">&times;</button>
        </div>
        <div class="region_top">
            <input type="search" id="regionSearch" placeholder="Search country or language…" autocomplete="off">
        </div>
        <div class="region_list" id="regionList"></div>
    </div>

</body>
</html>

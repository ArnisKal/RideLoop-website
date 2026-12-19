<?php
session_start();
$currentUser = $_SESSION['user'] ?? null;
$userInitial = $currentUser ? strtoupper(substr($currentUser['name'], 0, 1)) : '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Find available RideLoop city, mountain, and electric bikes near you on our live European station map.">
    <title>Find a bike | RideLoop</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">
    <link rel="stylesheet" href="style.css">

    <script src="mode.js"></script>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
            integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin="" defer></script>
    <script src="rent.js" defer></script>
</head>
<body class="rent_body">

    <header class="rent_topbar">
        <div class="rent_topbar_left">
            <a href="index.php" class="back_home_link" aria-label="Back to home">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                <span>Home</span>
            </a>

            <a href="index.php" class="brand_link">
                <span class="brand_mark" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="6.5" cy="16.5" r="3.5"/><circle cx="17.5" cy="16.5" r="3.5"/>
                        <path d="M6.5 16.5 10.5 8h4l3 8.5M10.5 8l2 8.5H6.5M14.5 8l-1-3h-2.5"/>
                    </svg>
                </span>
                <span>RideLoop</span>
            </a>
        </div>

        <div class="rent_topbar_cities" id="cityChips" role="tablist" aria-label="Select city"></div>

        <div class="rent_topbar_right">
            <button type="button" class="icon_btn" data-theme-toggle aria-label="Switch to dark mode" aria-pressed="false">
                <svg class="theme_moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                <svg class="theme_sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
            </button>

            <?php if ($currentUser): ?>
                <a href="logout.php" class="user_avatar_btn" title="Signed in as <?= htmlspecialchars($currentUser['name']) ?> (click to log out)">
                    <span class="user_avatar_circle"><?= htmlspecialchars($userInitial) ?></span>
                    <span>Log out</span>
                </a>
            <?php else: ?>
                <a href="login.php" class="btn btn_sm btn_secondary">Log in</a>
            <?php endif; ?>
        </div>
    </header>

    <div class="rent_layout">
        <aside class="station_sidebar" id="stationSidebar" aria-label="Stations list">
            <div class="sidebar_mobile_head">
                <strong>Stations</strong>
                <button type="button" class="region_close" id="sidebarClose" aria-label="Close stations list">&times;</button>
            </div>
            <div class="sidebar_controls">
                <div class="search_box">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
                    <input type="search" id="stationSearch" placeholder="Search stations or cities…" autocomplete="off" aria-label="Search stations or cities">
                </div>

                <div class="sidebar_row">
                    <span class="sidebar_summary" id="sidebarSummary">Loading stations…</span>
                    <select id="stationSort" class="sort_select" aria-label="Sort stations">
                        <option value="bikes">Most bikes</option>
                        <option value="rating">Top rated</option>
                        <option value="price">Lowest price</option>
                        <option value="name">Name A–Z</option>
                    </select>
                </div>
            </div>

            <ul class="station_list" id="stationList"></ul>
        </aside>

        <main class="map_box" id="mapBox">
            <div class="warp" id="warp" aria-hidden="true">
                <div class="warp_title">
                    <small id="warpCountry"></small>
                    <strong id="warpCity"></strong>
                </div>
            </div>

            <div class="map_controls_top">
                <div class="map_controls_left">
                    <button type="button" class="map_pill_btn sidebar_toggle_btn" id="sidebarToggle" aria-expanded="false" aria-controls="stationSidebar">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>
                        <span>Stations</span>
                    </button>
                    <button type="button" class="map_pill_btn" id="filterBtn" aria-expanded="false" aria-controls="filterPanel">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>
                        <span>Filters</span>
                        <span class="filter_count" id="filterCount" hidden>0</span>
                    </button>
                </div>

                <div class="map_controls_right">
                    <button type="button" class="map_pill_btn is_primary" id="locateBtn">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                        <span class="btn_label_hide">Find me</span>
                    </button>
                </div>
            </div>

            <div class="filter_panel" id="filterPanel" hidden>
                <div class="filter_head">
                    <strong>Filter stations</strong>
                    <button type="button" class="link_btn" id="filterReset">Reset</button>
                </div>

                <fieldset>
                    <legend>Bike type</legend>
                    <div class="seg" id="fType"></div>
                </fieldset>

                <label class="f_row">
                    <span>Max price <output id="fPriceOut"></output></span>
                    <input type="range" id="fPrice" min="2.5" max="8" step="0.5" value="8">
                </label>

                <label class="f_row">
                    <span>Minimum station rating</span>
                    <select id="fRating">
                        <option value="0">Any rating</option>
                        <option value="3">3★ and up</option>
                        <option value="4">4★ and up</option>
                        <option value="4.5">4.5★ and up</option>
                    </select>
                </label>

                <label class="check"><input type="checkbox" id="fAvail"> Only stations with bikes available</label>
                <label class="check"><input type="checkbox" id="fFavs"> Only my favorites</label>

                <button type="button" class="f_done" id="filterDone">Show <span id="fResult">0</span> stations</button>
            </div>

            <div class="rental_hud" id="rentalHud" hidden>
                <div class="rental_hud_info">
                    <span class="pulse_dot" aria-hidden="true"></span>
                    <div class="rental_hud_text">
                        <strong id="hudBike">Active ride</strong>
                        <small id="hudMeta">00:00 · €0</small>
                    </div>
                </div>
                <div class="rental_hud_actions">
                    <button type="button" class="hud_btn_ghost" id="hudLocate">Pickup hub</button>
                    <button type="button" class="hud_btn_return" id="hudReturn">End ride</button>
                </div>
            </div>

            <div id="map"></div>
        </main>
    </div>

    <div class="sheet_backdrop" id="sheetBackdrop"></div>

    <section class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sheetTitle" aria-hidden="true">
        <button type="button" class="sheet_handle" id="sheetHandle" aria-label="Close station panel"></button>

        <div class="sheet_head">
            <div>
                <h2 class="sheet_title" id="sheetTitle"></h2>
                <p class="sheet_sub" id="sheetSub"></p>
            </div>
            <div class="head_actions">
                <button type="button" class="fav_btn" id="favBtn" aria-pressed="false" aria-label="Add to favorites">♡</button>
                <button type="button" class="sheet_close" id="sheetClose" aria-label="Close">&times;</button>
            </div>
        </div>

        <div class="tabs" role="tablist">
            <button type="button" class="tab is_active" id="tabBikes" role="tab" aria-selected="true">Bikes</button>
            <button type="button" class="tab" id="tabReviews" role="tab" aria-selected="false">Reviews</button>
        </div>

        <div class="chips" id="chips"></div>

        <div class="sheet_body">
            <ul class="option_list" id="optionList"></ul>
            <div id="reviewPane" hidden></div>
        </div>

        <div class="sheet_footer" id="sheetFooter">
            <button type="button" class="sheet_rent" id="sheetRent"></button>
            <button type="button" class="sheet_return_alt" id="sheetReturnHere" hidden></button>
        </div>
    </section>

    <div class="toast_stack" id="toastStack" aria-live="polite" aria-atomic="true"></div>

</body>
</html>

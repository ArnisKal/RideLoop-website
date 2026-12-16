<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Find a bike | RideLoop</title>

    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">
    <link rel="stylesheet" href="rent.css">

    <script src="mode.js"></script>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
            integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin="" defer></script>
    <script src="rent.js" defer></script>
</head>
<body>

    <main class="rent_wrap">
        <h1>Find a bike</h1>
        <p>Tap a station to see bikes, ratings and reviews.</p>

        <div class="map_box">
            <a href="index.php" class="back_btn" aria-label="Back">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            </a>

            <div class="warp" id="warp" aria-hidden="true">
                <div class="warp_title">
                    <small id="warpCountry"></small>
                    <strong id="warpCity"></strong>
                </div>
            </div>

            <div class="map_top">
                <button type="button" class="filter_btn" id="filterBtn" aria-expanded="false" aria-controls="filterPanel" aria-label="Filters">
                    <svg class="filter_ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>
                    <span class="filter_label">Filters</span>
                    <span class="filter_count" id="filterCount" hidden>0</span>
                </button>
                <div class="city_chips" id="cityChips"></div>
            </div>

            <div class="filter_panel" id="filterPanel" hidden>
                <div class="filter_head">
                    <strong>Filters</strong>
                    <button type="button" class="link_btn" id="filterReset">Reset</button>
                </div>

                <fieldset>
                    <legend>Bike type</legend>
                    <div class="seg" id="fType"></div>
                </fieldset>

                <label class="f_row">
                    <span>Max price <output id="fPriceOut"></output></span>
                    <input type="range" id="fPrice" min="2" max="8" step="0.5" value="8">
                </label>

                <label class="f_row">
                    <span>Minimum station rating</span>
                    <select id="fRating">
                        <option value="0">Any</option>
                        <option value="3">3★ and up</option>
                        <option value="4">4★ and up</option>
                        <option value="4.5">4.5★ and up</option>
                    </select>
                </label>

                <label class="check"><input type="checkbox" id="fAvail"> Only stations with bikes available</label>
                <label class="check"><input type="checkbox" id="fFavs"> Only my favorites</label>

                <button type="button" class="f_done" id="filterDone">Show <span id="fResult">0</span> stations</button>
            </div>

            <button type="button" class="locate_btn" id="locateBtn">Find me</button>
            <div id="map"></div>
        </div>
    </main>

    <div class="sheet_backdrop" id="sheetBackdrop"></div>

    <section class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sheetTitle" aria-hidden="true">
        <button type="button" class="sheet_handle" id="sheetHandle" aria-label="Close"></button>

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
        </div>
    </section>

</body>
</html>
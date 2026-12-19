/* ==========================================================================
   RideLoop — Interactive Station Map, Filters, Live Rental HUD & Reviews
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    /* ---------- DATA ---------- */
    const CITIES = [
        ['Riga',      'Latvia',    56.9496, 24.1052, [['Old Town', 0.003, 0.002], ['Central Station', -0.004, 0.006], ['Mežaparks', 0.045, 0.02], ['Āgenskalns', -0.012, -0.03]]],
        ['Tallinn',   'Estonia',   59.4370, 24.7536, [['Old Town', 0.002, 0.003], ['Kalamaja', 0.012, -0.012], ['Telliskivi', 0.006, -0.02], ['Kadriorg', 0.004, 0.035]]],
        ['Vilnius',   'Lithuania', 54.6872, 25.2797, [['Cathedral Square', 0.003, 0.0], ['Užupis', 0.0, 0.02], ['Gediminas Ave', 0.006, -0.015], ['Žvėrynas', 0.01, -0.04]]],
        ['Warsaw',    'Poland',    52.2297, 21.0122, [['Palace of Culture', 0.0, 0.0], ['Old Town', 0.02, 0.007], ['Łazienki Park', -0.015, 0.02], ['Praga', 0.008, 0.045]]],
        ['Berlin',    'Germany',   52.5200, 13.4050, [['Alexanderplatz', 0.0, 0.0], ['Brandenburg Gate', -0.003, -0.07], ['Kreuzberg', -0.04, 0.0], ['Tempelhofer Feld', -0.065, 0.03]]],
        ['Stockholm', 'Sweden',    59.3293, 18.0686, [['Gamla Stan', -0.003, 0.002], ['Södermalm', -0.02, 0.0], ['Djurgården', 0.0, 0.06], ['Vasastan', 0.02, -0.01]]],
        ['Helsinki',  'Finland',   60.1699, 24.9384, [['Central Station', 0.002, 0.0], ['Kallio', 0.012, 0.01], ['Suomenlinna Ferry', -0.008, 0.01], ['Töölö Bay', 0.01, -0.02]]],
        ['Prague',    'Czechia',   50.0755, 14.4378, [['Old Town Square', 0.003, 0.003], ['Charles Bridge', 0.005, -0.012], ['Vyšehrad', -0.03, 0.0], ['Letná Park', 0.02, -0.01]]]
    ];

    const MODELS = [
        { id: 'c2', type: 'city',     name: 'Urban Light',   note: 'Lightweight frame · easy step-through', price: 2.5, dayPrice: 12 },
        { id: 'c1', type: 'city',     name: 'Urban Classic', note: '7 speeds · front basket & LED lights',  price: 3,   dayPrice: 14 },
        { id: 'm1', type: 'mountain', name: 'Trail Pro',     note: '21 speeds · front suspension',          price: 4,   dayPrice: 17 },
        { id: 'e1', type: 'electric', name: 'Volt City',     note: 'E-assist · range up to 70 km',          price: 6,   dayPrice: 24 },
        { id: 'e2', type: 'electric', name: 'Volt Cargo',    note: 'Rear cargo rack · range up to 60 km',   price: 7,   dayPrice: 28 }
    ];

    const TYPES = [
        ['all', 'All'],
        ['city', 'City'],
        ['mountain', 'Mountain'],
        ['electric', 'Electric']
    ];

    const SEED_REVIEWS = [
        ['Anna',  'Great location, bikes were clean and ready to go.'],
        ['Marek', 'Super easy pickup and smooth brakes throughout the ride.'],
        ['Lena',  'Busy on sunny weekends, but returning took seconds.'],
        ['Jonas', 'Convenient station right near transit, well-maintained bikes.']
    ];

    const stations = [];
    CITIES.forEach((c, ci) => c[4].forEach((s, si) => {
        const st = {
            id: `${ci}-${si}`,
            city: c[0],
            country: c[1],
            name: s[0],
            lat: c[2] + s[1],
            lng: c[3] + s[2],
            stock: {}
        };
        MODELS.forEach((m, mi) => {
            st.stock[m.id] = (ci * 7 + si * 5 + mi * 3) % 6;
        });
        st.seed = [0, 1].map(i => {
            const k = (ci * 3 + si * 2 + i) % SEED_REVIEWS.length;
            return {
                name: SEED_REVIEWS[k][0],
                text: SEED_REVIEWS[k][1],
                stars: 3 + (ci + si + i) % 3,
                date: '2026-11-20'
            };
        });
        stations.push(st);
    }));

    /* ---------- HELPERS + STORAGE ---------- */
    const $ = id => document.getElementById(id);
    const esc = s => String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
    const load = (k, d) => {
        try {
            const v = JSON.parse(localStorage.getItem(k));
            return v === null ? d : v;
        } catch (e) {
            return d;
        }
    };
    const save = (k, v) => {
        try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    };
    const money = n => '€' + n.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
    const total = st => MODELS.reduce((n, m) => n + st.stock[m.id], 0);
    const starsText = n => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));
    const modelById = id => MODELS.find(m => m.id === id);
    const stationById = id => stations.find(s => s.id === id);

    let rental = load('rideloop_rental', null);
    let favs = load('rideloop_favs', []);
    let userReviews = load('rideloop_reviews', {});

    // Reconcile persisted active rental with initial station stock so reloads never inflate inventory
    if (rental && rental.stationId && rental.modelId) {
        const origin = stationById(rental.stationId);
        if (origin && typeof origin.stock[rental.modelId] === 'number' && origin.stock[rental.modelId] > 0) {
            origin.stock[rental.modelId]--;
        }
        if (!rental.startedAt) rental.startedAt = Date.now();
        if (origin && !rental.stationName) {
            rental.stationName = origin.name;
            rental.city = origin.city;
            save('rideloop_rental', rental);
        }
    }

    const reviewsOf = st => userReviews[st.id]
        ? [Object.assign({ name: 'You' }, userReviews[st.id]), ...st.seed]
        : st.seed;
    const avg = st => {
        const r = reviewsOf(st);
        return r.reduce((n, x) => n + x.stars, 0) / r.length;
    };
    const cheapestAvailable = st => {
        const avail = MODELS.filter(m => st.stock[m.id] > 0);
        return avail.length ? Math.min(...avail.map(m => m.price)) : null;
    };

    /* ---------- TOAST NOTIFICATIONS ---------- */
    const toastStack = $('toastStack');
    function showToast(message, isError = false) {
        if (!toastStack) return;
        const el = document.createElement('div');
        el.className = 'toast' + (isError ? ' is_error' : '');
        el.textContent = message;
        toastStack.appendChild(el);
        setTimeout(() => {
            el.classList.add('is_leaving');
            setTimeout(() => el.remove(), 220);
        }, 3600);
    }

    /* ---------- MAP ---------- */
    const map = L.map('map', { zoomControl: false }).setView([56.9496, 24.1052], 12);
    L.control.zoom({ position: 'bottomleft' }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    let current = null;
    const markers = {};
    const tip = st => `${st.name} · ★ ${avg(st).toFixed(1)} · ${total(st)} bikes`;

    function pinIcon(st) {
        const mine = rental && rental.stationId === st.id;
        const count = total(st);
        const sel = current && current.id === st.id && $('sheet').classList.contains('is_open');
        const cls = [
            mine ? 'is_mine' : count === 0 ? 'is_empty' : '',
            sel ? 'is_selected' : ''
        ].filter(Boolean).join(' ');
        const from = cheapestAvailable(st);
        const sub = mine
            ? 'Your ride'
            : from !== null
                ? `from ${money(from)}/h`
                : 'Sold out';

        return L.divIcon({
            className: '',
            html: `<div class="station_marker ${cls}">
                       <span class="marker_badge">${mine ? '★' : count}</span>
                       <span class="marker_text"><b>${esc(st.name)}</b><small>${sub}</small></span>
                   </div>`,
            iconSize: [0, 0],
            iconAnchor: [0, 0]
        });
    }

    stations.forEach(st => {
        markers[st.id] = L.marker([st.lat, st.lng], { icon: pinIcon(st), title: st.name })
            .bindTooltip(tip(st), { direction: 'top', offset: [0, -44] })
            .on('click', () => openSheet(st));
    });

    const refreshPins = () => stations.forEach(st => {
        markers[st.id].setIcon(pinIcon(st));
        markers[st.id].setTooltipContent(tip(st));
    });

    /* ---------- FILTERS & SIDEBAR ---------- */
    const F0 = { type: 'all', price: 8, rating: 0, avail: false, favs: false };
    let F = Object.assign({}, F0);
    let activeCity = 'Riga';
    let searchQuery = '';
    let sortMode = 'bikes';

    const modelOk = m => (F.type === 'all' || m.type === F.type) && m.price <= F.price;
    const stationOk = st =>
        (rental && rental.stationId === st.id) ||
        (MODELS.some(m => modelOk(m) && (!F.avail || st.stock[m.id] > 0)) &&
         avg(st) >= F.rating &&
         (!F.favs || favs.includes(st.id)));

    function applyFilters() {
        let totalVisible = 0;
        stations.forEach(st => {
            if (stationOk(st)) {
                totalVisible++;
                if (!map.hasLayer(markers[st.id])) markers[st.id].addTo(map);
            } else {
                map.removeLayer(markers[st.id]);
            }
        });
        $('fResult').textContent = totalVisible;
        const activeCount =
            Number(F.type !== 'all') +
            Number(F.price < 8) +
            Number(F.rating > 0) +
            Number(F.avail) +
            Number(F.favs);
        $('filterCount').textContent = activeCount;
        $('filterCount').hidden = activeCount === 0;
        renderSidebar();
    }

    function renderSidebar() {
        const listEl = $('stationList');
        const summaryEl = $('sidebarSummary');
        if (!listEl) return;

        const q = searchQuery.trim().toLowerCase();
        let rows = stations.filter(st => {
            if (!stationOk(st)) return false;
            if (q) {
                return st.name.toLowerCase().includes(q) ||
                       st.city.toLowerCase().includes(q) ||
                       st.country.toLowerCase().includes(q);
            }
            return st.city === activeCity;
        });

        rows.sort((a, b) => {
            if (sortMode === 'rating') return avg(b) - avg(a);
            if (sortMode === 'price') return (cheapestAvailable(a) ?? 99) - (cheapestAvailable(b) ?? 99);
            if (sortMode === 'name') return a.name.localeCompare(b.name);
            return total(b) - total(a);
        });

        if (summaryEl) {
            summaryEl.textContent = q
                ? `${rows.length} match${rows.length === 1 ? '' : 'es'} across all cities`
                : `${rows.length} station${rows.length === 1 ? '' : 's'} in ${activeCity}`;
        }

        listEl.innerHTML = '';
        if (!rows.length) {
            listEl.innerHTML = '<li class="station_empty">No stations match your current filters. Try resetting filters or searching another city.</li>';
            return;
        }

        rows.forEach(st => {
            const count = total(st);
            const from = cheapestAvailable(st);
            const mine = rental && rental.stationId === st.id;
            const isOpen = current && current.id === st.id && $('sheet').classList.contains('is_open');
            const isFav = favs.includes(st.id);

            const li = document.createElement('li');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'station_card' + (isOpen ? ' is_active' : '');
            btn.innerHTML = `
                <div class="station_card_head">
                    <div>
                        <div class="station_card_title">${esc(st.name)}${isFav ? ' ♥' : ''}</div>
                        <div class="station_card_city">${esc(st.city)}, ${esc(st.country)}</div>
                    </div>
                    <span class="station_card_rating"><span>★</span>${avg(st).toFixed(1)}</span>
                </div>
                <div class="station_card_foot">
                    <span class="stock_pill ${mine ? 'is_mine' : count === 0 ? 'is_empty' : ''}">
                        ${mine ? 'Active ride hub' : count > 0 ? `${count} bike${count === 1 ? '' : 's'} ready` : 'Sold out'}
                    </span>
                    <span class="station_card_price">${from !== null ? `from ${money(from)}/h` : '—'}</span>
                </div>`;
            btn.addEventListener('click', () => {
                if (st.city !== activeCity) {
                    activeCity = st.city;
                    renderCityChips();
                }
                setSidebarOpen(false);
                map.flyTo([st.lat, st.lng], 14, { duration: 0.75 });
                openSheet(st);
            });
            li.appendChild(btn);
            listEl.appendChild(li);
        });
    }

    const fType = $('fType'), fPrice = $('fPrice'), fRating = $('fRating'),
          fAvail = $('fAvail'), fFavs = $('fFavs'), panel = $('filterPanel'), filterBtn = $('filterBtn');

    TYPES.forEach(([k, l]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.dataset.type = k;
        b.textContent = l;
        fType.appendChild(b);
    });

    function syncFilterUI() {
        fType.querySelectorAll('button').forEach(b => b.classList.toggle('is_active', b.dataset.type === F.type));
        fPrice.value = F.price;
        $('fPriceOut').textContent = '≤ ' + money(F.price) + '/h';
        fRating.value = String(F.rating);
        fAvail.checked = F.avail;
        fFavs.checked = F.favs;
    }

    fType.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        F.type = b.dataset.type;
        syncFilterUI();
        applyFilters();
    });
    fPrice.addEventListener('input', () => { F.price = +fPrice.value; syncFilterUI(); applyFilters(); });
    fRating.addEventListener('change', () => { F.rating = +fRating.value; applyFilters(); });
    fAvail.addEventListener('change', () => { F.avail = fAvail.checked; applyFilters(); });
    fFavs.addEventListener('change', () => { F.favs = fFavs.checked; applyFilters(); });
    $('filterReset').addEventListener('click', () => {
        F = Object.assign({}, F0);
        syncFilterUI();
        applyFilters();
        showToast('Filters reset');
    });

    function setPanel(open) {
        panel.hidden = !open;
        filterBtn.setAttribute('aria-expanded', String(open));
    }
    filterBtn.addEventListener('click', () => setPanel(panel.hidden));
    $('filterDone').addEventListener('click', () => setPanel(false));
    document.addEventListener('click', e => {
        if (!panel.hidden && !panel.contains(e.target) && !filterBtn.contains(e.target)) {
            setPanel(false);
        }
    });

    const sidebar = $('stationSidebar');
    const sidebarToggle = $('sidebarToggle');
    const sidebarClose = $('sidebarClose');

    function setSidebarOpen(open) {
        if (!sidebar) return;
        sidebar.classList.toggle('is_open', open);
        if (sidebarToggle) sidebarToggle.setAttribute('aria-expanded', String(open));
    }
    if (sidebarToggle) sidebarToggle.addEventListener('click', () => setSidebarOpen(!sidebar.classList.contains('is_open')));
    if (sidebarClose) sidebarClose.addEventListener('click', () => setSidebarOpen(false));

    const stationSearchEl = $('stationSearch');
    if (stationSearchEl) {
        stationSearchEl.addEventListener('input', () => {
            searchQuery = stationSearchEl.value;
            renderSidebar();
        });
    }
    const stationSortEl = $('stationSort');
    if (stationSortEl) {
        stationSortEl.addEventListener('change', () => {
            sortMode = stationSortEl.value;
            renderSidebar();
        });
    }

    /* ---------- CITY CHIPS + WARP OVERLAY ---------- */
    const cityChips = $('cityChips');
    const warp = $('warp');
    let warpTimer = null;

    function showWarp(cityName, countryName) {
        if (!warp) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        $('warpCountry').textContent = countryName;
        $('warpCity').textContent = cityName;
        warp.classList.add('is_active');
        clearTimeout(warpTimer);
        warpTimer = setTimeout(() => warp.classList.remove('is_active'), 950);
    }

    function renderCityChips() {
        cityChips.innerHTML = '';
        CITIES.forEach(c => {
            const b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('role', 'tab');
            b.setAttribute('aria-selected', String(c[0] === activeCity));
            b.className = 'city_chip' + (c[0] === activeCity ? ' is_active' : '');
            b.textContent = c[0];
            b.addEventListener('click', () => goToCity(c[0]));
            cityChips.appendChild(b);
        });
    }

    function goToCity(name, instant = false) {
        const c = CITIES.find(x => x[0].toLowerCase() === name.toLowerCase());
        if (!c) return;
        activeCity = c[0];
        renderCityChips();
        renderSidebar();
        if (instant) {
            map.setView([c[2], c[3]], 13);
        } else {
            showWarp(c[0], c[1]);
            map.flyTo([c[2], c[3]], 13, { duration: 1.05 });
        }
    }

    /* ---------- FIND ME ---------- */
    let meMarker = null;
    $('locateBtn').addEventListener('click', () => {
        if (!navigator.geolocation) {
            showToast('Geolocation is not supported by your browser.', true);
            return;
        }
        showToast('Finding your location…');
        navigator.geolocation.getCurrentPosition(pos => {
            const { latitude: lat, longitude: lng } = pos.coords;
            if (meMarker) map.removeLayer(meMarker);
            meMarker = L.circleMarker([lat, lng], {
                radius: 9,
                color: '#ffffff',
                weight: 3,
                fillColor: '#2563eb',
                fillOpacity: 1
            }).addTo(map);
            map.flyTo([lat, lng], 14, { duration: 0.9 });
            showToast('Centered on your location');
        }, () => {
            showToast('Location permission denied or unavailable.', true);
        }, { timeout: 8000 });
    });

    /* ---------- ACTIVE RENTAL LIVE HUD ---------- */
    const rentalHud = $('rentalHud');
    let hudInterval = null;

    function calcElapsed(startedAt) {
        const secs = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
        const h = Math.floor(secs / 3600);
        const m = Math.floor((secs % 3600) / 60);
        const s = secs % 60;
        const pad = n => String(n).padStart(2, '0');
        const label = h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
        return { secs, label };
    }

    function estimateCost(model, secs) {
        const billedHours = Math.max(1, Math.ceil(secs / 3600));
        return Math.min(model.dayPrice, billedHours * model.price);
    }

    function syncRentalHud() {
        if (hudInterval) {
            clearInterval(hudInterval);
            hudInterval = null;
        }
        if (!rental) {
            rentalHud.hidden = true;
            return;
        }
        const m = modelById(rental.modelId);
        const origin = stationById(rental.stationId);
        if (!m || !origin) {
            rentalHud.hidden = true;
            return;
        }
        $('hudBike').textContent = `${m.name} · from ${origin.name}`;
        const tick = () => {
            const { secs, label } = calcElapsed(rental.startedAt || Date.now());
            const est = estimateCost(m, secs);
            $('hudMeta').textContent = `${label} · current fare ${money(est)} (cap ${money(m.dayPrice)}/day)`;
        };
        tick();
        hudInterval = setInterval(tick, 1000);
        rentalHud.hidden = false;
    }

    function returnBikeAt(dropStation) {
        if (!rental) return;
        const m = modelById(rental.modelId);
        const target = dropStation || stationById(rental.stationId);
        const { secs, label } = calcElapsed(rental.startedAt || Date.now());
        const fare = m ? estimateCost(m, secs) : 0;

        if (target && typeof target.stock[rental.modelId] === 'number') {
            target.stock[rental.modelId]++;
        }
        rental = null;
        save('rideloop_rental', null);

        syncRentalHud();
        refreshPins();
        applyFilters();
        if (current && $('sheet').classList.contains('is_open')) {
            renderHead();
            renderSheet();
        }
        showToast(`Returned ${m ? m.name : 'bike'} at ${target ? target.name : 'station'} · ${label} (${money(fare)})`);
    }

    $('hudLocate').addEventListener('click', () => {
        if (!rental) return;
        const st = stationById(rental.stationId);
        if (!st) return;
        if (st.city !== activeCity) {
            activeCity = st.city;
            renderCityChips();
        }
        map.flyTo([st.lat, st.lng], 14, { duration: 0.75 });
        openSheet(st);
    });

    $('hudReturn').addEventListener('click', () => {
        if (!rental) return;
        returnBikeAt(stationById(rental.stationId));
    });

    /* ---------- STATION DETAIL SHEET ---------- */
    const sheet = $('sheet'), backdrop = $('sheetBackdrop'), chips = $('chips'),
          list = $('optionList'), rentBtn = $('sheetRent'), returnHereBtn = $('sheetReturnHere'),
          reviewPane = $('reviewPane');
    let activeType = 'all', selectedModel = null, draft = 0;

    const bikeSvg = type => `<svg class="bike_icon is_${type}" width="72" height="44" viewBox="0 0 72 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="14" cy="30" r="10"/><circle cx="58" cy="30" r="10"/>
        <path d="M14 30 28 12h16l14 18M28 12l8 18h-22M44 12l-3-6h-6"/>${type === 'electric' ? '<path d="M35 19l-4 7h6l-3 7" stroke-width="2.6"/>' : ''}</svg>`;

    function openSheet(st) {
        current = st;
        activeType = F.type;
        draft = userReviews[st.id] ? userReviews[st.id].stars : 0;
        selectedModel = (rental && rental.stationId === st.id)
            ? rental.modelId
            : (MODELS.find(m => st.stock[m.id] > 0 && modelOk(m)) || MODELS.find(m => st.stock[m.id] > 0) || {}).id || null;
        renderHead();
        setTab('bikes');
        sheet.classList.add('is_open');
        backdrop.classList.add('is_open');
        sheet.setAttribute('aria-hidden', 'false');
        refreshPins();
        renderSidebar();
        $('sheetClose').focus();
    }

    function closeSheet() {
        sheet.classList.remove('is_open');
        backdrop.classList.remove('is_open');
        sheet.setAttribute('aria-hidden', 'true');
        refreshPins();
        renderSidebar();
    }

    function renderHead() {
        const r = reviewsOf(current);
        $('sheetTitle').textContent = current.name;
        $('sheetSub').textContent = `${current.city}, ${current.country} · ${total(current)} bikes · ★ ${avg(current).toFixed(1)} (${r.length})`;
        $('tabReviews').textContent = `Reviews (${r.length})`;
        const on = favs.includes(current.id), b = $('favBtn');
        b.textContent = on ? '♥' : '♡';
        b.classList.toggle('is_on', on);
        b.setAttribute('aria-pressed', String(on));
        b.setAttribute('aria-label', on ? 'Remove from favorites' : 'Add to favorites');
    }

    function setTab(t) {
        const bikes = t === 'bikes';
        $('tabBikes').classList.toggle('is_active', bikes);
        $('tabReviews').classList.toggle('is_active', !bikes);
        $('tabBikes').setAttribute('aria-selected', String(bikes));
        $('tabReviews').setAttribute('aria-selected', String(!bikes));
        chips.hidden = !bikes;
        list.hidden = !bikes;
        $('sheetFooter').hidden = !bikes;
        reviewPane.hidden = bikes;
        if (bikes) renderSheet();
        else renderReviews();
    }

    $('tabBikes').addEventListener('click', () => setTab('bikes'));
    $('tabReviews').addEventListener('click', () => setTab('reviews'));

    $('favBtn').addEventListener('click', () => {
        const wasOn = favs.includes(current.id);
        favs = wasOn ? favs.filter(x => x !== current.id) : [...favs, current.id];
        save('rideloop_favs', favs);
        renderHead();
        applyFilters();
        showToast(wasOn ? `Removed ${current.name} from favorites` : `Saved ${current.name} to favorites`);
    });

    /* Bikes tab */
    function renderSheet() {
        chips.innerHTML = '';
        TYPES.forEach(([key, label]) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'chip' + (key === activeType ? ' is_active' : '');
            b.textContent = label;
            b.addEventListener('click', () => { activeType = key; renderSheet(); });
            chips.appendChild(b);
        });

        const models = MODELS.filter(m => (activeType === 'all' || m.type === activeType) && m.price <= F.price);
        const inStock = models.filter(m => current.stock[m.id] > 0);
        const cheapest = inStock.length ? Math.min(...inStock.map(m => m.price)) : null;

        list.innerHTML = '';
        if (!models.length) {
            list.innerHTML = '<li class="option_note" style="padding:18px;text-align:center">No bikes match your active price or type filter.</li>';
        }

        models.forEach(m => {
            const left = current.stock[m.id];
            const mine = rental && rental.stationId === current.id && rental.modelId === m.id;
            const available = left > 0 || mine;
            const li = document.createElement('li');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'option' + (m.id === selectedModel ? ' is_selected' : '');
            btn.disabled = !available;
            btn.innerHTML = `
                <div class="option_img">${bikeSvg(m.type)}</div>
                <div class="option_main">
                    <span class="option_name">${esc(m.name)}</span>
                    <span class="option_meta">${esc(m.note)}</span>
                    <span class="option_note">${left > 0 ? `${left} available here` : mine ? 'Currently rented by you' : 'Sold out'}</span>
                    <span class="option_tags">
                        ${mine ? '<span class="tag tag_mine">Active ride</span>' : ''}
                        ${left > 0 && m.price === cheapest && inStock.length > 1 ? '<span class="tag tag_cheap">Best value</span>' : ''}
                    </span>
                </div>
                <div class="option_price">
                    <strong>${money(m.price)}/h</strong>
                    <small>${money(m.dayPrice)}/day cap</small>
                </div>`;
            btn.addEventListener('click', () => { selectedModel = m.id; renderSheet(); });
            li.appendChild(btn);
            list.appendChild(li);
        });

        updateRentBtn();
    }

    function updateRentBtn() {
        const m = modelById(selectedModel);
        const mineHere = rental && rental.stationId === current.id && rental.modelId === selectedModel;
        const mineElsewhere = rental && !mineHere;

        rentBtn.classList.toggle('is_unrent', !!mineHere);
        rentBtn.disabled = false;
        returnHereBtn.hidden = true;

        if (mineHere) {
            rentBtn.textContent = `Return ${m ? m.name : 'bike'} here`;
        } else if (mineElsewhere) {
            const activeModel = modelById(rental.modelId);
            rentBtn.textContent = 'Finish your current ride to rent another';
            rentBtn.disabled = true;
            returnHereBtn.hidden = false;
            returnHereBtn.textContent = `Drop off your ${activeModel ? activeModel.name : 'bike'} at ${current.name}`;
        } else if (!m || current.stock[m.id] === 0) {
            rentBtn.textContent = 'Select an available bike';
            rentBtn.disabled = true;
        } else {
            rentBtn.textContent = `Start ride · ${m.name} (${money(m.price)}/h)`;
        }
    }

    rentBtn.addEventListener('click', () => {
        const mineHere = rental && rental.stationId === current.id && rental.modelId === selectedModel;
        if (mineHere) {
            returnBikeAt(current);
            return;
        }
        if (!rental && selectedModel && current.stock[selectedModel] > 0) {
            const m = modelById(selectedModel);
            current.stock[selectedModel]--;
            rental = {
                stationId: current.id,
                stationName: current.name,
                city: current.city,
                modelId: selectedModel,
                startedAt: Date.now()
            };
            save('rideloop_rental', rental);
            syncRentalHud();
            renderHead();
            renderSheet();
            refreshPins();
            applyFilters();
            showToast(`Unlocked ${m.name} at ${current.name}. Enjoy your ride!`);
        }
    });

    returnHereBtn.addEventListener('click', () => {
        if (!rental || !current) return;
        returnBikeAt(current);
    });

    /* Reviews tab */
    function renderReviews(msg) {
        const r = reviewsOf(current), mine = userReviews[current.id], a = avg(current);
        const bars = [5, 4, 3, 2, 1].map(n => {
            const c = r.filter(x => x.stars === n).length;
            return `<div class="bar_row"><span>${n}★</span><div class="bar"><i style="width:${(c / r.length) * 100}%"></i></div><span>${c}</span></div>`;
        }).join('');

        reviewPane.innerHTML = `
            <div class="rating_sum">
                <div class="rating_big">${a.toFixed(1)}<span class="stars" style="font-size:16px">${starsText(a)}</span><small>${r.length} reviews</small></div>
                <div class="bars">${bars}</div>
            </div>

            <div class="review_form">
                <h3>${mine ? 'Edit your review' : 'Rate this station'}</h3>
                <div class="star_input">${[1, 2, 3, 4, 5].map(n =>
                    `<button type="button" data-n="${n}" class="${n <= draft ? 'is_on' : ''}" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('')}</div>
                <textarea id="reviewText" maxlength="300" rows="3" placeholder="Share your experience (optional)">${esc(mine ? mine.text : '')}</textarea>
                <div class="form_row">
                    <button type="button" class="f_done" id="reviewSend">${mine ? 'Update review' : 'Post review'}</button>
                    ${mine ? '<button type="button" class="link_btn" id="reviewDel">Delete</button>' : ''}
                </div>
                <p class="form_msg" id="reviewMsg" role="status">${msg || ''}</p>
            </div>

            <ul class="review_list">${r.map(x => `
                <li class="review_item">
                    <div class="review_top"><strong>${esc(x.name)}</strong><span class="stars">${starsText(x.stars)}</span></div>
                    ${x.text ? `<p>${esc(x.text)}</p>` : ''}
                    <small>${esc(x.date)}</small>
                </li>`).join('')}</ul>`;
    }

    reviewPane.addEventListener('click', e => {
        const star = e.target.closest('[data-n]');
        if (star) {
            draft = +star.dataset.n;
            reviewPane.querySelectorAll('[data-n]').forEach(b => b.classList.toggle('is_on', +b.dataset.n <= draft));
            return;
        }
        if (e.target.id === 'reviewSend') {
            if (!draft) {
                $('reviewMsg').textContent = 'Choose 1–5 stars first.';
                return;
            }
            userReviews[current.id] = {
                stars: draft,
                text: $('reviewText').value.trim(),
                date: new Date().toISOString().slice(0, 10)
            };
            save('rideloop_reviews', userReviews);
            afterReviewChange('Saved. Thanks for your feedback!');
        }
        if (e.target.id === 'reviewDel') {
            delete userReviews[current.id];
            draft = 0;
            save('rideloop_reviews', userReviews);
            afterReviewChange('Review deleted.');
        }
    });

    function afterReviewChange(msg) {
        refreshPins();
        renderHead();
        renderReviews(msg);
        applyFilters();
    }

    /* ---------- CLOSE HANDLERS ---------- */
    ['sheetClose', 'sheetHandle'].forEach(id => $(id).addEventListener('click', closeSheet));
    backdrop.addEventListener('click', closeSheet);
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        if (sidebar && sidebar.classList.contains('is_open')) setSidebarOpen(false);
        else if (!panel.hidden) setPanel(false);
        else if (sheet.classList.contains('is_open')) closeSheet();
    });

    /* ---------- INIT + DEEP LINK PARAMS ---------- */
    const params = new URLSearchParams(location.search);
    const wantedType = params.get('type');
    if (wantedType && ['city', 'mountain', 'electric'].includes(wantedType)) {
        F.type = wantedType;
    }

    syncFilterUI();
    renderCityChips();
    refreshPins();
    applyFilters();
    syncRentalHud();

    const wantedCity = params.get('city');
    if (wantedCity) {
        goToCity(wantedCity, true);
    }
});

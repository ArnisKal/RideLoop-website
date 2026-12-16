document.addEventListener('DOMContentLoaded', () => {
    /* ---------- DATA ---------- */
    const CITIES = [
        ['Riga', 'Latvia', 56.9496, 24.1052, [['Old Town', 0.003, 0.002], ['Central Station', -0.004, 0.006], ['Mežaparks', 0.045, 0.02], ['Āgenskalns', -0.012, -0.03]]],
        ['Tallinn', 'Estonia', 59.4370, 24.7536, [['Old Town', 0.002, 0.003], ['Kalamaja', 0.012, -0.012], ['Telliskivi', 0.006, -0.02], ['Kadriorg', 0.004, 0.035]]],
        ['Vilnius', 'Lithuania', 54.6872, 25.2797, [['Cathedral Square', 0.003, 0.0], ['Užupis', 0.0, 0.02], ['Gediminas Ave', 0.006, -0.015], ['Žvėrynas', 0.01, -0.04]]],
        ['Warsaw', 'Poland', 52.2297, 21.0122, [['Palace of Culture', 0.0, 0.0], ['Old Town', 0.02, 0.007], ['Łazienki Park', -0.015, 0.02], ['Praga', 0.008, 0.045]]],
        ['Berlin', 'Germany', 52.5200, 13.4050, [['Alexanderplatz', 0.0, 0.0], ['Brandenburg Gate', -0.003, -0.07], ['Kreuzberg', -0.04, 0.0], ['Tempelhofer Feld', -0.065, 0.03]]],
        ['Stockholm', 'Sweden', 59.3293, 18.0686, [['Gamla Stan', -0.003, 0.002], ['Södermalm', -0.02, 0.0], ['Djurgården', 0.0, 0.06], ['Vasastan', 0.02, -0.01]]],
        ['Helsinki', 'Finland', 60.1699, 24.9384, [['Central Station', 0.002, 0.0], ['Kallio', 0.012, 0.01], ['Suomenlinna Ferry', -0.008, 0.01], ['Töölö Bay', 0.01, -0.02]]],
        ['Prague', 'Czechia', 50.0755, 14.4378, [['Old Town Square', 0.003, 0.003], ['Charles Bridge', 0.005, -0.012], ['Vyšehrad', -0.03, 0.0], ['Letná Park', 0.02, -0.01]]]
    ];
    const MODELS = [
        { id: 'c1', type: 'city',     name: 'Urban Classic', note: '7 speeds · basket',       price: 3 },
        { id: 'c2', type: 'city',     name: 'Urban Light',   note: 'Lightweight frame',       price: 2.5 },
        { id: 'm1', type: 'mountain', name: 'Trail Pro',     note: '21 speeds · suspension',  price: 4 },
        { id: 'e1', type: 'electric', name: 'Volt City',     note: 'Range up to 70 km',       price: 6 },
        { id: 'e2', type: 'electric', name: 'Volt Cargo',    note: 'Rear rack · range 60 km', price: 7 }
    ];
    const TYPES = [['all', 'All'], ['city', 'City'], ['mountain', 'Mountain'], ['electric', 'Electric']];

    // placeholder reviews so every station starts with some ratings (replace with a database later)
    const SEED = [
        ['Anna',  'Great location, bikes were clean and ready.'],
        ['Marek', 'Easy to pick up, the brakes worked well.'],
        ['Lena',  'Busy at weekends, but returning was quick.'],
        ['Jonas', 'Nice station, a few more bikes would be good.']
    ];

    const stations = [];
    CITIES.forEach((c, ci) => c[4].forEach((s, si) => {
        const st = { id: `${ci}-${si}`, city: c[0], name: s[0], lat: c[2] + s[1], lng: c[3] + s[2], stock: {} };
        MODELS.forEach((m, mi) => { st.stock[m.id] = (ci * 7 + si * 5 + mi * 3) % 6; });
        st.seed = [0, 1].map(i => {
            const k = (ci * 3 + si * 2 + i) % SEED.length;
            return { name: SEED[k][0], text: SEED[k][1], stars: 3 + (ci + si + i) % 3, date: '2026-11-20' };
        });
        stations.push(st);
    }));

    /* ---------- HELPERS + STORAGE ---------- */
    const $ = id => document.getElementById(id);
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
    const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    const money = n => '€' + n.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
    const total = st => MODELS.reduce((n, m) => n + st.stock[m.id], 0);
    const starsText = n => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));

    let rental = load('rideloop_rental', null);
    let favs = load('rideloop_favs', []);
    let userReviews = load('rideloop_reviews', {});   // { stationId: {stars, text, date} }

    const reviewsOf = st => userReviews[st.id] ? [Object.assign({ name: 'You' }, userReviews[st.id]), ...st.seed] : st.seed;
    const avg = st => { const r = reviewsOf(st); return r.reduce((n, x) => n + x.stars, 0) / r.length; };

    /* ---------- MAP ---------- */
    const map = L.map('map', { zoomControl: false }).setView([56.9496, 24.1052], 12);
    L.control.zoom({ position: 'bottomleft' }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    const markers = {};
    const tip = st => `${st.name} · ★ ${avg(st).toFixed(1)}`;
    
   function pinIcon(st) {
    const mine = rental && rental.stationId === st.id;
    const cls = mine ? 'is_mine' : total(st) === 0 ? 'is_empty' : '';
    const from = Math.min(...MODELS.map(m => m.price));
    return L.divIcon({
        className: '',
        html: `<div class="pin ${cls}"><span>${mine ? '★' : total(st)}</span></div>
               <div class="pill ${cls}">
                   <span class="pill_ic">🚲</span>
                   <span class="pill_t"><b>${mine ? 'Your bike' : total(st) + ' bikes'}</b><small>from ${money(from)} / h</small></span>
               </div>`,
        iconSize: [30, 30], iconAnchor: [15, 30]
    });
}
    stations.forEach(st => {
        markers[st.id] = L.marker([st.lat, st.lng], { icon: pinIcon(st), title: st.name })
            .bindTooltip(tip(st), { direction: 'top', offset: [0, -34] })
            .on('click', () => openSheet(st));
    });
    const refreshPins = () => stations.forEach(st => markers[st.id].setIcon(pinIcon(st)));

    /* ---------- FILTERS ---------- */
    const F0 = { type: 'all', price: 8, rating: 0, avail: false, favs: false };
    let F = Object.assign({}, F0);

    const modelOk = m => (F.type === 'all' || m.type === F.type) && m.price <= F.price;
    const stationOk = st =>
        (rental && rental.stationId === st.id) ||
        (MODELS.some(m => modelOk(m) && (!F.avail || st.stock[m.id] > 0)) &&
         avg(st) >= F.rating &&
         (!F.favs || favs.includes(st.id)));

    function applyFilters() {
        let n = 0;
        stations.forEach(st => {
            if (stationOk(st)) { n++; if (!map.hasLayer(markers[st.id])) markers[st.id].addTo(map); }
            else map.removeLayer(markers[st.id]);
        });
        $('fResult').textContent = n;
        const active = Number(F.type !== 'all') + Number(F.price < 8) + Number(F.rating > 0) + Number(F.avail) + Number(F.favs);
        $('filterCount').textContent = active;
        $('filterCount').hidden = active === 0;
    }

    const fType = $('fType'), fPrice = $('fPrice'), fRating = $('fRating'),
          fAvail = $('fAvail'), fFavs = $('fFavs'), panel = $('filterPanel'), filterBtn = $('filterBtn');

    TYPES.forEach(([k, l]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'chip'; b.dataset.type = k; b.textContent = l;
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
        const b = e.target.closest('button'); if (!b) return;
        F.type = b.dataset.type; syncFilterUI(); applyFilters();
    });
    fPrice.addEventListener('input', () => { F.price = +fPrice.value; syncFilterUI(); applyFilters(); });
    fRating.addEventListener('change', () => { F.rating = +fRating.value; applyFilters(); });
    fAvail.addEventListener('change', () => { F.avail = fAvail.checked; applyFilters(); });
    fFavs.addEventListener('change', () => { F.favs = fFavs.checked; applyFilters(); });
    $('filterReset').addEventListener('click', () => { F = Object.assign({}, F0); syncFilterUI(); applyFilters(); });

    function setPanel(open) { panel.hidden = !open; filterBtn.setAttribute('aria-expanded', open); }
    filterBtn.addEventListener('click', () => setPanel(panel.hidden));
    $('filterDone').addEventListener('click', () => setPanel(false));
    document.addEventListener('click', e => {
        if (!panel.hidden && !panel.contains(e.target) && !filterBtn.contains(e.target)) setPanel(false);
    });

    /* ---------- CITY CHIPS ---------- */
    let activeCity = 'Riga';
    const cityChips = $('cityChips');
    function renderCityChips() {
        cityChips.innerHTML = '';
        CITIES.forEach(c => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'city_chip' + (c[0] === activeCity ? ' is_active' : '');
            b.textContent = c[0];
            b.addEventListener('click', () => goToCity(c[0]));
            cityChips.appendChild(b);
        });
    }
    function goToCity(name) {
        const c = CITIES.find(x => x[0] === name); if (!c) return;
        activeCity = name; renderCityChips();
        map.flyTo([c[2], c[3]], 13, { duration: 1.2 });
    }

    /* ---------- FIND ME ---------- */
    let meMarker = null;
    $('locateBtn').addEventListener('click', () => {
        if (!navigator.geolocation) return alert('Geolocation is not supported by your browser.');
        navigator.geolocation.getCurrentPosition(pos => {
            const { latitude: lat, longitude: lng } = pos.coords;
            if (meMarker) map.removeLayer(meMarker);
            meMarker = L.circleMarker([lat, lng], { radius: 9, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }).addTo(map);
            map.flyTo([lat, lng], 14);
        }, () => alert('Could not get your location.'));
    });

    /* ---------- SHEET ---------- */
    const sheet = $('sheet'), backdrop = $('sheetBackdrop'), chips = $('chips'),
          list = $('optionList'), rentBtn = $('sheetRent'), reviewPane = $('reviewPane');
    let current = null, activeType = 'all', selectedModel = null, draft = 0;

    const bikeSvg = type => `<svg class="bike_icon is_${type}" width="72" height="44" viewBox="0 0 72 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="14" cy="30" r="10"/><circle cx="58" cy="30" r="10"/>
        <path d="M14 30 28 12h16l14 18M28 12l8 18h-22M44 12l-3-6h-6"/>${type === 'electric' ? '<path d="M33 22l-4 6h6l-3 6" stroke-width="2.5"/>' : ''}</svg>`;

    function openSheet(st) {
        current = st;
        activeType = F.type;
        draft = userReviews[st.id] ? userReviews[st.id].stars : 0;
        selectedModel = (rental && rental.stationId === st.id)
            ? rental.modelId
            : (MODELS.find(m => st.stock[m.id] > 0 && modelOk(m)) || {}).id || null;
        renderHead();
        setTab('bikes');
        sheet.classList.add('is_open'); backdrop.classList.add('is_open');
        sheet.setAttribute('aria-hidden', 'false');
        $('sheetClose').focus();
    }
    function closeSheet() {
        sheet.classList.remove('is_open'); backdrop.classList.remove('is_open');
        sheet.setAttribute('aria-hidden', 'true');
    }

    function renderHead() {
        const r = reviewsOf(current);
        $('sheetTitle').textContent = current.name;
        $('sheetSub').textContent = `${current.city} · ${total(current)} bikes · ★ ${avg(current).toFixed(1)} (${r.length})`;
        $('tabReviews').textContent = `Reviews (${r.length})`;
        const on = favs.includes(current.id), b = $('favBtn');
        b.textContent = on ? '♥' : '♡';
        b.classList.toggle('is_on', on);
        b.setAttribute('aria-pressed', on);
        b.setAttribute('aria-label', on ? 'Remove from favorites' : 'Add to favorites');
    }

    function setTab(t) {
        const bikes = t === 'bikes';
        $('tabBikes').classList.toggle('is_active', bikes);
        $('tabReviews').classList.toggle('is_active', !bikes);
        $('tabBikes').setAttribute('aria-selected', bikes);
        $('tabReviews').setAttribute('aria-selected', !bikes);
        chips.hidden = !bikes; list.hidden = !bikes; $('sheetFooter').hidden = !bikes;
        reviewPane.hidden = bikes;
        if (bikes) renderSheet(); else renderReviews();
    }
    $('tabBikes').addEventListener('click', () => setTab('bikes'));
    $('tabReviews').addEventListener('click', () => setTab('reviews'));

    $('favBtn').addEventListener('click', () => {
        favs = favs.includes(current.id) ? favs.filter(x => x !== current.id) : [...favs, current.id];
        save('rideloop_favs', favs);
        renderHead(); applyFilters();
    });

    /* bikes tab */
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
        if (!models.length) list.innerHTML = '<li class="option_note" style="padding:16px">No bikes match your price filter.</li>';

        models.forEach(m => {
            const left = current.stock[m.id];
            const mine = rental && rental.stationId === current.id && rental.modelId === m.id;
            const available = left > 0 || mine;
            const li = document.createElement('li');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'option' + (m.id === selectedModel ? ' is_selected' : '');
            btn.disabled = !available;
            btn.style.opacity = available ? '' : '.45';
            btn.innerHTML = `
                <div class="option_img">${bikeSvg(m.type)}</div>
                <div class="option_main">
                    <span class="option_name">${m.name}</span>
                    <span class="option_meta">${m.note}</span>
                    <span class="option_note">${left > 0 ? left + ' left here' : 'Sold out'}</span>
                    <span class="option_tags">
                        ${mine ? '<span class="tag tag_mine">Yours</span>' : ''}
                        ${left > 0 && m.price === cheapest && inStock.length > 1 ? '<span class="tag tag_cheap">Cheapest</span>' : ''}
                    </span>
                </div>
                <div class="option_price"><strong>${money(m.price)}</strong><small>per hour</small></div>`;
            btn.addEventListener('click', () => { selectedModel = m.id; renderSheet(); });
            li.appendChild(btn);
            list.appendChild(li);
        });
        updateRentBtn();
    }

    function updateRentBtn() {
        const m = MODELS.find(x => x.id === selectedModel);
        const mine = rental && rental.stationId === current.id && rental.modelId === selectedModel;
        rentBtn.classList.toggle('is_unrent', !!mine);
        rentBtn.disabled = false;
        if (mine) rentBtn.textContent = 'Return bike';
        else if (rental) { rentBtn.textContent = 'Return your current bike first'; rentBtn.disabled = true; }
        else if (!m || current.stock[m.id] === 0) { rentBtn.textContent = 'Not available'; rentBtn.disabled = true; }
        else rentBtn.textContent = `Rent ${m.name} · ${money(m.price)}/h`;
    }

    rentBtn.addEventListener('click', () => {
        const mine = rental && rental.stationId === current.id && rental.modelId === selectedModel;
        if (mine) { current.stock[selectedModel]++; rental = null; }
        else if (!rental && current.stock[selectedModel] > 0) {
            current.stock[selectedModel]--;
            rental = { stationId: current.id, modelId: selectedModel };
        }
        save('rideloop_rental', rental);
        renderHead(); renderSheet(); refreshPins(); applyFilters();
    });

    /* reviews tab */
    function renderReviews(msg) {
        const r = reviewsOf(current), mine = userReviews[current.id], a = avg(current);
        const bars = [5, 4, 3, 2, 1].map(n => {
            const c = r.filter(x => x.stars === n).length;
            return `<div class="bar_row"><span>${n}★</span><div class="bar"><i style="width:${c / r.length * 100}%"></i></div><span>${c}</span></div>`;
        }).join('');

        reviewPane.innerHTML = `
            <div class="rating_sum">
                <div class="rating_big">${a.toFixed(1)}<span class="stars" style="font-size:16px">${starsText(a)}</span><small>${r.length} reviews</small></div>
                <div class="bars">${bars}</div>
            </div>

            <div class="review_form">
                <h3>${mine ? 'Your review' : 'Rate this station'}</h3>
                <div class="star_input">${[1, 2, 3, 4, 5].map(n =>
                    `<button type="button" data-n="${n}" class="${n <= draft ? 'is_on' : ''}" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('')}</div>
                <textarea id="reviewText" maxlength="300" rows="3" placeholder="Write a comment (optional)">${esc(mine ? mine.text : '')}</textarea>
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
            if (!draft) { $('reviewMsg').textContent = 'Choose 1–5 stars first.'; return; }
            userReviews[current.id] = {
                stars: draft,
                text: $('reviewText').value.trim(),
                date: new Date().toISOString().slice(0, 10)
            };
            save('rideloop_reviews', userReviews);
            afterReviewChange('Saved. Thanks for your review!');
        }
        if (e.target.id === 'reviewDel') {
            delete userReviews[current.id]; draft = 0;
            save('rideloop_reviews', userReviews);
            afterReviewChange('Review deleted.');
        }
    });
    function afterReviewChange(msg) {
        markers[current.id].setTooltipContent(tip(current));
        renderHead(); renderReviews(msg); applyFilters();
    }

    /* ---------- CLOSE ---------- */
    ['sheetClose', 'sheetHandle'].forEach(id => $(id).addEventListener('click', closeSheet));
    backdrop.addEventListener('click', closeSheet);
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        if (!panel.hidden) setPanel(false);
        else if (sheet.classList.contains('is_open')) closeSheet();
    });

    /* ---------- INIT ---------- */
    syncFilterUI();
    renderCityChips();
    refreshPins();
    applyFilters();

    const wanted = new URLSearchParams(location.search).get('city');
    if (wanted) goToCity(wanted);
});


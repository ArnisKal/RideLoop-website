/* ==========================================================================
   RideLoop — Theme, Region/Language (i18n), Navigation Drawer & Home Widgets
   ========================================================================== */

(function initThemeEarly() {
    var theme = 'light';
    try {
        var stored = localStorage.getItem('rideloop_theme');
        if (stored === 'dark' || stored === 'light') {
            theme = stored;
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            theme = 'dark';
        }
    } catch (e) {}
    document.documentElement.setAttribute('data-theme', theme);
})();

/* ---------- Dark-Mode Snowfall (Subtle, Tab-Aware, Reduced-Motion Safe) ---------- */
(function initThemeAndSnow() {
    var snowCanvas = null;
    var snowCtx = null;
    var flakes = [];
    var snowRunning = false;
    var rafId = null;

    function makeFlake(randomY) {
        return {
            x: Math.random() * window.innerWidth,
            y: randomY ? Math.random() * window.innerHeight : -6,
            size: Math.random() * 2.1 + 0.9,
            speed: Math.random() * 0.85 + 0.4,
            drift: Math.random() * Math.PI * 2,
            alpha: Math.random() * 0.45 + 0.2
        };
    }

    function resizeSnow() {
        if (!snowCanvas) return;
        snowCanvas.width = window.innerWidth;
        snowCanvas.height = window.innerHeight;
    }

    function drawSnow() {
        if (!snowRunning) return;
        if (document.hidden) {
            rafId = requestAnimationFrame(drawSnow);
            return;
        }

        snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);

        for (var i = 0; i < flakes.length; i++) {
            var f = flakes[i];
            f.y += f.speed;
            f.drift += 0.015;
            f.x += Math.sin(f.drift) * 0.45;

            if (f.y > snowCanvas.height + 6) {
                flakes[i] = makeFlake(false);
                continue;
            }

            snowCtx.fillStyle = 'rgba(220, 245, 234, ' + f.alpha + ')';
            snowCtx.beginPath();
            snowCtx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
            snowCtx.fill();
        }

        rafId = requestAnimationFrame(drawSnow);
    }

    function startSnow() {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (snowRunning) return;

        if (!snowCanvas) {
            snowCanvas = document.createElement('canvas');
            snowCanvas.className = 'snow';
            snowCanvas.setAttribute('aria-hidden', 'true');
            document.body.appendChild(snowCanvas);
            snowCtx = snowCanvas.getContext('2d');

            var count = window.innerWidth < 640 ? 45 : 90;
            for (var i = 0; i < count; i++) {
                flakes.push(makeFlake(true));
            }
            window.addEventListener('resize', resizeSnow, { passive: true });
        }

        resizeSnow();
        snowCanvas.style.display = 'block';
        snowRunning = true;
        drawSnow();
    }

    function stopSnow() {
        snowRunning = false;
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        if (snowCanvas) {
            snowCanvas.style.display = 'none';
        }
    }

    function syncThemeButtons(theme) {
        var buttons = document.querySelectorAll('[data-theme-toggle]');
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].setAttribute('aria-pressed', String(theme === 'dark'));
            buttons[i].setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        }
    }

    window.rideLoopSetTheme = function setTheme(newTheme) {
        document.documentElement.setAttribute('data-theme', newTheme);
        try {
            localStorage.setItem('rideloop_theme', newTheme);
        } catch (e) {}
        syncThemeButtons(newTheme);
        if (newTheme === 'dark') {
            startSnow();
        } else {
            stopSnow();
        }
        document.dispatchEvent(new CustomEvent('rideloop:themechange', { detail: { theme: newTheme } }));
    };

    document.addEventListener('DOMContentLoaded', function () {
        var current = document.documentElement.getAttribute('data-theme') || 'light';
        syncThemeButtons(current);

        var buttons = document.querySelectorAll('[data-theme-toggle]');
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].addEventListener('click', function () {
                var now = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                window.rideLoopSetTheme(now);
            });
        }

        if (current === 'dark') {
            startSnow();
        }
    });
})();

/* ---------- Region / Language Modal, i18n, Drawer, User Menu & Home Widgets ---------- */
document.addEventListener('DOMContentLoaded', () => {
    const REGIONS = [
        ['lv', 'Latvia',    'Latvija',     [['lv', 'Latviešu'], ['en', 'English']]],
        ['un', 'Global',    'Global',      [['en', 'English']]],
        ['ee', 'Estonia',   'Eesti',       [['et', 'Eesti'], ['en', 'English']]],
        ['lt', 'Lithuania', 'Lietuva',     [['lt', 'Lietuvių'], ['en', 'English']]],
        ['pl', 'Poland',    'Polska',      [['pl', 'Polski'], ['en', 'English']]],
        ['de', 'Germany',   'Deutschland', [['de', 'Deutsch'], ['en', 'English']]],
        ['be', 'Belgium',   'België',      [['nl', 'Nederlands'], ['fr', 'Français'], ['en', 'English']]],
        ['cz', 'Czechia',   'Česko',       [['cs', 'Čeština'], ['en', 'English']]],
        ['dk', 'Denmark',   'Danmark',     [['da', 'Dansk'], ['en', 'English']]],
        ['se', 'Sweden',    'Sverige',     [['sv', 'Svenska'], ['en', 'English']]],
        ['fi', 'Finland',   'Suomi',       [['fi', 'Suomi'], ['en', 'English']]]
    ];

    const I18N = {
        en: {
            nav_map: 'Find a bike',
            nav_how: 'How it works',
            nav_pricing: 'Pricing',
            nav_cities: 'Cities',
            nav_login: 'Log in',
            nav_register: 'Sign up',
            hero_eyebrow: '8 European cities · 32 live stations · 24/7 unlock',
            hero_title_1: 'Rent a bike anywhere',
            hero_title_2: 'around the city',
            hero_lead: 'Unlock city, mountain, and electric bikes in seconds. Ride freely across Europe and drop off at any RideLoop station.',
            hero_cta_map: 'Find a bike near me',
            hero_cta_pricing: 'See pricing',
            hero_jump: 'Jump to city:',
            stat_cities: 'European cities',
            stat_stations: 'Active stations',
            stat_access: 'Instant unlock',
            stat_from: 'Starting rate',
            why_eyebrow: 'Why RideLoop',
            why_title: 'Built for effortless everyday rides',
            why_lead: 'Whether you are commuting across town or exploring a new European capital, RideLoop gets you rolling fast.',
            card_stations_t: 'Stations everywhere',
            card_stations_p: 'Pick up and drop off bikes across central squares, parks, and transit hubs in 8 major cities.',
            card_bikes_t: 'Bikes for every route',
            card_bikes_p: 'Choose agile city cruisers, trail-ready mountain bikes, or long-range electric bikes up to 70 km.',
            card_prices_t: 'Clear, fair pricing',
            card_prices_p: 'Pay strictly per hour with automatic daily caps. Zero unlocking traps and zero hidden fees.',
            how_eyebrow: 'How it works',
            how_title: 'From tap to riding in under a minute',
            step1_t: 'Find a nearby station',
            step1_p: 'Open the live map, filter by bike type or price, and inspect real-time availability and rider ratings.',
            step2_t: 'Pick your bike & go',
            step2_p: 'Select your preferred model right in the station sheet and start your ride immediately.',
            step3_t: 'Return at any station',
            step3_p: 'Park at your original hub or drop off at any other RideLoop station when your trip is done.',
            pricing_eyebrow: 'Fleet & Rates',
            pricing_title: 'Simple pricing for every ride',
            pricing_lead: 'Every bike includes an integrated lock, lights, and full city station drop-off access.',
            bill_hourly: 'Pay hourly',
            bill_daily: 'Daily pass',
            cities_eyebrow: 'Coverage',
            cities_title: 'Explore RideLoop cities',
            cities_lead: 'Select any city to jump straight to its live stations and bike inventory.',
            cta_title: 'Ready to ride today?',
            cta_lead: 'Open the interactive map to reserve your bike or create a free RideLoop account in seconds.',
            cta_open_map: 'Open live map',
            cta_account: 'Create free account'
        },
        lv: {
            nav_map: 'Atrast velo',
            nav_how: 'Kā tas strādā',
            nav_pricing: 'Cenas',
            nav_cities: 'Pilsētas',
            nav_login: 'Ieiet',
            nav_register: 'Reģistrēties',
            hero_eyebrow: '8 Eiropas pilsētas · 32 stacijas · 24/7 piekļuve',
            hero_title_1: 'Nomā velosipēdu jebkur',
            hero_title_2: 'savā pilsētā',
            hero_lead: 'Atbloķē pilsētas, kalnu un elektro velosipēdus dažu sekunžu laikā. Brauc brīvi un atstāj velo jebkurā RideLoop stacijā.',
            hero_cta_map: 'Atrast tuvāko velo',
            hero_cta_pricing: 'Skatīt cenas',
            hero_jump: 'Izvēlies pilsētu:',
            stat_cities: 'Eiropas pilsētas',
            stat_stations: 'Aktīvas stacijas',
            stat_access: 'Tūlītēja piekļuve',
            stat_from: 'Cena no',
            why_eyebrow: 'Kāpēc RideLoop',
            why_title: 'Radīts ērtiem ikdienas braucieniem',
            why_lead: 'Neatkarīgi no tā, vai dodies uz darbu vai iepazīsti jaunu pilsētu, RideLoop ļauj uzsākt braucienu ātri.',
            card_stations_t: 'Stacijas visur',
            card_stations_p: 'Paņem un atstāj velosipēdu centrālajos laukumos, parkos un transporta mezglos 8 pilsētās.',
            card_bikes_t: 'Velo jebkuram maršrutam',
            card_bikes_p: 'Izvēlies vieglus pilsētas, kalnu vai elektro velosipēdus ar nobraukumu līdz pat 70 km.',
            card_prices_t: 'Godīgas cenas',
            card_prices_p: 'Maksā tikai par stundām vai izvēlies dienas biļeti — bez slēptām komisijām.',
            how_eyebrow: 'Kā tas strādā',
            how_title: 'No klikšķa līdz braucienam mazāk nekā minūtē',
            step1_t: 'Atrodi tuvāko staciju',
            step1_p: 'Atver karti, filtrē pēc velo tipa vai cenas un apskati pieejamos velosipēdus un atsauksmes.',
            step2_t: 'Izvēlies velo un brauc',
            step2_p: 'Izvēlies vēlamo modeli stacijas panelī un uzsāc braucienu uzreiz.',
            step3_t: 'Atdod jebkurā stacijā',
            step3_p: 'Novieto velosipēdu sākuma vai jebkurā citā RideLoop stacijā, kad brauciens galā.',
            pricing_eyebrow: 'Flote un cenas',
            pricing_title: 'Caurspīdīgas cenas katram braucienam',
            pricing_lead: 'Katrā velosipēdā iekļauta slēdzene, gaismas un iespēja atstāt to jebkurā stacijā.',
            bill_hourly: 'Stundas maksa',
            bill_daily: 'Dienas biļete',
            cities_eyebrow: 'Pārklājums',
            cities_title: 'Izpēti RideLoop pilsētas',
            cities_lead: 'Izvēlies pilsētu, lai uzreiz redzētu stacijas un pieejamos velosipēdus.',
            cta_title: 'Gatavs braukt jau šodien?',
            cta_lead: 'Atver interaktīvo karti un rezervē velosipēdu vai izveido bezmaksas kontu.',
            cta_open_map: 'Atvērt karti',
            cta_account: 'Izveidot kontu'
        },
        de: {
            nav_map: 'Fahrrad finden',
            nav_how: 'So funktioniert’s',
            nav_pricing: 'Preise',
            nav_cities: 'Städte',
            nav_login: 'Anmelden',
            nav_register: 'Registrieren',
            hero_cta_map: 'Fahrrad finden',
            hero_cta_pricing: 'Preise ansehen',
            cta_open_map: 'Karte öffnen'
        },
        et: {
            nav_map: 'Leia ratas',
            nav_how: 'Kuidas toimib',
            nav_pricing: 'Hinnad',
            nav_cities: 'Linnad',
            nav_login: 'Logi sisse',
            nav_register: 'Registreeru',
            hero_cta_map: 'Leia lähim ratas',
            hero_cta_pricing: 'Vaata hindu'
        },
        lt: {
            nav_map: 'Rasti dviratį',
            nav_how: 'Kaip tai veikia',
            nav_pricing: 'Kainos',
            nav_cities: 'Miestai',
            nav_login: 'Prisijungti',
            nav_register: 'Registruotis',
            hero_cta_map: 'Rasti dviratį',
            hero_cta_pricing: 'Žiūrėti kainas'
        },
        pl: {
            nav_map: 'Znajdź rower',
            nav_how: 'Jak to działa',
            nav_pricing: 'Cennik',
            nav_cities: 'Miasta',
            nav_login: 'Zaloguj się',
            nav_register: 'Rejestracja',
            hero_cta_map: 'Znajdź rower',
            hero_cta_pricing: 'Zobacz cennik'
        }
    };

    const $ = id => document.getElementById(id);

    const flagUrl = code => code === 'un'
        ? 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="26"><rect width="40" height="26" rx="3" fill="#059669"/><circle cx="20" cy="13" r="8" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M12 13h16M20 5c-4 4-4 12 0 16M20 5c4 4 4 12 0 16" stroke="#fff" stroke-width="1.6" fill="none"/></svg>')
        : `https://flagcdn.com/w80/${code}.png`;

    let saved = { region: 'lv', lang: 'en' };
    try {
        const parsed = JSON.parse(localStorage.getItem('rideloop_region'));
        if (parsed && parsed.region && parsed.lang) saved = parsed;
    } catch (e) {}

    function applyTranslations(lang) {
        const dict = Object.assign({}, I18N.en, I18N[lang] || {});
        document.documentElement.lang = lang;
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (dict[key]) el.textContent = dict[key];
        });
    }

    const langBtn = $('langBtn');
    const regionModal = $('regionModal');
    const regionBackdrop = $('regionBackdrop');
    const regionList = $('regionList');
    const regionSearch = $('regionSearch');

    function updateLangButton() {
        const flagEl = $('langFlag');
        const codeEl = $('langCode');
        if (flagEl) flagEl.src = flagUrl(saved.region);
        if (codeEl) codeEl.textContent = saved.lang.toUpperCase();
        applyTranslations(saved.lang);
    }

    function renderRegions(q = '') {
        if (!regionList) return;
        const term = q.trim().toLowerCase();
        const rows = REGIONS.filter(r =>
            !term ||
            r[1].toLowerCase().includes(term) ||
            r[2].toLowerCase().includes(term) ||
            r[3].some(([, label]) => label.toLowerCase().includes(term))
        );
        regionList.innerHTML = '';
        if (!rows.length) {
            regionList.innerHTML = '<p class="region_empty">No matching regions found</p>';
            return;
        }
        rows.forEach(([code, en, local, langs]) => {
            const row = document.createElement('div');
            row.className = 'region_row' + (code === saved.region ? ' is_current' : '');
            row.innerHTML = `
                <div class="region_name">
                    <img src="${flagUrl(code)}" alt="">
                    <div><strong>${local}</strong>${en !== local ? `<small>${en}</small>` : ''}</div>
                </div>
                <div class="region_langs"></div>`;
            const box = row.querySelector('.region_langs');
            langs.forEach(([lc, label]) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.textContent = label;
                if (code === saved.region && lc === saved.lang) b.classList.add('is_current');
                b.addEventListener('click', () => {
                    saved = { region: code, lang: lc };
                    try { localStorage.setItem('rideloop_region', JSON.stringify(saved)); } catch (e) {}
                    updateLangButton();
                    closeRegionModal();
                });
                box.appendChild(b);
            });
            regionList.appendChild(row);
        });
    }

    function openRegionModal() {
        if (!regionModal) return;
        if (regionSearch) regionSearch.value = '';
        renderRegions();
        regionModal.classList.add('is_open');
        if (regionBackdrop) regionBackdrop.classList.add('is_open');
        regionModal.setAttribute('aria-hidden', 'false');
        if (regionSearch) regionSearch.focus();
    }

    function closeRegionModal() {
        if (!regionModal) return;
        regionModal.classList.remove('is_open');
        if (regionBackdrop) regionBackdrop.classList.remove('is_open');
        regionModal.setAttribute('aria-hidden', 'true');
        if (langBtn) langBtn.focus();
    }

    if (langBtn && regionModal) {
        langBtn.addEventListener('click', openRegionModal);
        const closeBtn = $('regionClose');
        if (closeBtn) closeBtn.addEventListener('click', closeRegionModal);
        if (regionBackdrop) regionBackdrop.addEventListener('click', closeRegionModal);
        if (regionSearch) regionSearch.addEventListener('input', () => renderRegions(regionSearch.value));
    }

    updateLangButton();

    /* ---------- Mobile / Side Navigation Drawer ---------- */
    const menuBtn = $('menuBtn');
    const drawer = $('navDrawer');
    const drawerBackdrop = $('drawerBackdrop');
    const drawerClose = $('drawerClose');

    function openDrawer() {
        if (!drawer) return;
        drawer.classList.add('is_open');
        if (drawerBackdrop) drawerBackdrop.classList.add('is_open');
        drawer.setAttribute('aria-hidden', 'false');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
        if (drawerClose) drawerClose.focus();
    }

    function closeDrawer() {
        if (!drawer) return;
        drawer.classList.remove('is_open');
        if (drawerBackdrop) drawerBackdrop.classList.remove('is_open');
        drawer.setAttribute('aria-hidden', 'true');
        if (menuBtn) {
            menuBtn.setAttribute('aria-expanded', 'false');
            menuBtn.focus();
        }
    }

    if (menuBtn && drawer) {
        menuBtn.addEventListener('click', openDrawer);
        if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
        if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);
        drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDrawer));
    }

    /* ---------- User Dropdown Menu ---------- */
    const userMenuBtn = $('userMenuBtn');
    const userDropdown = $('userDropdown');
    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', e => {
            e.stopPropagation();
            const open = userDropdown.hidden;
            userDropdown.hidden = !open;
            userMenuBtn.setAttribute('aria-expanded', String(open));
        });
        document.addEventListener('click', e => {
            if (!userDropdown.hidden && !userDropdown.contains(e.target) && !userMenuBtn.contains(e.target)) {
                userDropdown.hidden = true;
                userMenuBtn.setAttribute('aria-expanded', 'false');
            }
        });
    }

    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        if (regionModal && regionModal.classList.contains('is_open')) closeRegionModal();
        if (drawer && drawer.classList.contains('is_open')) closeDrawer();
        if (userDropdown && !userDropdown.hidden) {
            userDropdown.hidden = true;
            if (userMenuBtn) userMenuBtn.setAttribute('aria-expanded', 'false');
        }
    });

    /* ---------- Homepage Billing Rate Toggle (Hourly / Daily) ---------- */
    const billingToggle = $('billingToggle');
    if (billingToggle) {
        const btns = billingToggle.querySelectorAll('button[data-rate]');
        btns.forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.rate;
                btns.forEach(b => {
                    const active = b.dataset.rate === mode;
                    b.classList.toggle('is_active', active);
                    b.setAttribute('aria-pressed', String(active));
                });
                document.querySelectorAll('[data-price-hour]').forEach(el => {
                    const priceEl = el.querySelector('strong');
                    const unitEl = el.querySelector('span');
                    if (mode === 'day') {
                        priceEl.textContent = el.dataset.priceDay;
                        unitEl.textContent = '/ day';
                    } else {
                        priceEl.textContent = el.dataset.priceHour;
                        unitEl.textContent = '/ hour';
                    }
                });
            });
        });
    }

    /* ---------- Active Ride Resume Banner (Homepage) ---------- */
    const activeRideBar = $('activeRideBar');
    if (activeRideBar) {
        try {
            const rental = JSON.parse(localStorage.getItem('rideloop_rental'));
            if (rental && rental.modelId) {
                const MODELS = {
                    c1: { name: 'Urban Classic', price: 3 },
                    c2: { name: 'Urban Light',   price: 2.5 },
                    m1: { name: 'Trail Pro',     price: 4 },
                    e1: { name: 'Volt City',     price: 6 },
                    e2: { name: 'Volt Cargo',    price: 7 }
                };
                const model = MODELS[rental.modelId] || { name: 'RideLoop Bike', price: 3 };
                const startedAt = rental.startedAt || Date.now();
                const bikeNameEl = $('activeRideBike');
                const timerEl = $('activeRideTimer');
                const mapLink = $('activeRideLink');
                if (bikeNameEl) {
                    bikeNameEl.textContent = rental.stationName
                        ? `${model.name} from ${rental.stationName}`
                        : model.name;
                }
                if (mapLink && rental.city) {
                    mapLink.href = 'rent.php?city=' + encodeURIComponent(rental.city);
                }
                const updateTimer = () => {
                    const secs = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
                    const hrs = Math.floor(secs / 3600);
                    const mins = Math.floor((secs % 3600) / 60);
                    const s = secs % 60;
                    const pad = n => String(n).padStart(2, '0');
                    const elapsed = hrs > 0 ? `${hrs}:${pad(mins)}:${pad(s)}` : `${pad(mins)}:${pad(s)}`;
                    const est = Math.max(model.price, Math.ceil(secs / 3600) * model.price);
                    if (timerEl) timerEl.textContent = `${elapsed} · est. €${est.toFixed(2).replace(/\.00$/, '')}`;
                };
                updateTimer();
                setInterval(updateTimer, 1000);
                activeRideBar.hidden = false;
            }
        } catch (e) {}
    }

    /* ---------- Auth Page Password Visibility & Strength Meter ---------- */
    document.querySelectorAll('[data-pw-toggle]').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('input');
            if (!input) return;
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
            btn.setAttribute('aria-pressed', String(show));
        });
    });

    const regPw = $('regPassword');
    const pwStrength = $('pwStrength');
    const pwHint = $('pwHint');
    if (regPw && pwStrength) {
        regPw.addEventListener('input', () => {
            const v = regPw.value;
            let score = 0;
            if (v.length >= 8) score++;
            if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
            if (/\d/.test(v)) score++;
            if (/[^A-Za-z0-9]/.test(v) || v.length >= 12) score++;
            pwStrength.setAttribute('data-level', String(score));
            const labels = ['Use at least 8 characters', 'Weak password', 'Fair password', 'Good password', 'Strong password'];
            if (pwHint) pwHint.textContent = v.length ? labels[score] : labels[0];
        });
    }
});

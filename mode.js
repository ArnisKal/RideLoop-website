document.addEventListener('DOMContentLoaded', () => {
    // [flag code, English name, local name, [[lang code, label], ...]]
    const REGIONS = [
        ['lv', 'Latvia', 'Latvija', [['lv', 'Latviešu'], ['en', 'English']]],
        ['un', 'Global', 'Global', [['en', 'English']]],
        ['ee', 'Estonia', 'Eesti', [['et', 'Eesti'], ['en', 'English'], ['ru', 'Русский']]],
        ['lt', 'Lithuania', 'Lietuva', [['lt', 'Lietuvių'], ['en', 'English']]],
        ['pl', 'Poland', 'Polska', [['pl', 'Polski'], ['en', 'English']]],
        ['de', 'Germany', 'Deutschland', [['de', 'Deutsch'], ['en', 'English']]],
        ['be', 'Belgium', 'België', [['nl', 'Nederlands'], ['fr', 'Français'], ['en', 'English']]],
        ['cz', 'Czechia', 'Česko', [['cs', 'Čeština'], ['en', 'English']]],
        ['dk', 'Denmark', 'Danmark', [['da', 'Dansk'], ['en', 'English']]],
        ['se', 'Sweden', 'Sverige', [['sv', 'Svenska'], ['en', 'English']]],
        ['fi', 'Finland', 'Suomi', [['fi', 'Suomi'], ['en', 'English']]]
    ];

    const $ = id => document.getElementById(id);
    const btn = $('langBtn'), modal = $('regionModal'), backdrop = $('regionBackdrop'),
          list = $('regionList'), search = $('regionSearch');
    if (!btn || !modal) return;

    const flag = code => code === 'un'
        ? 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="26"><rect width="40" height="26" fill="#0a84ff"/><circle cx="20" cy="13" r="8" fill="none" stroke="#fff" stroke-width="2"/><path d="M12 13h16M20 5c-4 4-4 12 0 16M20 5c4 4 4 12 0 16" stroke="#fff" stroke-width="2" fill="none"/></svg>')
        : `https://flagcdn.com/w80/${code}.png`;

    // saved choice (default: Latvia / Latviešu)
    let saved = { region: 'lv', lang: 'lv' };
    try { saved = JSON.parse(localStorage.getItem('rideloop_region')) || saved; } catch (e) {}

    function updateButton() {
        $('langFlag').src = flag(saved.region);
        $('langCode').textContent = saved.region === 'un' ? 'EN' : saved.region.toUpperCase();
        document.documentElement.lang = saved.lang;
    }

    function render(q = '') {
        q = q.trim().toLowerCase();
        const rows = REGIONS.filter(r => !q || r[1].toLowerCase().includes(q) || r[2].toLowerCase().includes(q));
        list.innerHTML = '';
        if (!rows.length) { list.innerHTML = '<p class="region_empty">No regions found</p>'; return; }
        rows.forEach(([code, en, local, langs]) => {
            const row = document.createElement('div');
            row.className = 'region_row' + (code === saved.region ? ' is_current' : '');
            row.innerHTML = `
                <div class="region_name">
                    <img src="${flag(code)}" alt="">
                    <div>${en !== local ? `<small>${en}</small>` : ''}<strong>${local}</strong></div>
                </div>
                <div class="region_langs"></div>`;
            const box = row.querySelector('.region_langs');
            langs.forEach(([lc, label]) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.textContent = label;
                if (code === saved.region && lc === saved.lang) b.classList.add('is_current');
                b.addEventListener('click', () => choose(code, lc));
                box.appendChild(b);
            });
            list.appendChild(row);
        });
    }

    function choose(region, lang) {
        saved = { region, lang };
        try { localStorage.setItem('rideloop_region', JSON.stringify(saved)); } catch (e) {}
        updateButton();
        close();
        // location.href = '?lang=' + lang;   // use this later when you have translated pages
    }

    function open() {
        search.value = '';
        render();
        modal.classList.add('is_open'); backdrop.classList.add('is_open');
        modal.setAttribute('aria-hidden', 'false');
        search.focus();
    }
    function close() {
        modal.classList.remove('is_open'); backdrop.classList.remove('is_open');
        modal.setAttribute('aria-hidden', 'true');
        btn.focus();
    }

    btn.addEventListener('click', open);
    $('regionClose').addEventListener('click', close);
    backdrop.addEventListener('click', close);
    search.addEventListener('input', () => render(search.value));
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && modal.classList.contains('is_open')) close();
    });

    updateButton();
});

var theme = 'light';

try {
    if (localStorage.getItem('rideloop_theme') === 'dark') {
        theme = 'dark';
    }
} catch (e) {}

document.documentElement.setAttribute('data-theme', theme);


function setTheme(newTheme) {
    document.documentElement.setAttribute('data-theme', newTheme);

    try {
        localStorage.setItem('rideloop_theme', newTheme);
    } catch (e) {}

    var buttons = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < buttons.length; i++) {
        buttons[i].setAttribute('aria-pressed', newTheme === 'dark');
    }

    if (newTheme === 'dark') {
        startSnow();
    } else {
        stopSnow();
    }
}


var snowCanvas = null;
var snowCtx = null;
var flakes = [];
var snowRunning = false;

function makeFlake() {
    return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * 2.5 + 1,
        speed: Math.random() * 1 + 0.5,
        drift: Math.random() * 2 * Math.PI
    };
}

function resizeSnow() {
    if (!snowCanvas) return;
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
}

function drawSnow() {
    if (!snowRunning) return;

    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    snowCtx.fillStyle = 'rgba(255, 255, 255, 0.85)';

    for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];

        f.y = f.y + f.speed;
        f.drift = f.drift + 0.02;
        f.x = f.x + Math.sin(f.drift) * 0.5;

        if (f.y > snowCanvas.height) {
            f.y = -5;
            f.x = Math.random() * snowCanvas.width;
        }

        snowCtx.beginPath();
        snowCtx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
        snowCtx.fill();
    }

    requestAnimationFrame(drawSnow);
}

function startSnow() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (snowRunning) return;

    if (!snowCanvas) {
        snowCanvas = document.createElement('canvas');
        snowCanvas.className = 'snow';
        document.body.appendChild(snowCanvas);
        snowCtx = snowCanvas.getContext('2d');

        var count = window.innerWidth < 600 ? 60 : 120;
        for (var i = 0; i < count; i++) {
            flakes.push(makeFlake());
        }

        window.addEventListener('resize', resizeSnow);
    }

    resizeSnow();
    snowCanvas.style.display = 'block';
    snowRunning = true;
    drawSnow();
}

function stopSnow() {
    snowRunning = false;
    if (snowCanvas) {
        snowCanvas.style.display = 'none';
    }
}

document.addEventListener('DOMContentLoaded', function () {
    var buttons = document.querySelectorAll('[data-theme-toggle]');

    for (var i = 0; i < buttons.length; i++) {
        buttons[i].setAttribute('aria-pressed', theme === 'dark');

        buttons[i].addEventListener('click', function () {
            if (document.documentElement.getAttribute('data-theme') === 'dark') {
                setTheme('light');
            } else {
                setTheme('dark');
            }
        });
    }

    if (theme === 'dark') {
        startSnow();
    }
})
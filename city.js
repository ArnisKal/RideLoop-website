/* ==========================================================================
   RideLoop — Client-Side City Detection (Cached, Fast Timeout, Clean Fallback)
   ========================================================================== */

(async function loadCity() {
    const cityEl = document.getElementById('city');
    const cityLink = document.getElementById('cityLink');
    if (!cityEl) return;

    const SUPPORTED = ['Riga', 'Tallinn', 'Vilnius', 'Warsaw', 'Berlin', 'Stockholm', 'Helsinki', 'Prague'];

    function applyCity(name) {
        cityEl.textContent = name;
        if (cityLink) {
            const matched = SUPPORTED.find(c => c.toLowerCase() === name.toLowerCase());
            cityLink.href = matched ? `rent.php?city=${encodeURIComponent(matched)}` : 'rent.php';
            cityLink.title = matched ? `View stations in ${matched}` : 'Browse all RideLoop stations';
        }
    }

    try {
        const cached = sessionStorage.getItem('rideloop_detected_city');
        if (cached) {
            applyCity(cached);
            return;
        }
    } catch (e) {}

    const apis = [
        { url: 'https://get.geojs.io/v1/ip/geo.json', getCity: d => d.city },
        { url: 'https://ipwho.is/',                   getCity: d => d.success ? d.city : null },
        { url: 'https://ipapi.co/json/',              getCity: d => d.city }
    ];

    for (const api of apis) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3200);
        try {
            const response = await fetch(api.url, { signal: controller.signal });
            clearTimeout(timer);
            if (!response.ok) continue;

            const data = await response.json();
            const city = api.getCity(data);
            if (city && typeof city === 'string') {
                const clean = city.trim();
                try { sessionStorage.setItem('rideloop_detected_city', clean); } catch (e) {}
                applyCity(clean);
                return;
            }
        } catch (err) {
            clearTimeout(timer);
        }
    }

    applyCity('Riga');
})();

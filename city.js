async function loadCity() {
    const cityEl = document.getElementById("city");

    const apis = [
        { url: "https://get.geojs.io/v1/ip/geo.json", getCity: d => d.city },
        { url: "https://ipapi.co/json/",               getCity: d => d.city },
        { url: "https://ipwho.is/",                    getCity: d => d.success ? d.city : null },
    ];

    const errors = [];

    for (const api of apis) {
        try {
            const response = await fetch(api.url);
            if (!response.ok) throw new Error("HTTP " + response.status);

            const data = await response.json();
            console.log(api.url, data);

            const city = api.getCity(data);
            if (city) {
                cityEl.textContent = city;
                return;
            }
            errors.push(api.url + ": no city in response");
        } catch (err) {
            errors.push(api.url + ": " + err.message);
        }
    }

    console.error(errors);
    cityEl.textContent = "Unknown (" + errors[0] + ")";
}

loadCity();
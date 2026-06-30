const apiKey = "dda62323ddef1680d127a76e2402f3fc";

const searchBtn = document.getElementById('searchBtn');
const cityInput = document.getElementById('city');
const result = document.getElementById('result');
const message = document.getElementById('message');

async function fetchWeather(city) {
    if (!city) return;
    message.textContent = "Loading...";
    result.innerHTML = "";

    try {
        // 1️⃣ Get coordinates of the city
        const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apiKey}`;
        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();

        if (!geoData || geoData.length === 0) throw new Error("City not found");

        const { lat, lon, name, country } = geoData[0];

        // 2️⃣ Fetch One Call API (hourly forecast)
        const weatherUrl = `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&exclude=minutely,daily,alerts`;
        const weatherRes = await fetch(weatherUrl);
        const weatherData = await weatherRes.json();

        renderWeather(weatherData, name, country);

    } catch (err) {
        message.textContent = `Error: ${err.message}`;
    }
}

function renderWeather(data, cityName, countryCode) {
    message.textContent = "";

    const current = data.current;
    const hourly = data.hourly;

    const weatherMain = current.weather[0].main.toLowerCase();
    const weatherDesc = current.weather[0].description.toLowerCase();

    // 1️⃣ Check current rain volume
    const rainVolume = current.rain ? (current.rain["1h"] || 0) : 0;

    // 2️⃣ Check weather keywords
    const rainKeywords = ["rain", "drizzle", "shower", "thunderstorm", "storm"];
    const rainKeywordMatch = rainKeywords.some(word => weatherMain.includes(word) || weatherDesc.includes(word));

    // 3️⃣ Check probability of precipitation (next 1 hour)
    const popNextHour = hourly[0].pop * 100; // 0-100%

    // 4️⃣ Optional fallback: overcast clouds + high humidity
    const overcastCaution = (weatherMain.includes("clouds") && current.humidity >= 80);

    // ✅ Final rain check
    const isRainingNow = rainVolume > 0 || rainKeywordMatch || popNextHour >= 30 || overcastCaution;

    const iconCode = current.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    const rainMsg = isRainingNow
        ? `<div class="alert rain">🌧️ Rain expected or happening now! Carry an umbrella ☔</div>`
        : `<div class="alert sun">☀️ No rain expected right now.</div>`;

    result.innerHTML = `
        <div class="weather-card">
            <h2>${cityName}, ${countryCode}</h2>
            <p class="small">${current.weather[0].main} — ${current.weather[0].description}</p>
            <img src="${iconUrl}" class="weather-icon">
            <p>🌡 <strong>${current.temp}°C</strong> (Feels like ${current.feels_like}°C)</p>
            <p class="small">Humidity: ${current.humidity}% | Pressure: ${current.pressure} hPa</p>
            <p class="small">Wind: ${current.wind_speed} m/s</p>
            ${rainMsg}
        </div>
    `;
}

searchBtn.addEventListener("click", () => fetchWeather(cityInput.value.trim()));
cityInput.addEventListener("keyup", (e) => { if (e.key === "Enter") fetchWeather(cityInput.value.trim()); });


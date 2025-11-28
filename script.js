const apiKey = "2ad05b7520e0a318ea080746b2ebd10d";

// ===================== SEARCH BUTTON =====================
document.getElementById("search-btn").addEventListener("click", () => {
    const city = document.getElementById("city-input").value;
    if (city !== "") {
        getWeather(city);
    } else {
        alert("Please enter a city name!");
    }
});

// ===================== FETCH CURRENT WEATHER =====================
function getWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(response => response.json())
        .then(data => displayWeather(data))
        .catch(error => console.log("Error:", error));
}

// ===================== DISPLAY CURRENT WEATHER =====================
function displayWeather(data) {
    if (data.cod === "404") {
        alert("City not found!");
        return;
    }

    const temp = Math.round(data.main.temp);
    const desc = data.weather[0].description;
    const icon = data.weather[0].icon;
    const cityName = data.name;
    const country = data.sys.country;

    document.getElementById("weather-icon").className = getWeatherIcon(icon);
    document.getElementById("temperature").textContent = `${temp}°C`;
    document.getElementById("description").textContent = desc.toUpperCase();
    document.getElementById("location").textContent = `${cityName}, ${country}`;

    document.getElementById("weather-info").style.display = "block";

    const lat = data.coord.lat;
    const lon = data.coord.lon;

    // Fetch Hourly Forecast
    getHourlyForecast(lat, lon);

    // Fetch AQI
    getAQI(lat, lon);
}

// ===================== MAP WEATHER ICONS =====================
function getWeatherIcon(icon) {
    const iconsMap = {
        "01d": "wi wi-day-sunny",
        "01n": "wi wi-night-clear",
        "02d": "wi wi-day-cloudy",
        "02n": "wi wi-night-alt-cloudy",
        "03d": "wi wi-cloud",
        "03n": "wi wi-cloud",
        "04d": "wi wi-cloudy",
        "04n": "wi wi-cloudy",
        "09d": "wi wi-showers",
        "09n": "wi wi-showers",
        "10d": "wi wi-day-rain",
        "10n": "wi wi-night-alt-rain",
        "11d": "wi wi-thunderstorm",
        "11n": "wi wi-thunderstorm",
        "13d": "wi wi-snow",
        "13n": "wi wi-snow",
        "50d": "wi wi-fog",
        "50n": "wi wi-fog",
    };
    return iconsMap[icon] || "wi wi-cloud";
}

// ===================== AUTO DETECT LOCATION =====================
window.onload = () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(showPosition, showError);
    }
    loadFavoriteCities();
};

function showPosition(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(response => response.json())
        .then(data => displayWeather(data));
}

function showError(error) {
    console.log("Location access denied or unavailable");
}

// ===================== HOURLY FORECAST =====================
function getHourlyForecast(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(response => response.json())
        .then(data => displayHourlyForecast(data.list.slice(0, 8))) // next 8 hours
        .catch(error => console.log("Hourly Forecast Error:", error));
}

function displayHourlyForecast(hours) {
    const container = document.getElementById("hourly-forecast");
    container.innerHTML = "";

    hours.forEach(hour => {
        const time = new Date(hour.dt * 1000).getHours();
        const temp = Math.round(hour.main.temp);
        const icon = hour.weather[0].icon;
        const desc = hour.weather[0].description;

        const card = `
        <div class="forecast-card">
            <p>${time}:00</p>
            <i class="${getWeatherIcon(icon)}"></i>
            <h6>${temp}°C</h6>
            <small>${desc}</small>
        </div>
        `;

        container.innerHTML += card;
    });
}

// ===================== AIR QUALITY INDEX (AQI) =====================
function getAQI(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;

    fetch(url)
        .then(response => response.json())
        .then(data => displayAQI(data))
        .catch(error => console.log("AQI Error:", error));
}

function displayAQI(data) {
    const aqi = data.list[0].main.aqi; // 1-5 scale
    let aqiText = "";

    switch(aqi){
        case 1: aqiText = "Good 😊"; break;
        case 2: aqiText = "Fair 🙂"; break;
        case 3: aqiText = "Moderate 😐"; break;
        case 4: aqiText = "Poor 😷"; break;
        case 5: aqiText = "Very Poor 🤢"; break;
        default: aqiText = "N/A"; 
    }

    let aqiElement = document.getElementById("aqi-info");
    if(!aqiElement){
        aqiElement = document.createElement("p");
        aqiElement.id = "aqi-info";
        document.getElementById("weather-info").appendChild(aqiElement);
    }
    aqiElement.textContent = `Air Quality: ${aqiText}`;
}

// ===================== FAVORITE CITIES =====================
// Save City
document.getElementById("save-btn").addEventListener("click", () => {
    const city = document.getElementById("city-input").value;
    if(city !== ""){
        let cities = JSON.parse(localStorage.getItem("favoriteCities")) || [];
        if(!cities.includes(city)){
            cities.push(city);
            localStorage.setItem("favoriteCities", JSON.stringify(cities));
            alert(`${city} saved!`);
            loadFavoriteCities();
        } else {
            alert(`${city} is already in favorites`);
        }
    }
});

// Load Favorite Cities
function loadFavoriteCities(){
    const cities = JSON.parse(localStorage.getItem("favoriteCities")) || [];
    const container = document.getElementById("favorite-cities");
    if(!container) return;

    container.innerHTML = "";
    cities.forEach(city => {
        const btn = document.createElement("button");
        btn.className = "btn btn-sm btn-info m-1";
        btn.textContent = city;
        btn.addEventListener("click", () => getWeather(city));
        container.appendChild(btn);
    });
}

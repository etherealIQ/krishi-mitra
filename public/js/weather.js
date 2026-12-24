// Script for weather.html: gets current weather, forecast and alerts from our /api/weather routes

var current = null;
var forecast = [];
var alerts = [];
var currentError = "";
var forecastError = "";
var alertsError = "";
var loading = true;

var pageTexts = {
    en: {
        pageLabel: "FORECAST",
        pageHeading: "Weather",
        pageIntro: "Hubli-Dharwad weather and farming alerts.",
        currentHeading: "Current Weather",
        alertsHeading: "Weather Alerts",
        alertsNote: "These alerts are made by Krishi Mitra from the forecast using fixed limits (rain above 20 mm, maximum temperature 35 °C or more, minimum temperature 10 °C or less). They are not official IMD warnings.",
        forecastHeading: "7-Day Forecast",
        colDate: "Date",
        colMax: "Max Temp (°C)",
        colMin: "Min Temp (°C)",
        colRain: "Rainfall (mm)",
        weatherSource: "Source: Open-Meteo."
    },
    kn: {
        pageLabel: "ಮುನ್ಸೂಚನೆ",
        pageHeading: "ಹವಾಮಾನ",
        pageIntro: "ಹುಬ್ಬಳ್ಳಿ-ಧಾರವಾಡ ಹವಾಮಾನ ಮತ್ತು ಕೃಷಿ ಎಚ್ಚರಿಕೆಗಳು.",
        currentHeading: "ಪ್ರಸ್ತುತ ಹವಾಮಾನ",
        alertsHeading: "ಹವಾಮಾನ ಎಚ್ಚರಿಕೆಗಳು",
        alertsNote: "ಈ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಕೃಷಿ ಮಿತ್ರ ಮುನ್ಸೂಚನೆಯಿಂದ ನಿಗದಿತ ಮಿತಿಗಳನ್ನು ಬಳಸಿ ರಚಿಸುತ್ತದೆ (ಮಳೆ 20 ಮಿ.ಮೀ ಗಿಂತ ಹೆಚ್ಚು, ಗರಿಷ್ಠ ತಾಪಮಾನ 35 °C ಅಥವಾ ಹೆಚ್ಚು, ಕನಿಷ್ಠ ತಾಪಮಾನ 10 °C ಅಥವಾ ಕಡಿಮೆ). ಇವು IMD ಯ ಅಧಿಕೃತ ಎಚ್ಚರಿಕೆಗಳಲ್ಲ.",
        forecastHeading: "7 ದಿನಗಳ ಮುನ್ಸೂಚನೆ",
        colDate: "ದಿನಾಂಕ",
        colMax: "ಗರಿಷ್ಠ ತಾಪಮಾನ (°C)",
        colMin: "ಕನಿಷ್ಠ ತಾಪಮಾನ (°C)",
        colRain: "ಮಳೆ (ಮಿ.ಮೀ)",
        weatherSource: "ಮೂಲ: ಓಪನ್-ಮೆಟಿಯೊ."
    }
};

var messages = {
    en: {
        loading: "Loading...", failed: "Could not load: ",
        temperature: "Temperature", humidity: "Humidity", rain: "Rain", wind: "Wind",
        warning: "WARNING", info: "INFO", advice: "Advice"
    },
    kn: {
        loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...", failed: "ಲೋಡ್ ಮಾಡಲು ಆಗಲಿಲ್ಲ: ",
        temperature: "ತಾಪಮಾನ", humidity: "ತೇವಾಂಶ", rain: "ಮಳೆ", wind: "ಗಾಳಿ",
        warning: "ಎಚ್ಚರಿಕೆ", info: "ಮಾಹಿತಿ", advice: "ಸಲಹೆ"
    }
};


// Shows a loading or error text, or clears it when the data is ready
function messageFor(error) {
    if (loading == true) {
        return messages[language].loading;
    }
    if (error != "") {
        return messages[language].failed + error;
    }
    return "";
}


function showCurrent() {
    var boxes = document.getElementById("currentBoxes");
    var m = messages[language];
    boxes.innerHTML = "";

    if (current == null) {
        return;
    }

    var rr = "<div class='weather-box'><p>" + m.temperature + "</p><h4 id='currentTemperature'>" + current.temperature_2m + " °C</h4></div>";
    rr = rr + "<div class='weather-box'><p>" + m.humidity + "</p><h4 id='currentHumidity'>" + current.relative_humidity_2m + " %</h4></div>";
    rr = rr + "<div class='weather-box'><p>" + m.rain + "</p><h4 id='currentRain'>" + current.precipitation + " mm</h4></div>";
    rr = rr + "<div class='weather-box'><p>" + m.wind + "</p><h4 id='currentWind'>" + current.wind_speed_10m + " km/h</h4></div>";
    boxes.innerHTML = rr;
}


function showForecast() {
    var body = document.getElementById("forecastBody");
    body.innerHTML = "";

    for (var i = 0; i < forecast.length; i++) {
        var row = document.createElement("tr");
        row.innerHTML = "<td>" + forecast[i].date + "</td>" +
                        "<td>" + forecast[i].maxTemperature + "</td>" +
                        "<td>" + forecast[i].minTemperature + "</td>" +
                        "<td>" + forecast[i].rainfall + "</td>";
        body.appendChild(row);
    }
}


function showAlerts() {
    var list = document.getElementById("alertsList");
    var m = messages[language];
    list.innerHTML = "";

    for (var i = 0; i < alerts.length; i++) {
        var a = alerts[i];
        var box = document.createElement("div");
        var label = m.info;

        box.classList.add("alert-box");

        if (a.level == "WARNING") {
            box.classList.add("warning");
            label = m.warning;
        }

        var message = a.messageEn;
        var advice = a.adviceEn;

        if (language == "kn") {
            message = a.messageKn;
            advice = a.adviceKn;
        }

        box.innerHTML = "<p><span class='tag'>" + label + "</span> <strong>" + a.date + "</strong></p>" +
                        "<p>" + message + "</p>" +
                        "<p><strong>" + m.advice + ":</strong> " + advice + "</p>";
        list.appendChild(box);
    }
}


function showPage() {
    setTexts(commonTexts);
    setTexts(pageTexts);
    showCurrent();
    showForecast();
    showAlerts();

    document.getElementById("currentMessage").textContent = messageFor(currentError);
    document.getElementById("forecastMessage").textContent = messageFor(forecastError);
    document.getElementById("alertsMessage").textContent = messageFor(alertsError);
}


// Gets the JSON of one route. Returns null and the error text if it fails.
async function getData(url) {
    try {
        var response = await fetch(url);
        var data = await response.json();

        if (data.success == false) {
            return { error: data.error };
        }
        return { data: data };
    }
    catch (error) {
        return { error: error.message };
    }
}


async function loadWeather() {
    var result = await getData("/api/weather/current");
    if (result.error) { currentError = result.error; } else { current = result.data.data; }

    result = await getData("/api/weather/forecast");
    if (result.error) { forecastError = result.error; } else { forecast = result.data.forecast; }

    result = await getData("/api/weather/alerts");
    if (result.error) { alertsError = result.error; } else { alerts = result.data.alerts; }

    loading = false;
    showPage();
}

showPage();
loadWeather();

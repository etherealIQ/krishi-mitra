// Weather routes: data comes live from the Open-Meteo API (no API key needed)

var config = require('../config/config');

var BASE_URL = "https://api.open-meteo.com/v1/forecast";
var LOCATION = "?latitude=" + config.latitude + "&longitude=" + config.longitude;

var CURRENT_URL = BASE_URL + LOCATION +
    "&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&timezone=Asia/Kolkata";

var FORECAST_URL = BASE_URL + LOCATION +
    "&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia/Kolkata&forecast_days=7";

// Alert limits are our own rules. They are NOT official IMD warnings.
var HEAVY_RAIN_MM = 20;
var HIGH_TEMP_C = 35;
var LOW_TEMP_C = 10;


// Answers are remembered for 30 minutes. This keeps the page fast and stops us from
// sending too many requests (a shared hosting server can get "status 429 = too many requests").
var savedAnswers = {};
var SAVE_MINUTES = 30;


// Waits for some milliseconds
function wait(ms) {
    return new Promise(function(resolve) { setTimeout(resolve, ms); });
}


// Asks Open-Meteo once. Returns the JSON data
async function askOnce(url) {
    var response;

    // Network error (no internet, server down)
    try {
        response = await fetch(url);
    }
    catch (error) {
        throw new Error("Network error: could not connect to the weather service");
    }

    // Unsuccessful response (status is not 200-299)
    if (response.ok == false) {
        var problem = new Error("Weather service returned status " + response.status);
        problem.status = response.status;
        throw problem;
    }

    return await response.json();
}


// Sends the request to Open-Meteo and returns the JSON data.
// Uses the remembered answer if it is new, tries again if the service is busy (429 or 5xx),
// and uses the older remembered answer if the service keeps failing.
async function callApi(url) {
    var saved = savedAnswers[url];

    if (saved != undefined && Date.now() - saved.time < SAVE_MINUTES * 60000) {
        return saved.data;
    }

    var lastError;

    for (var attempt = 1; attempt <= 3; attempt++) {
        try {
            var data = await askOnce(url);
            savedAnswers[url] = { data: data, time: Date.now() };
            return data;
        }
        catch (error) {
            lastError = error;

            var busy = error.status == 429 || error.status >= 500;
            if (busy == false || attempt == 3) {
                break;
            }
            await wait(attempt * 1500);
        }
    }

    if (saved != undefined) {
        return saved.data;
    }

    throw lastError;
}


async function getCurrentWeather() {
    var data = await callApi(CURRENT_URL);

    // Missing or invalid data
    if (data.current == undefined) {
        throw new Error("Invalid data: current weather is missing");
    }
    if (isNaN(data.current.temperature_2m)) {
        throw new Error("Invalid data: temperature is not a number");
    }

    return data.current;
}


async function getForecast() {
    var data = await callApi(FORECAST_URL);

    if (data.daily == undefined || data.daily.time == undefined || data.daily.time.length == 0) {
        throw new Error("Invalid data: daily forecast is missing");
    }

    // Open-Meteo sends one array per field. Index i is the same day in every array.
    var days = [];

    for (var i = 0; i < data.daily.time.length; i++) {
        days.push({
            date: data.daily.time[i],
            maxTemperature: data.daily.temperature_2m_max[i],
            minTemperature: data.daily.temperature_2m_min[i],
            rainfall: data.daily.precipitation_sum[i]
        });
    }

    return days;
}


// Checks each day against our limits (English and Kannada messages)
function generateAlerts(days) {
    var alerts = [];

    for (var i = 0; i < days.length; i++) {
        var day = days[i];

        if (day.rainfall > HEAVY_RAIN_MM) {
            alerts.push({
                date: day.date,
                level: "WARNING",
                messageEn: "Heavy rainfall expected: " + day.rainfall + " mm",
                messageKn: "ಭಾರೀ ಮಳೆ ನಿರೀಕ್ಷೆ: " + day.rainfall + " ಮಿ.ಮೀ",
                adviceEn: "Avoid irrigation and spraying. Make sure water can drain from the field.",
                adviceKn: "ನೀರಾವರಿ ಮತ್ತು ಔಷಧಿ ಸಿಂಪರಣೆ ಮಾಡಬೇಡಿ. ಹೊಲದಿಂದ ನೀರು ಹರಿದು ಹೋಗುವಂತೆ ನೋಡಿಕೊಳ್ಳಿ."
            });
        }

        if (day.maxTemperature >= HIGH_TEMP_C) {
            alerts.push({
                date: day.date,
                level: "WARNING",
                messageEn: "High temperature expected: " + day.maxTemperature + " °C",
                messageKn: "ಹೆಚ್ಚು ತಾಪಮಾನ ನಿರೀಕ್ಷೆ: " + day.maxTemperature + " °C",
                adviceEn: "Water your crop in the early morning or evening. Protect young plants from heat.",
                adviceKn: "ಬೆಳಿಗ್ಗೆ ಅಥವಾ ಸಂಜೆ ನೀರು ಕೊಡಿ. ಎಳೆಯ ಗಿಡಗಳನ್ನು ಬಿಸಿಲಿನಿಂದ ರಕ್ಷಿಸಿ."
            });
        }

        if (day.minTemperature <= LOW_TEMP_C) {
            alerts.push({
                date: day.date,
                level: "WARNING",
                messageEn: "Low temperature expected: " + day.minTemperature + " °C",
                messageKn: "ಕಡಿಮೆ ತಾಪಮಾನ ನಿರೀಕ್ಷೆ: " + day.minTemperature + " °C",
                adviceEn: "Protect sensitive crops from the cold at night.",
                adviceKn: "ರಾತ್ರಿ ಚಳಿಯಿಂದ ಸೂಕ್ಷ್ಮ ಬೆಳೆಗಳನ್ನು ರಕ್ಷಿಸಿ."
            });
        }
    }

    // No limit crossed: send one information message
    if (alerts.length == 0) {
        alerts.push({
            date: days[0].date,
            level: "INFO",
            messageEn: "No weather alerts for the next 7 days",
            messageKn: "ಮುಂದಿನ 7 ದಿನಗಳಿಗೆ ಯಾವುದೇ ಹವಾಮಾನ ಎಚ್ಚರಿಕೆ ಇಲ್ಲ",
            adviceEn: "Weather looks normal. Continue your regular farming work.",
            adviceKn: "ಹವಾಮಾನ ಸಾಮಾನ್ಯವಾಗಿದೆ. ನಿಮ್ಮ ಸಾಮಾನ್ಯ ಕೃಷಿ ಕೆಲಸ ಮುಂದುವರಿಸಿ."
        });
    }

    return alerts;
}


module.exports = function(app) {

    app.get('/api/weather/current', async function(req, res) {
        try {
            var weather = await getCurrentWeather();
            res.json({ success: true, location: "Hubli-Dharwad", data: weather });
        }
        catch (error) {
            res.json({ success: false, error: error.message });
        }
    });

    app.get('/api/weather/forecast', async function(req, res) {
        try {
            var days = await getForecast();
            res.json({ success: true, location: "Hubli-Dharwad", forecast: days });
        }
        catch (error) {
            res.json({ success: false, error: error.message });
        }
    });

    app.get('/api/weather/alerts', async function(req, res) {
        try {
            var days = await getForecast();
            var alerts = generateAlerts(days);
            res.json({
                success: true,
                location: "Hubli-Dharwad",
                source: "Generated by Krishi Mitra using fixed limits. Not an official IMD warning.",
                alerts: alerts
            });
        }
        catch (error) {
            res.json({ success: false, error: error.message });
        }
    });
};

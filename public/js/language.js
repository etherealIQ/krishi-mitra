// Language handling shared by every page (English / Kannada).
// The chosen language is saved in the browser so it stays the same on all pages.

var language = localStorage.getItem("language");

if (language != "kn") {
    language = "en";
}

// Texts that are the same on every page (menu and footer)
var commonTexts = {
    en: {
        navHome: "Home",
        navPrices: "Market Prices",
        navCrops: "Crop Advisory",
        navSchemes: "Schemes",
        navWeather: "Weather",
        languageButton: "ಕನ್ನಡ",
        footerTagline: "Your Trusted Companion in Agriculture",
        footerCopy: "© 2026 Krishi Mitra",
        footerAdmin: "Admin Login"
    },
    kn: {
        navHome: "ಮುಖಪುಟ",
        navPrices: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ",
        navCrops: "ಬೆಳೆ ಸಲಹೆ",
        navSchemes: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
        navWeather: "ಹವಾಮಾನ",
        languageButton: "English",
        footerTagline: "ಕೃಷಿಯಲ್ಲಿ ನಿಮ್ಮ ವಿಶ್ವಾಸಾರ್ಹ ಸಂಗಾತಿ",
        footerCopy: "© 2026 ಕೃಷಿ ಮಿತ್ರ",
        footerAdmin: "ಅಡ್ಮಿನ್ ಲಾಗಿನ್"
    }
};

// Kannada names of the commodities in the price sheet
var commodityNames = {
    "Onion": "ಈರುಳ್ಳಿ",
    "Dry Chilli": "ಒಣ ಮೆಣಸಿನಕಾಯಿ",
    "Tomato": "ಟೊಮೇಟೊ"
};

function commodityName(name) {
    if (language == "kn" && commodityNames[name] != undefined) {
        return commodityNames[name];
    }
    return name;
}

// Puts the texts of the chosen language into the elements with the same ids
function setTexts(list) {
    var texts = list[language];

    for (var id in texts) {
        document.getElementById(id).textContent = texts[id];
    }
}

// Returns the English or Kannada version of a database column
// Example: pick(crop, "soil") gives crop.soil_en or crop.soil_kn
function pick(row, column) {
    return row[column + "_" + language];
}

// Language button: switch, save and redraw the page
document.getElementById("languageButton").addEventListener("click", function() {

    if (language == "en") {
        language = "kn";
    }
    else {
        language = "en";
    }

    localStorage.setItem("language", language);
    showPage();
});

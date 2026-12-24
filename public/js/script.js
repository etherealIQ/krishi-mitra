// Script for index.html: language texts, live price overview and hero scroll effect

var prices = [];
var shownState = "";
var chosenPrice = 0;
var errorText = "";
var loading = true;

var pageTexts = {
    en: {
        heroLabel: "AGRICULTURE · INFORMATION · GROWTH",
        mainHeading: "Better decisions. <span>Better harvests.</span>",
        mainDescription: "The information farmers need — market prices, crop guidance, government schemes and weather updates, all in one place.",
        exploreButton: "Explore Services →",
        infoLabel: "YOUR FARM, YOUR ADVANTAGE",
        insightHeading: "Farm Information",
        insightDescription: "Everything your farm needs, in one place.",
        scrollText: "SCROLL TO EXPLORE ↓",

        servicesLabel: "OUR SERVICES",
        servicesHeading: "Everything your farm needs.",
        servicesDescription: "A complete set of tools and information to help you plan, grow and make better decisions.",

        tagPrices: "01 / MARKET",
        apmcHeading: "APMC Price Discovery",
        apmcDescription: "Check and compare agricultural market prices.",
        tagCrops: "02 / CULTIVATION",
        cropHeading: "Crop Advisory",
        cropDescription: "Get practical guidance for crop cultivation and care.",
        tagSchemes: "03 / SUPPORT",
        schemeHeading: "Government Schemes",
        schemeDescription: "Find agricultural schemes and check eligibility.",
        tagWeather: "04 / FORECAST",
        weatherHeading: "Weather Updates",
        weatherDescription: "Get weather forecasts for your location.",

        marketLabel: "MARKET INTELLIGENCE",
        marketHeading: "Know your market before you sell.",
        marketDescription: "Access agricultural market information and understand minimum, maximum and average commodity prices in one place.",
        marketButton: "Explore Market Prices →",
        marketNote: "Helping farmers make informed selling decisions.",

        dashboardLabel: "MARKET OVERVIEW",
        dashboardTitle: "Commodity Prices",
        demoTag: "AGMARKNET DATA",
        priceOverview: "Price Overview",
        perQuintal: "Price per quintal",
        labelMin: "MINIMUM PRICE",
        labelMax: "MAXIMUM PRICE",
        labelAvg: "AVERAGE PRICE",
        dashboardSource: "Source: Agmarknet (Government of India)",
        dashboardFootnote: "Real wholesale mandi prices · ₹ per quintal",

        aboutLabel: "ABOUT KRISHI MITRA",
        aboutHeading: "Information that helps farmers grow.",
        aboutDescription: "Bringing agricultural market information, crop guidance, government schemes and weather updates together in one accessible platform."
    },
    kn: {
        heroLabel: "ಕೃಷಿ · ಮಾಹಿತಿ · ಬೆಳವಣಿಗೆ",
        mainHeading: "ಉತ್ತಮ ನಿರ್ಧಾರಗಳು. <span>ಉತ್ತಮ ಫಸಲು.</span>",
        mainDescription: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು, ಬೆಳೆ ಸಲಹೆ, ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ಹವಾಮಾನ ಮಾಹಿತಿ — ಎಲ್ಲವೂ ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ.",
        exploreButton: "ಸೇವೆಗಳು ಅನ್ವೇಷಿಸಿ →",
        infoLabel: "ನಿಮ್ಮ ಕೃಷಿ, ನಿಮ್ಮ ಅನುಕೂಲ",
        insightHeading: "ಕೃಷಿ ಮಾಹಿತಿ",
        insightDescription: "ನಿಮ್ಮ ಕೃಷಿಗೆ ಬೇಕಾದ ಎಲ್ಲಾ ಮಾಹಿತಿ ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ.",
        scrollText: "ಅನ್ವೇಷಿಸಲು ಸ್ಕ್ರಾಲ್ ಮಾಡಿ ↓",

        servicesLabel: "ನಮ್ಮ ಸೇವೆಗಳು",
        servicesHeading: "ನಿಮ್ಮ ಕೃಷಿಗೆ ಬೇಕಾದ ಎಲ್ಲವೂ.",
        servicesDescription: "ಉತ್ತಮ ಯೋಜನೆ ಮತ್ತು ನಿರ್ಧಾರಗಳಿಗೆ ಅಗತ್ಯವಾದ ಮಾಹಿತಿ.",

        tagPrices: "೦೧ / ಮಾರುಕಟ್ಟೆ",
        apmcHeading: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಮಾಹಿತಿ",
        apmcDescription: "ಕೃಷಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಹೋಲಿಸಿ.",
        tagCrops: "೦೨ / ಬೇಸಾಯ",
        cropHeading: "ಬೆಳೆ ಸಲಹೆ",
        cropDescription: "ಬೆಳೆ ಬೆಳವಣಿಗೆ ಮತ್ತು ಆರೈಕೆಯ ಬಗ್ಗೆ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ.",
        tagSchemes: "೦೩ / ಬೆಂಬಲ",
        schemeHeading: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
        schemeDescription: "ಕೃಷಿ ಯೋಜನೆಗಳು ಮತ್ತು ಅರ್ಹತೆಯ ಬಗ್ಗೆ ತಿಳಿಯಿರಿ.",
        tagWeather: "೦೪ / ಮುನ್ಸೂಚನೆ",
        weatherHeading: "ಹವಾಮಾನ ಮಾಹಿತಿ",
        weatherDescription: "ನಿಮ್ಮ ಸ್ಥಳದ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಪಡೆಯಿರಿ.",

        marketLabel: "ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ",
        marketHeading: "ಮಾರಾಟಕ್ಕೂ ಮೊದಲು ಮಾರುಕಟ್ಟೆ ತಿಳಿಯಿರಿ.",
        marketDescription: "ಕೃಷಿ ಉತ್ಪನ್ನಗಳ ಕನಿಷ್ಠ, ಗರಿಷ್ಠ ಮತ್ತು ಸರಾಸರಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ ತಿಳಿಯಿರಿ.",
        marketButton: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ನೋಡಿ →",
        marketNote: "ರೈತರು ಮಾರಾಟದ ಬಗ್ಗೆ ಸರಿಯಾದ ನಿರ್ಧಾರ ತೆಗೆದುಕೊಳ್ಳಲು ಸಹಾಯ.",

        dashboardLabel: "ಮಾರುಕಟ್ಟೆ ಅವಲೋಕನ",
        dashboardTitle: "ಉತ್ಪನ್ನ ಬೆಲೆಗಳು",
        demoTag: "ಅಗ್ಮಾರ್ಕ್‌ನೆಟ್ ಡೇಟಾ",
        priceOverview: "ಬೆಲೆ ಅವಲೋಕನ",
        perQuintal: "ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್ ಬೆಲೆ",
        labelMin: "ಕನಿಷ್ಠ ಬೆಲೆ",
        labelMax: "ಗರಿಷ್ಠ ಬೆಲೆ",
        labelAvg: "ಸರಾಸರಿ ಬೆಲೆ",
        dashboardSource: "ಮೂಲ: ಅಗ್ಮಾರ್ಕ್‌ನೆಟ್ (ಭಾರತ ಸರ್ಕಾರ)",
        dashboardFootnote: "ನಿಜವಾದ ಸಗಟು ಮಂಡಿ ಬೆಲೆಗಳು · ₹ ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್ ಗೆ",

        aboutLabel: "ಕೃಷಿ ಮಿತ್ರದ ಬಗ್ಗೆ",
        aboutHeading: "ರೈತರ ಬೆಳವಣಿಗೆಗೆ ಸಹಾಯ ಮಾಡುವ ಮಾಹಿತಿ.",
        aboutDescription: "ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ, ಬೆಳೆ ಸಲಹೆ, ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು ಒಂದೇ ವೇದಿಕೆಯಲ್ಲಿ ಒದಗಿಸುತ್ತೇವೆ."
    }
};

var messages = {
    en: { loading: "Loading prices...", failed: "Could not load prices: " },
    kn: { loading: "ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...", failed: "ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಆಗಲಿಲ್ಲ: " }
};


// The heading contains a <span>, so it is set with innerHTML
function setHeading() {
    document.getElementById("mainHeading").innerHTML = pageTexts[language].mainHeading;
}


// One tab for each commodity
function showTabs() {
    var tabs = document.getElementById("commodityTabs");
    tabs.innerHTML = "";

    for (var i = 0; i < prices.length; i++) {
        var tab = document.createElement("span");
        tab.id = "tab" + i;
        tab.textContent = commodityName(prices[i].commodity);
        tab.classList.add("commodity");
        tab.setAttribute("onclick", "showPrice(" + i + ")");

        if (i == chosenPrice) {
            tab.classList.add("active");
        }

        tabs.appendChild(tab);
    }
}


// Minimum, maximum and average of the chosen commodity
function showPrice(i) {
    chosenPrice = i;
    showTabs();

    if (prices.length > 0) {
        document.getElementById("minPrice").textContent = "₹" + prices[i].minPrice;
        document.getElementById("maxPrice").textContent = "₹" + prices[i].maxPrice;
        document.getElementById("avgPrice").textContent = "₹" + prices[i].avgPrice;
    }
}


function showMessage() {
    var message = document.getElementById("dashboardMessage");

    if (loading == true) {
        message.textContent = messages[language].loading;
    }
    else if (errorText != "") {
        message.textContent = messages[language].failed + errorText;
    }
    else {
        message.textContent = "";
    }
}


function showPage() {
    setTexts(commonTexts);
    setTexts(pageTexts);
    setHeading();
    showPrice(chosenPrice);
    showMessage();

    // Add the state and the date of the prices to the footnote
    if (shownState != "" && prices.length > 0) {
        var footnote = document.getElementById("dashboardFootnote");
        footnote.textContent = footnote.textContent + " · " + shownState + " · " + prices[0].lastUpdated;
    }
}


async function loadPrices() {
    try {
        var response = await fetch("/api/prices");
        var data = await response.json();

        if (data.success == false) {
            errorText = data.error;
        }
        else {
            prices = data.prices;
            shownState = data.state;
        }
    }
    catch (error) {
        errorText = error.message;
    }

    loading = false;
    showPage();
}

showPage();
loadPrices();


// HERO PARALLAX EFFECT

var heroBackground = document.getElementById("heroBackground");
var heroContent = document.getElementById("heroContent");
var heroInfo = document.getElementById("heroInfo");

window.addEventListener("scroll", function() {

    var scrollPosition = window.scrollY;

    // Background moves slowly
    heroBackground.style.transform =
        "translateY(" + (scrollPosition * 0.25) + "px)";

    // Main text moves at a different speed
    heroContent.style.transform =
        "translateY(" + (scrollPosition * 0.08) + "px)";

    // Information card moves at another speed
    heroInfo.style.transform =
        "translateY(" + (scrollPosition * 0.15) + "px)";

});

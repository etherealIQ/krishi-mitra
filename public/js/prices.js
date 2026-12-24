// Script for prices.html: gets real prices from /api/prices, shows the price table and the highest / lowest APMC for each commodity

var prices = [];
var analysis = [];
var missing = [];
var states = [];
var shownState = "";
var askedState = "";
var chosenState = "";
var errorText = "";
var loading = true;

var allIndia = "All India";

var pageTexts = {
    en: {
        pageLabel: "MARKET INTELLIGENCE",
        pageHeading: "Market Prices",
        pageIntro: "Minimum, maximum and average price per quintal.",
        dataNotice: "Real data: wholesale mandi prices from Agmarknet (Government of India), through data.gov.in.",
        stateLabel: "State",
        selectLabel: "Commodity",
        colCommodity: "Commodity",
        colMin: "Minimum (₹)",
        colMax: "Maximum (₹)",
        colAvg: "Average (₹)",
        colUpdated: "Last Updated",
        analysisHeading: "Highest and lowest APMC for each commodity",
        analysisIntro: "Compared by the modal price (the price at which most trades were made).",
        colAnCommodity: "Commodity",
        colHighMarket: "Highest price APMC",
        colHighPrice: "Price (₹)",
        colLowMarket: "Lowest price APMC",
        colLowPrice: "Price (₹)",
        colMarkets: "Markets",
        priceSource: "Source: Agmarknet (Government of India), through data.gov.in. Prices in ₹ per quintal. Average is the average of the modal prices."
    },
    kn: {
        pageLabel: "ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿ",
        pageHeading: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು",
        pageIntro: "ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್ ಗೆ ಕನಿಷ್ಠ, ಗರಿಷ್ಠ ಮತ್ತು ಸರಾಸರಿ ಬೆಲೆ.",
        dataNotice: "ನಿಜವಾದ ಡೇಟಾ: ಅಗ್ಮಾರ್ಕ್‌ನೆಟ್ (ಭಾರತ ಸರ್ಕಾರ) ನಿಂದ data.gov.in ಮೂಲಕ ಪಡೆದ ಸಗಟು ಮಂಡಿ ಬೆಲೆಗಳು.",
        stateLabel: "ರಾಜ್ಯ",
        selectLabel: "ಉತ್ಪನ್ನ",
        colCommodity: "ಉತ್ಪನ್ನ",
        colMin: "ಕನಿಷ್ಠ (₹)",
        colMax: "ಗರಿಷ್ಠ (₹)",
        colAvg: "ಸರಾಸರಿ (₹)",
        colUpdated: "ಕೊನೆಯ ನವೀಕರಣ",
        analysisHeading: "ಪ್ರತಿ ಉತ್ಪನ್ನಕ್ಕೆ ಅತಿ ಹೆಚ್ಚು ಮತ್ತು ಅತಿ ಕಡಿಮೆ ಬೆಲೆಯ ಎಪಿಎಂಸಿ",
        analysisIntro: "ಮಾದರಿ ಬೆಲೆಯ ಆಧಾರದ ಮೇಲೆ ಹೋಲಿಕೆ (ಹೆಚ್ಚಿನ ವ್ಯಾಪಾರ ನಡೆದ ಬೆಲೆ).",
        colAnCommodity: "ಉತ್ಪನ್ನ",
        colHighMarket: "ಅತಿ ಹೆಚ್ಚು ಬೆಲೆಯ ಎಪಿಎಂಸಿ",
        colHighPrice: "ಬೆಲೆ (₹)",
        colLowMarket: "ಅತಿ ಕಡಿಮೆ ಬೆಲೆಯ ಎಪಿಎಂಸಿ",
        colLowPrice: "ಬೆಲೆ (₹)",
        colMarkets: "ಮಾರುಕಟ್ಟೆಗಳು",
        priceSource: "ಮೂಲ: ಅಗ್ಮಾರ್ಕ್‌ನೆಟ್ (ಭಾರತ ಸರ್ಕಾರ), data.gov.in ಮೂಲಕ. ಬೆಲೆ ₹ ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್ ಗೆ. ಸರಾಸರಿ ಎಂದರೆ ಮಾದರಿ ಬೆಲೆಗಳ ಸರಾಸರಿ."
    }
};

var messages = {
    en: {
        all: "All commodities",
        allIndia: "All India",
        loading: "Loading prices...",
        failed: "Could not load prices: ",
        missing: "No recent price available for: ",
        fallback1: " has not reported prices today, so the prices of ",
        fallback2: " are shown. You can choose another state."
    },
    kn: {
        all: "ಎಲ್ಲಾ ಉತ್ಪನ್ನಗಳು",
        allIndia: "ಇಡೀ ಭಾರತ",
        loading: "ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
        failed: "ಬೆಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಆಗಲಿಲ್ಲ: ",
        missing: "ಇತ್ತೀಚಿನ ಬೆಲೆ ಲಭ್ಯವಿಲ್ಲ: ",
        fallback1: " ಇಂದು ಬೆಲೆಗಳನ್ನು ವರದಿ ಮಾಡಿಲ್ಲ, ಆದ್ದರಿಂದ ",
        fallback2: " ರಾಜ್ಯದ ಬೆಲೆಗಳನ್ನು ತೋರಿಸಲಾಗಿದೆ. ನೀವು ಬೇರೆ ರಾಜ್ಯವನ್ನು ಆರಿಸಬಹುದು."
    }
};


// The state drop-down: All India and the states that have prices today
function showStateSelect() {
    var select = document.getElementById("stateSelect");
    select.innerHTML = "";

    var first = document.createElement("option");
    first.value = allIndia;
    first.textContent = messages[language].allIndia;
    select.appendChild(first);

    for (var i = 0; i < states.length; i++) {
        var option = document.createElement("option");
        option.value = states[i];
        option.textContent = states[i];
        select.appendChild(option);
    }

    if (shownState != "") {
        select.value = shownState;
    }
}


// Fills the commodity drop-down, keeping the chosen value
function showSelect() {
    var select = document.getElementById("commoditySelect");
    var chosen = select.value;

    select.innerHTML = "";

    var first = document.createElement("option");
    first.value = "all";
    first.textContent = messages[language].all;
    select.appendChild(first);

    for (var i = 0; i < prices.length; i++) {
        var option = document.createElement("option");
        option.value = prices[i].commodity;
        option.textContent = commodityName(prices[i].commodity);
        select.appendChild(option);
    }

    if (chosen != "") {
        select.value = chosen;
    }
}


// Fills the table rows for the chosen commodity
function showTable() {
    var chosen = document.getElementById("commoditySelect").value;
    var body = document.getElementById("priceBody");
    body.innerHTML = "";

    for (var i = 0; i < prices.length; i++) {
        if (chosen == "all" || chosen == prices[i].commodity) {

            var row = document.createElement("tr");
            row.innerHTML = "<td>" + commodityName(prices[i].commodity) + "</td>" +
                            "<td>" + prices[i].minPrice + "</td>" +
                            "<td>" + prices[i].maxPrice + "</td>" +
                            "<td>" + prices[i].avgPrice + "</td>" +
                            "<td>" + prices[i].lastUpdated + "</td>";
            body.appendChild(row);
        }
    }
}


function showMessage() {
    var message = document.getElementById("priceMessage");

    if (loading == true) {
        message.textContent = messages[language].loading;
    }
    else if (errorText != "") {
        message.textContent = messages[language].failed + errorText;
    }
    else if (missing.length > 0) {
        var names = [];
        for (var i = 0; i < missing.length; i++) {
            names.push(commodityName(missing[i]));
        }
        message.textContent = messages[language].missing + names.join(", ");
    }
    else {
        message.textContent = "";
    }
}


// Fills the table of the highest and lowest APMC for each commodity
function showAnalysis() {
    var body = document.getElementById("analysisBody");
    body.innerHTML = "";

    for (var i = 0; i < analysis.length; i++) {
        var item = analysis[i];
        var row = document.createElement("tr");
        row.innerHTML = "<td>" + commodityName(item.commodity) + "</td>" +
                        "<td>" + item.highest.market + " (" + item.highest.state + ")</td>" +
                        "<td>" + item.highest.price + "</td>" +
                        "<td>" + item.lowest.market + " (" + item.lowest.state + ")</td>" +
                        "<td>" + item.lowest.price + "</td>" +
                        "<td>" + item.marketCount + "</td>";
        body.appendChild(row);
    }
}


// Tells the visitor when the asked state had no prices today
function showStateNotice() {
    var notice = document.getElementById("stateNotice");

    if (askedState != "" && shownState != "" && askedState != shownState) {
        notice.textContent = askedState + messages[language].fallback1 + shownState + messages[language].fallback2;
        notice.classList.remove("hidden");
    }
    else {
        notice.textContent = "";
        notice.classList.add("hidden");
    }
}


function showPage() {
    setTexts(commonTexts);
    setTexts(pageTexts);
    showStateSelect();
    showStateNotice();
    showSelect();
    showTable();
    showAnalysis();
    showMessage();
}


async function loadPrices() {
    loading = true;
    errorText = "";
    showMessage();

    try {
        var link = "/api/prices";
        if (chosenState != "") {
            link = link + "?state=" + encodeURIComponent(chosenState);
        }

        var response = await fetch(link);
        var data = await response.json();

        if (data.success == false) {
            errorText = data.error;
        }
        else {
            prices = data.prices;
            analysis = data.analysis;
            missing = data.missing;
            states = data.states;
            shownState = data.state;
            askedState = data.requestedState;
        }
    }
    catch (error) {
        errorText = error.message;
    }

    loading = false;
    showPage();
}


// Choosing another state loads its prices
function changeState() {
    chosenState = document.getElementById("stateSelect").value;
    loadPrices();
}

document.getElementById("commoditySelect").addEventListener("change", showTable);
document.getElementById("stateSelect").addEventListener("change", changeState);

showPage();
loadPrices();

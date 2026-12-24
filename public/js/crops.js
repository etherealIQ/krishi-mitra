// Script for crops.html: gets crops from /api/crops and shows the details of the chosen crop

var crops = [];
var chosenCrop = 0;
var errorText = "";
var loading = true;

var pageTexts = {
    en: {
        pageLabel: "CULTIVATION",
        pageHeading: "Crop Advisory",
        pageIntro: "Choose a crop to read soil, sowing, irrigation and fertilizer guidance, and its common pests and diseases.",
        selectLabel: "Season"
    },
    kn: {
        pageLabel: "ಬೇಸಾಯ",
        pageHeading: "ಬೆಳೆ ಸಲಹೆ",
        pageIntro: "ಬೆಳೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ, ಮಣ್ಣು, ಬಿತ್ತನೆ, ನೀರಾವರಿ, ಗೊಬ್ಬರ ಮತ್ತು ಸಾಮಾನ್ಯ ಕೀಟ ಹಾಗೂ ರೋಗಗಳ ಮಾಹಿತಿ ಓದಿ.",
        selectLabel: "ಹಂಗಾಮು"
    }
};

var messages = {
    en: {
        allSeasons: "All seasons", loading: "Loading crops...", failed: "Could not load crops: ",
        season: "Season", duration: "Duration", days: "days", soil: "Soil", sowing: "Sowing",
        irrigation: "Irrigation", fertilizer: "Fertilizer", problems: "Common pests and diseases",
        symptoms: "Symptoms", control: "Control", pest: "Pest", disease: "Disease",
        none: "No crops found for this season.", months: "Months"
    },
    kn: {
        allSeasons: "ಎಲ್ಲಾ ಹಂಗಾಮುಗಳು", loading: "ಬೆಳೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...", failed: "ಬೆಳೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಆಗಲಿಲ್ಲ: ",
        season: "ಹಂಗಾಮು", duration: "ಅವಧಿ", days: "ದಿನಗಳು", soil: "ಮಣ್ಣು", sowing: "ಬಿತ್ತನೆ",
        irrigation: "ನೀರಾವರಿ", fertilizer: "ಗೊಬ್ಬರ", problems: "ಸಾಮಾನ್ಯ ಕೀಟ ಮತ್ತು ರೋಗಗಳು",
        symptoms: "ಲಕ್ಷಣಗಳು", control: "ನಿಯಂತ್ರಣ", pest: "ಕೀಟ", disease: "ರೋಗ",
        none: "ಈ ಹಂಗಾಮಿಗೆ ಯಾವುದೇ ಬೆಳೆ ಇಲ್ಲ.", months: "ತಿಂಗಳುಗಳು"
    }
};


// Fills the season drop-down. The season names come from the database.
function showSeasonSelect() {
    var select = document.getElementById("seasonSelect");
    var chosen = select.value;

    select.innerHTML = "";

    var first = document.createElement("option");
    first.value = "all";
    first.textContent = messages[language].allSeasons;
    select.appendChild(first);

    var added = [];

    for (var i = 0; i < crops.length; i++) {
        if (added.indexOf(crops[i].season_id) == -1) {
            added.push(crops[i].season_id);

            var option = document.createElement("option");
            option.value = crops[i].season_id;
            option.textContent = pick(crops[i], "season_name");
            select.appendChild(option);
        }
    }

    if (chosen != "") {
        select.value = chosen;
    }
}


// One button for each crop of the chosen season
function showCropList() {
    var season = document.getElementById("seasonSelect").value;
    var list = document.getElementById("cropList");
    list.innerHTML = "";

    var count = 0;

    for (var i = 0; i < crops.length; i++) {
        if (season == "all" || season == crops[i].season_id) {
            count = count + 1;

            var button = document.createElement("button");
            button.id = "crop" + crops[i].crop_id;
            button.textContent = pick(crops[i], "crop_name");
            button.setAttribute("onclick", "chooseCrop(" + crops[i].crop_id + ")");

            if (crops[i].crop_id == chosenCrop) {
                button.classList.add("active");
            }

            list.appendChild(button);
        }
    }

    if (count == 0 && loading == false && errorText == "") {
        list.textContent = messages[language].none;
    }
}


function changeSeason() {
    var season = document.getElementById("seasonSelect").value;

    // Select the first crop of the chosen season
    for (var i = 0; i < crops.length; i++) {
        if (season == "all" || season == crops[i].season_id) {
            chosenCrop = crops[i].crop_id;
            break;
        }
    }

    showCropList();
    showCropDetail();
}


function chooseCrop(id) {
    chosenCrop = id;
    showCropList();
    showCropDetail();
}


// Details of the chosen crop
function showCropDetail() {
    var detail = document.getElementById("cropDetail");
    var m = messages[language];
    var crop = null;

    for (var i = 0; i < crops.length; i++) {
        if (crops[i].crop_id == chosenCrop) {
            crop = crops[i];
        }
    }

    if (crop == null) {
        detail.innerHTML = "";
        return;
    }

    var rr = "<h3 id='cropName'>" + pick(crop, "crop_name") + "</h3>";
    rr = rr + "<p><strong>" + m.season + ":</strong> " + pick(crop, "season_name") + " (" + pick(crop, "months") + ")</p>";
    rr = rr + "<p><strong>" + m.duration + ":</strong> " + crop.duration_days + " " + m.days + "</p>";
    rr = rr + "<p><strong>" + m.soil + ":</strong> " + pick(crop, "soil") + "</p>";
    rr = rr + "<p><strong>" + m.sowing + ":</strong> " + pick(crop, "sowing") + "</p>";
    rr = rr + "<p><strong>" + m.irrigation + ":</strong> " + pick(crop, "irrigation") + "</p>";
    rr = rr + "<p><strong>" + m.fertilizer + ":</strong> " + pick(crop, "fertilizer") + "</p>";

    rr = rr + "<h4>" + m.problems + "</h4>";
    rr = rr + "<div id='problemList'>";

    for (var j = 0; j < crop.problems.length; j++) {
        var p = crop.problems[j];
        var type = m.pest;

        if (p.problem_type == "Disease") {
            type = m.disease;
        }

        rr = rr + "<div class='problem'>";
        rr = rr + "<h5>" + pick(p, "problem_name") + " <span class='tag'>" + type + "</span></h5>";
        rr = rr + "<p><strong>" + m.symptoms + ":</strong> " + pick(p, "symptoms") + "</p>";
        rr = rr + "<p><strong>" + m.control + ":</strong> " + pick(p, "control") + "</p>";
        rr = rr + "</div>";
    }

    rr = rr + "</div>";
    detail.innerHTML = rr;
}


function showMessage() {
    var message = document.getElementById("cropMessage");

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
    showSeasonSelect();
    showCropList();
    showCropDetail();
    showMessage();
}


async function loadCrops() {
    try {
        var response = await fetch("/api/crops");
        var data = await response.json();

        if (data.success == false) {
            errorText = data.error;
        }
        else {
            crops = data.crops;
            chosenCrop = crops[0].crop_id;
        }
    }
    catch (error) {
        errorText = error.message;
    }

    loading = false;
    showPage();
}

// Choosing another season shows only that season's crops
document.getElementById("seasonSelect").addEventListener("change", changeSeason);

showPage();
loadCrops();

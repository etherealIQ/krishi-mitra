// Script for schemes.html: gets schemes from /api/schemes and shows the details of the chosen scheme

var schemes = [];
var chosenScheme = 0;
var errorText = "";
var loading = true;

var pageTexts = {
    en: {
        pageLabel: "SUPPORT",
        pageHeading: "Government Schemes",
        pageIntro: "Choose a scheme to see what it does, who can apply, the documents needed and how to apply.",
        schemeNote: "Rules and amounts can change. Please confirm details on the official website or at your nearest agriculture office before applying."
    },
    kn: {
        pageLabel: "ಬೆಂಬಲ",
        pageHeading: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
        pageIntro: "ಯೋಜನೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ: ಅದು ಏನು ಮಾಡುತ್ತದೆ, ಯಾರು ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು, ಬೇಕಾದ ದಾಖಲೆಗಳು ಮತ್ತು ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ ತಿಳಿಯಿರಿ.",
        schemeNote: "ನಿಯಮಗಳು ಮತ್ತು ಮೊತ್ತಗಳು ಬದಲಾಗಬಹುದು. ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ಅಧಿಕೃತ ವೆಬ್ಸೈಟ್ ಅಥವಾ ಹತ್ತಿರದ ಕೃಷಿ ಕಚೇರಿಯಲ್ಲಿ ವಿವರಗಳನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ."
    }
};

var messages = {
    en: {
        loading: "Loading schemes...", failed: "Could not load schemes: ",
        category: "Category", launched: "Started in", purpose: "What it does", eligibility: "Who can apply",
        documents: "Documents needed", steps: "How to apply", where: "Where to apply", website: "Official website"
    },
    kn: {
        loading: "ಯೋಜನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...", failed: "ಯೋಜನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಆಗಲಿಲ್ಲ: ",
        category: "ವರ್ಗ", launched: "ಆರಂಭವಾದ ವರ್ಷ", purpose: "ಇದು ಏನು ಮಾಡುತ್ತದೆ", eligibility: "ಯಾರು ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು",
        documents: "ಬೇಕಾದ ದಾಖಲೆಗಳು", steps: "ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ", where: "ಎಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಬೇಕು", website: "ಅಧಿಕೃತ ವೆಬ್ಸೈಟ್"
    }
};


// One button for each scheme
function showSchemeList() {
    var list = document.getElementById("schemeList");
    list.innerHTML = "";

    for (var i = 0; i < schemes.length; i++) {
        var button = document.createElement("button");
        button.id = "scheme" + schemes[i].scheme_id;
        button.textContent = pick(schemes[i], "scheme_name");
        button.setAttribute("onclick", "chooseScheme(" + schemes[i].scheme_id + ")");

        if (schemes[i].scheme_id == chosenScheme) {
            button.classList.add("active");
        }

        list.appendChild(button);
    }
}


function chooseScheme(id) {
    chosenScheme = id;
    showSchemeList();
    showSchemeDetail();
}


// Details of the chosen scheme
function showSchemeDetail() {
    var detail = document.getElementById("schemeDetail");
    var m = messages[language];
    var scheme = null;

    for (var i = 0; i < schemes.length; i++) {
        if (schemes[i].scheme_id == chosenScheme) {
            scheme = schemes[i];
        }
    }

    if (scheme == null) {
        detail.innerHTML = "";
        return;
    }

    var rr = "<h3 id='schemeName'>" + pick(scheme, "scheme_name") + "</h3>";
    rr = rr + "<p><strong>" + m.category + ":</strong> " + pick(scheme, "category") +
              " &nbsp;|&nbsp; <strong>" + m.launched + ":</strong> " + scheme.launch_year + "</p>";

    rr = rr + "<h4>" + m.purpose + "</h4><p>" + pick(scheme, "purpose") + "</p>";
    rr = rr + "<h4>" + m.eligibility + "</h4><p>" + pick(scheme, "eligibility") + "</p>";

    rr = rr + "<h4>" + m.documents + "</h4><ul id='documentList'>";
    for (var j = 0; j < scheme.documents.length; j++) {
        rr = rr + "<li>" + pick(scheme.documents[j], "document_name") + "</li>";
    }
    rr = rr + "</ul>";

    // The steps are stored in one text, separated by |
    var steps = pick(scheme, "how_to_apply").split("|");

    rr = rr + "<h4>" + m.steps + "</h4><ol id='stepList'>";
    for (var k = 0; k < steps.length; k++) {
        rr = rr + "<li>" + steps[k] + "</li>";
    }
    rr = rr + "</ol>";

    rr = rr + "<h4>" + m.where + "</h4><p>" + pick(scheme, "where_to_apply") + "</p>";
    rr = rr + "<p><strong>" + m.website + ":</strong> <a id='schemeLinkOfficial' href='" + scheme.official_link +
              "' target='_blank'>" + scheme.official_link + "</a></p>";

    detail.innerHTML = rr;
}


function showMessage() {
    var message = document.getElementById("schemeMessage");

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
    showSchemeList();
    showSchemeDetail();
    showMessage();
}


async function loadSchemes() {
    try {
        var response = await fetch("/api/schemes");
        var data = await response.json();

        if (data.success == false) {
            errorText = data.error;
        }
        else {
            schemes = data.schemes;
            chosenScheme = schemes[0].scheme_id;
        }
    }
    catch (error) {
        errorText = error.message;
    }

    loading = false;
    showPage();
}

showPage();
loadSchemes();

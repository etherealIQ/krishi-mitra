// Admin dashboard script: loads all data, and lets the Admin add, edit and delete records.
// The Manager only sees the Overview tab.

var token = localStorage.getItem("adminToken");
var role = localStorage.getItem("adminRole");
var data = {};
var editingId = {};

var adminMessage = document.getElementById("adminMessage");

// The input ids are the same as the database column names
var formFields = {
    crop: ["crop_name_en", "crop_name_kn", "season_id", "duration_days", "soil_en", "soil_kn",
           "sowing_en", "sowing_kn", "irrigation_en", "irrigation_kn", "fertilizer_en", "fertilizer_kn"],
    problem: ["problem_name_en", "problem_name_kn", "problem_type",
              "symptoms_en", "symptoms_kn", "control_en", "control_kn"],
    scheme: ["scheme_name_en", "scheme_name_kn", "category_en", "category_kn", "launch_year", "official_link",
             "purpose_en", "purpose_kn", "eligibility_en", "eligibility_kn",
             "how_to_apply_en", "how_to_apply_kn", "where_to_apply_en", "where_to_apply_kn"],
    document: ["document_name_en", "document_name_kn"]
};

var titles = {
    crop: "crop",
    problem: "pest or disease",
    scheme: "scheme",
    document: "document"
};

var tabNames = ["overview", "crops", "problems", "schemes", "documents"];


// Not logged in: go to the login page
if (token == null) {
    window.location.href = "login.html";
}
else {
    startPage();
}

function startPage() {
    document.getElementById("adminInfo").textContent = localStorage.getItem("adminName") + " (" + role + ")";

    if (role == "Admin") {
        document.getElementById("roleLabel").textContent = "ADMIN AREA";
        document.getElementById("pageHeading").textContent = "Admin Dashboard";
        document.getElementById("pageIntro").textContent = "Add, edit or delete data. Every change is saved straight into the database.";
    }
    else {
        document.getElementById("roleLabel").textContent = "MANAGER AREA";
        document.getElementById("pageHeading").textContent = "Manager Dashboard";
        document.getElementById("pageIntro").textContent = "View-only overview of the data and who added it. Only the Admin can change data.";

        // The Manager only gets the Overview tab
        for (var i = 1; i < tabNames.length; i++) {
            document.getElementById("tab_" + tabNames[i]).classList.add("hidden");
        }
    }

    loadData();
}


// Sends a request with the login token. A 401 means the login has expired.
async function sendRequest(url, body) {
    var options = { headers: { "Authorization": token } };

    if (body != null) {
        options.method = "POST";
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(body);
    }

    var response = await fetch(url, options);

    if (response.status == 401) {
        clearLogin();
        window.location.href = "login.html";
        return { success: false, error: "Please log in again." };
    }

    return await response.json();
}

function clearLogin() {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminName");
    localStorage.removeItem("adminRole");
}

async function logout() {
    try {
        await sendRequest("/api/logout", {});
    }
    catch (error) {
    }
    clearLogin();
    window.location.href = "login.html";
}

function showMessage(text, isError) {
    adminMessage.textContent = text;
    adminMessage.className = isError ? "message error" : "message success";
}


async function loadData() {
    try {
        var result = await sendRequest("/api/admin/data", null);

        if (result.success == false) {
            showMessage(result.error, true);
            return;
        }
        data = result;
        showAll();
    }
    catch (error) {
        showMessage("Could not load the data. Is the server running?", true);
    }
}


function showTab(name) {
    for (var i = 0; i < tabNames.length; i++) {
        document.getElementById("section_" + tabNames[i]).classList.add("hidden");
        document.getElementById("tab_" + tabNames[i]).classList.remove("active");
    }
    document.getElementById("section_" + name).classList.remove("hidden");
    document.getElementById("tab_" + name).classList.add("active");
    adminMessage.textContent = "";
    adminMessage.className = "message";
}


// Finds the English name of a record from its id
function nameOf(list, idColumn, nameColumn, id) {
    for (var i = 0; i < list.length; i++) {
        if (list[i][idColumn] == id) {
            return list[i][nameColumn];
        }
    }
    return "";
}

function namesOfIds(list, idColumn, nameColumn, ids) {
    var names = [];
    for (var i = 0; i < ids.length; i++) {
        names.push(nameOf(list, idColumn, nameColumn, ids[i]));
    }
    return names.join(", ");
}

function formatDate(text) {
    return String(text).replace("T", " ").substring(0, 16);
}

// Adds one row to a table body. Cells are plain text, so nothing typed can run as HTML.
function addRow(bodyId, cells, buttonsFor) {
    var row = document.createElement("tr");

    for (var i = 0; i < cells.length; i++) {
        var cell = document.createElement("td");
        cell.textContent = cells[i];
        row.appendChild(cell);
    }

    if (buttonsFor != null) {
        var last = document.createElement("td");

        var editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.id = "edit_" + buttonsFor.name + "_" + buttonsFor.id;
        editButton.className = "small-button";
        editButton.onclick = function() { startEdit(buttonsFor.name, buttonsFor.id); };

        var deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.id = "delete_" + buttonsFor.name + "_" + buttonsFor.id;
        deleteButton.className = "small-button danger";
        deleteButton.onclick = function() { deleteRecord(buttonsFor.name, buttonsFor.id); };

        last.appendChild(editButton);
        last.appendChild(deleteButton);
        row.appendChild(last);
    }

    document.getElementById(bodyId).appendChild(row);
}

function emptyTable(bodyId) {
    document.getElementById(bodyId).innerHTML = "";
}


function showAll() {
    showOverview();

    if (role != "Admin") {
        return;
    }
    showCropTable();
    showProblemTable();
    showSchemeTable();
    showDocumentTable();
    fillSeasonSelect();
    buildChecks("problemChecks", "problem_check", data.problems, "problem_id", "problem_name_en");
    buildChecks("documentChecks", "document_check", data.documents, "document_id", "document_name_en");
}

function showOverview() {
    document.getElementById("countCrops").textContent = data.crops.length;
    document.getElementById("countProblems").textContent = data.problems.length;
    document.getElementById("countSchemes").textContent = data.schemes.length;
    document.getElementById("countDocuments").textContent = data.documents.length;
    document.getElementById("countUsers").textContent = data.users.length;

    emptyTable("overviewCropBody");
    for (var i = 0; i < data.crops.length; i++) {
        var c = data.crops[i];
        addRow("overviewCropBody", [c.crop_name_en, nameOf(data.seasons, "season_id", "season_name", c.season_id),
                                    c.added_by_name, formatDate(c.added_on)], null);
    }

    emptyTable("overviewSchemeBody");
    for (var j = 0; j < data.schemes.length; j++) {
        var s = data.schemes[j];
        addRow("overviewSchemeBody", [s.scheme_name_en, s.category_en, s.added_by_name, formatDate(s.added_on)], null);
    }

    emptyTable("overviewUserBody");
    for (var k = 0; k < data.users.length; k++) {
        var u = data.users[k];
        addRow("overviewUserBody", [u.username, u.full_name, u.role_name], null);
    }
}

function showCropTable() {
    emptyTable("cropBody");
    for (var i = 0; i < data.crops.length; i++) {
        var c = data.crops[i];
        addRow("cropBody", [c.crop_id, c.crop_name_en, nameOf(data.seasons, "season_id", "season_name", c.season_id),
                            c.duration_days, namesOfIds(data.problems, "problem_id", "problem_name_en", c.problemIds),
                            c.added_by_name], { name: "crop", id: c.crop_id });
    }
}

function showProblemTable() {
    emptyTable("problemBody");
    for (var i = 0; i < data.problems.length; i++) {
        var p = data.problems[i];
        addRow("problemBody", [p.problem_id, p.problem_name_en, p.problem_type], { name: "problem", id: p.problem_id });
    }
}

function showSchemeTable() {
    emptyTable("schemeBody");
    for (var i = 0; i < data.schemes.length; i++) {
        var s = data.schemes[i];
        addRow("schemeBody", [s.scheme_id, s.scheme_name_en, s.category_en, s.launch_year,
                              namesOfIds(data.documents, "document_id", "document_name_en", s.documentIds),
                              s.added_by_name], { name: "scheme", id: s.scheme_id });
    }
}

function showDocumentTable() {
    emptyTable("documentBody");
    for (var i = 0; i < data.documents.length; i++) {
        var d = data.documents[i];
        addRow("documentBody", [d.document_id, d.document_name_en, d.document_name_kn], { name: "document", id: d.document_id });
    }
}

function fillSeasonSelect() {
    var select = document.getElementById("season_id");
    select.innerHTML = "";

    for (var i = 0; i < data.seasons.length; i++) {
        var option = document.createElement("option");
        option.value = data.seasons[i].season_id;
        option.textContent = data.seasons[i].season_name;
        select.appendChild(option);
    }
}

// Builds a list of checkboxes (pests for a crop, documents for a scheme)
function buildChecks(boxId, prefix, list, idColumn, nameColumn) {
    var box = document.getElementById(boxId);
    box.innerHTML = "";

    for (var i = 0; i < list.length; i++) {
        var label = document.createElement("label");
        var check = document.createElement("input");
        check.type = "checkbox";
        check.id = prefix + "_" + list[i][idColumn];
        check.value = list[i][idColumn];

        label.appendChild(check);
        label.appendChild(document.createTextNode(" " + list[i][nameColumn]));
        box.appendChild(label);
    }
}

function getChecked(prefix, list, idColumn) {
    var ids = [];
    for (var i = 0; i < list.length; i++) {
        if (document.getElementById(prefix + "_" + list[i][idColumn]).checked) {
            ids.push(list[i][idColumn]);
        }
    }
    return ids;
}

function setChecked(prefix, list, idColumn, ids) {
    for (var i = 0; i < list.length; i++) {
        document.getElementById(prefix + "_" + list[i][idColumn]).checked = ids.indexOf(list[i][idColumn]) != -1;
    }
}


// Forms

function clearForm(name) {
    var fields = formFields[name];
    for (var i = 0; i < fields.length; i++) {
        var input = document.getElementById(fields[i]);
        if (input.tagName == "SELECT") {
            input.selectedIndex = 0;
        }
        else {
            input.value = "";
        }
    }

    if (name == "crop") {
        setChecked("problem_check", data.problems, "problem_id", []);
    }
    if (name == "scheme") {
        setChecked("document_check", data.documents, "document_id", []);
    }

    editingId[name] = null;
    document.getElementById(name + "FormTitle").textContent = "Add new " + titles[name];
    document.getElementById("save" + capital(name)).textContent = "Save " + titles[name];
}

function capital(name) {
    return name.charAt(0).toUpperCase() + name.substring(1);
}

function findRecord(name, id) {
    var list = data[name + "s"];
    var idColumn = name == "problem" ? "problem_id" : name + "_id";

    for (var i = 0; i < list.length; i++) {
        if (list[i][idColumn] == id) {
            return list[i];
        }
    }
    return null;
}

function startEdit(name, id) {
    var record = findRecord(name, id);
    var fields = formFields[name];

    for (var i = 0; i < fields.length; i++) {
        document.getElementById(fields[i]).value = record[fields[i]];
    }

    if (name == "crop") {
        setChecked("problem_check", data.problems, "problem_id", record.problemIds);
    }
    if (name == "scheme") {
        setChecked("document_check", data.documents, "document_id", record.documentIds);
    }

    editingId[name] = id;
    document.getElementById(name + "FormTitle").textContent = "Edit " + titles[name] + " (ID " + id + ")";
    document.getElementById("save" + capital(name)).textContent = "Update " + titles[name];
    document.getElementById(name + "Form").scrollIntoView();
}

async function saveForm(name) {
    var body = {};
    var fields = formFields[name];

    for (var i = 0; i < fields.length; i++) {
        body[fields[i]] = document.getElementById(fields[i]).value.trim();
    }

    if (name == "crop") {
        body.problemIds = getChecked("problem_check", data.problems, "problem_id");
    }
    if (name == "scheme") {
        body.documentIds = getChecked("document_check", data.documents, "document_id");
    }

    var url = "/api/admin/" + name + "/add";
    if (editingId[name] != null) {
        url = "/api/admin/" + name + "/update";
        body.id = editingId[name];
    }

    try {
        var result = await sendRequest(url, body);

        if (result.success == false) {
            showMessage(result.error, true);
            return;
        }

        showMessage("Saved successfully.", false);
        clearForm(name);
        await loadData();
    }
    catch (error) {
        showMessage("Could not reach the server.", true);
    }
}

async function deleteRecord(name, id) {
    if (confirm("Delete this " + titles[name] + "? This cannot be undone.") == false) {
        return;
    }

    try {
        var result = await sendRequest("/api/admin/" + name + "/delete", { id: id });

        if (result.success == false) {
            showMessage(result.error, true);
            return;
        }

        showMessage("Deleted successfully.", false);
        await loadData();
    }
    catch (error) {
        showMessage("Could not reach the server.", true);
    }
}

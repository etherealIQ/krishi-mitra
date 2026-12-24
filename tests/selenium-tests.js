// Selenium (JavaScript) tests for Krishi Mitra.
// Run: npm install, start the website (npm start in the main folder), then: npm test
// Options (environment variables): BROWSER=chrome|firefox   HEADLESS=0 (show the browser)
//                                  BASE_URL=http://localhost:3000   CHROME_BIN=path to chrome

var fs = require("fs");
var assert = require("assert");
var webdriver = require("selenium-webdriver");
var chrome = require("selenium-webdriver/chrome");
var firefox = require("selenium-webdriver/firefox");

var By = webdriver.By;
var until = webdriver.until;

var BASE = process.env.BASE_URL || "http://localhost:3000";
var BROWSER = process.env.BROWSER || "chrome";
var HEADLESS = process.env.HEADLESS != "0";
var driver;
var results = [];

if (!fs.existsSync("screenshots")) {
    fs.mkdirSync("screenshots");
}


// ---------- helpers ----------

async function startBrowser() {
    var builder = new webdriver.Builder().forBrowser(BROWSER);

    if (BROWSER == "chrome") {
        var options = new chrome.Options();
        if (process.env.CHROME_BIN) { options.setChromeBinaryPath(process.env.CHROME_BIN); }
        if (HEADLESS) { options.addArguments("--headless=new"); }
        options.addArguments("--no-sandbox", "--disable-dev-shm-usage", "--window-size=1366,900");
        builder.setChromeOptions(options);
    }
    else {
        var ffOptions = new firefox.Options();
        if (HEADLESS) { ffOptions.addArguments("-headless"); }
        builder.setFirefoxOptions(ffOptions);
    }

    driver = await builder.build();
    await driver.manage().window().setRect({ width: 1366, height: 900 });
    await driver.manage().setTimeouts({ implicit: 0, pageLoad: 30000 });
}

async function open(page) {
    await driver.get(BASE + "/" + page);
}

async function byId(id) {
    return await driver.wait(until.elementLocated(By.id(id)), 8000);
}

async function textOf(id) {
    var element = await byId(id);
    return await element.getText();
}

async function type(id, value) {
    var element = await byId(id);
    await element.clear();
    if (value !== "") { await element.sendKeys(value); }
}

async function click(id) {
    var element = await byId(id);
    await driver.executeScript("arguments[0].scrollIntoView({block:'center', behavior:'instant'});", element);
    await element.click();
}

async function select(id, value) {
    var element = await byId(id);
    await element.findElement(By.css("option[value='" + value + "']")).click();
}

// Waits until the text of an element satisfies a test
async function waitText(id, test, seconds) {
    await driver.wait(async function() {
        var text = await textOf(id);
        return test(text);
    }, (seconds || 8) * 1000);
}

async function countChildren(id) {
    var element = await byId(id);
    var children = await element.findElements(By.xpath("./*"));
    return children.length;
}

async function exists(id) {
    var found = await driver.findElements(By.id(id));
    return found.length > 0;
}

async function shot(name) {
    var image = await driver.takeScreenshot();
    fs.writeFileSync("screenshots/" + name + ".png", image, "base64");
}

async function clearLogin() {
    await open("login.html");
    await driver.executeScript("localStorage.clear();");
}

async function login(user, pass) {
    await clearLogin();
    await open("login.html");
    await type("username", user);
    await type("password", pass);
    await click("loginButton");
}

async function loginAs(user, pass) {
    await login(user, pass);
    await driver.wait(until.urlContains("admin.html"), 8000);
    await byId("adminInfo");
    await driver.wait(async function() {
        return (await textOf("adminInfo")).length > 0;
    }, 8000);
    // wait until the data tables are filled
    await driver.wait(async function() {
        return (await textOf("countCrops")) != "0";
    }, 8000);
}

async function showTab(name) {
    await click("tab_" + name);
}

async function message() {
    return await textOf("adminMessage");
}

// Fills the crop form (all fields are English + Kannada)
async function fillCrop(name, days) {
    await type("crop_name_en", name);
    await type("crop_name_kn", "ಪರೀಕ್ಷೆ");
    await select("season_id", "1");
    await type("duration_days", days);
    var parts = ["soil", "sowing", "irrigation", "fertilizer"];
    for (var i = 0; i < parts.length; i++) {
        await type(parts[i] + "_en", "Test text");
        await type(parts[i] + "_kn", "ಪರೀಕ್ಷೆ");
    }
}

// Fills the scheme form
async function fillScheme(name, year) {
    await type("scheme_name_en", name);
    await type("scheme_name_kn", "ಪರೀಕ್ಷೆ");
    await type("category_en", "Test");
    await type("category_kn", "ಪರೀಕ್ಷೆ");
    await type("launch_year", year);
    await type("official_link", "https://example.com");
    var parts = ["purpose", "eligibility", "how_to_apply", "where_to_apply"];
    for (var i = 0; i < parts.length; i++) {
        await type(parts[i] + "_en", "Test text");
        await type(parts[i] + "_kn", "ಪರೀಕ್ಷೆ");
    }
}

// Finds the delete button of the row that contains the given text and clicks it
async function deleteRowWith(bodyId, text) {
    var rows = await (await byId(bodyId)).findElements(By.css("tr"));
    for (var i = 0; i < rows.length; i++) {
        var rowText = await rows[i].getText();
        if (rowText.indexOf(text) != -1) {
            var button = await rows[i].findElement(By.css("button.danger"));
            await driver.executeScript("arguments[0].scrollIntoView({block:'center', behavior:'instant'});", button);
            await button.click();
            // confirm() dialog
            await driver.wait(until.alertIsPresent(), 5000);
            await driver.switchTo().alert().accept();
            await driver.wait(async function() {
                var now = await (await byId(bodyId)).getText();
                return now.indexOf(text) == -1;
            }, 8000);
            return true;
        }
    }
    return false;
}

async function editRowWith(bodyId, text) {
    var rows = await (await byId(bodyId)).findElements(By.css("tr"));
    for (var i = 0; i < rows.length; i++) {
        var rowText = await rows[i].getText();
        if (rowText.indexOf(text) != -1) {
            var button = await rows[i].findElement(By.css("button.small-button"));
            await driver.executeScript("arguments[0].scrollIntoView({block:'center', behavior:'instant'});", button);
            await button.click();
            return true;
        }
    }
    return false;
}

async function api(path) {
    return await driver.executeAsyncScript(
        "var done = arguments[arguments.length - 1];" +
        "fetch('" + path + "').then(function(r){ return r.json(); }).then(done);");
}


// ---------- test list ----------
// Each test: id, title, function. A test passes when no assertion fails.

var tests = [];
function test(id, title, run) {
    tests.push({ id: id, title: title, run: run });
}

// ----- Functional tests -----

test("FT-01", "Home page loads with the website name and menu", async function() {
    await open("index.html");
    assert.ok((await textOf("websiteName")).indexOf("Krishi Mitra") != -1);
    assert.equal(await textOf("navPrices"), "Market Prices");
    await shot("home");
});

test("FT-02", "Prices page shows the price table, the real data notice (Agmarknet) and the highest / lowest APMC table", async function() {
    await open("prices.html");
    await driver.wait(async function() { return (await countChildren("priceBody")) >= 1; }, 20000);
    var notice = await textOf("dataNotice");
    assert.ok(notice.indexOf("Agmarknet") != -1);
    assert.ok(notice.indexOf("DEMO") == -1);
    assert.ok((await countChildren("analysisBody")) >= 1);
    await shot("prices");
});

test("FT-03", "Prices page: choosing one commodity shows only 1 row", async function() {
    await open("prices.html");
    await driver.wait(async function() { return (await countChildren("priceBody")) >= 1; }, 20000);
    var options = await (await byId("commoditySelect")).findElements(By.css("option"));
    var name = await options[1].getAttribute("value");
    await select("commoditySelect", name);
    await driver.wait(async function() { return (await countChildren("priceBody")) == 1; }, 5000);
    assert.ok((await textOf("priceBody")).indexOf(name) != -1);
});

test("FT-04", "Crops page lists 6 crops and shows the details of Chilli", async function() {
    await open("crops.html");
    await driver.wait(async function() { return (await countChildren("cropList")) == 6; }, 8000);
    await click("crop3");
    await waitText("cropDetail", function(t) { return t.indexOf("Chilli") != -1; });
    var detail = await textOf("cropDetail");
    assert.ok(detail.indexOf("Soil") != -1 && detail.indexOf("Irrigation") != -1);
    await shot("crops");
});

test("FT-05", "Crops page: Rabi season filter shows 1 crop", async function() {
    await open("crops.html");
    await driver.wait(async function() { return (await countChildren("cropList")) == 6; }, 8000);
    await select("seasonSelect", "2");
    await driver.wait(async function() { return (await countChildren("cropList")) == 1; }, 5000);
});

test("FT-06", "Schemes page lists 5 schemes and shows documents of PM-KISAN", async function() {
    await open("schemes.html");
    await driver.wait(async function() { return (await countChildren("schemeList")) == 5; }, 8000);
    await click("scheme1");
    await waitText("schemeDetail", function(t) { return t.indexOf("PM-KISAN") != -1; });
    assert.ok((await textOf("schemeDetail")).indexOf("Aadhaar") != -1);
    await shot("schemes");
});

test("FT-07", "Weather page shows current weather, alerts and a 7-day forecast", async function() {
    await open("weather.html");
    await driver.wait(async function() { return (await countChildren("forecastBody")) == 7; }, 10000);
    assert.ok((await countChildren("currentBoxes")) > 0);
    await driver.wait(async function() { return (await countChildren("alertsList")) > 0; }, 8000);
    await shot("weather");
});

test("FT-08", "Language button switches the page to Kannada and back to English", async function() {
    await open("index.html");
    await driver.executeScript("localStorage.clear();");
    await open("index.html");
    await click("languageButton");
    await driver.wait(async function() { return (await textOf("languageButton")) == "English"; }, 5000);
    assert.notEqual(await textOf("navHome"), "Home");
    await shot("home-kannada");
    await click("languageButton");
    await driver.wait(async function() { return (await textOf("navHome")) == "Home"; }, 5000);
});

test("FT-09", "Admin logs in with correct username and password", async function() {
    await loginAs("admin", "admin123");
    assert.equal(await textOf("pageHeading"), "Admin Dashboard");
    assert.ok((await textOf("adminInfo")).indexOf("Admin") != -1);
    await shot("admin-dashboard");
});

test("FT-10", "Login is rejected for a wrong password", async function() {
    await login("admin", "wrong-password");
    await waitText("loginMessage", function(t) { return t.length > 0 && t != "Logging in..."; });
    assert.equal(await textOf("loginMessage"), "Wrong username or password.");
    assert.ok((await driver.getCurrentUrl()).indexOf("login.html") != -1);
    await shot("login-error");
});

test("FT-11", "Manager sees only the Overview (view only, no edit buttons)", async function() {
    await loginAs("manager", "manager123");
    assert.equal(await textOf("pageHeading"), "Manager Dashboard");
    assert.equal(await (await byId("tab_crops")).isDisplayed(), false);
    assert.equal(await exists("edit_crop_1"), false);
    assert.ok((await textOf("overviewUserBody")).indexOf("Manager") != -1);
    await shot("manager-dashboard");
});

test("FT-12", "Admin adds a crop and it appears on the public Crops page", async function() {
    await loginAs("admin", "admin123");
    await showTab("crops");
    await fillCrop("Selenium Test Crop", "90");
    await click("saveCrop");
    await waitText("adminMessage", function(t) { return t.indexOf("Saved") != -1; });
    await open("crops.html");
    await driver.wait(async function() { return (await countChildren("cropList")) == 7; }, 8000);
    assert.ok((await textOf("cropList")).indexOf("Selenium Test Crop") != -1);
    await shot("crops-after-add");
});

test("FT-13", "Admin edits the crop and the new name is saved", async function() {
    await loginAs("admin", "admin123");
    await showTab("crops");
    assert.ok(await editRowWith("cropBody", "Selenium Test Crop"));
    await type("crop_name_en", "Selenium Crop Edited");
    await click("saveCrop");
    await waitText("adminMessage", function(t) { return t.indexOf("Saved") != -1; });
    assert.ok((await textOf("cropBody")).indexOf("Selenium Crop Edited") != -1);
});

test("FT-14", "Admin deletes the crop and it is removed from the Crops page", async function() {
    await loginAs("admin", "admin123");
    await showTab("crops");
    assert.ok(await deleteRowWith("cropBody", "Selenium Crop Edited"));
    await open("crops.html");
    await driver.wait(async function() { return (await countChildren("cropList")) == 6; }, 8000);
});

test("FT-15", "Logout ends the session and admin page needs login again", async function() {
    await loginAs("admin", "admin123");
    await click("logoutButton");
    await driver.wait(until.urlContains("login.html"), 8000);
    await open("admin.html");
    await driver.wait(until.urlContains("login.html"), 8000);
});

// ----- UI tests -----

test("UI-01", "Menu links open the correct pages", async function() {
    await open("index.html");
    await click("navCrops");
    await driver.wait(until.urlContains("crops.html"), 5000);
    await click("navSchemes");
    await driver.wait(until.urlContains("schemes.html"), 5000);
    await click("navWeather");
    await driver.wait(until.urlContains("weather.html"), 5000);
});

test("UI-02", "Footer Admin Login link opens the login page", async function() {
    await open("schemes.html");
    await click("footerAdmin");
    await driver.wait(until.urlContains("login.html"), 5000);
});

test("UI-03", "Login page has username and password fields and hides the password", async function() {
    await clearLogin();
    await open("login.html");
    assert.equal(await (await byId("username")).getAttribute("type"), "text");
    assert.equal(await (await byId("password")).getAttribute("type"), "password");
    assert.ok(await exists("loginButton"));
});

test("UI-04", "Prices page shows the data notice in Kannada too", async function() {
    await open("prices.html");
    await click("languageButton");
    await waitText("dataNotice", function(t) { return /[\u0C80-\u0CFF]/.test(t); });
    await click("languageButton");
});

test("UI-05", "Pages fit a phone screen (375 px) without sideways scrolling", async function() {
    await driver.manage().window().setRect({ width: 375, height: 800 });
    var pages = ["index.html", "prices.html", "crops.html", "schemes.html", "weather.html"];
    for (var i = 0; i < pages.length; i++) {
        await open(pages[i]);
        await driver.sleep(600);
        var wide = await driver.executeScript(
            "return document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;");
        assert.equal(wide, false, pages[i] + " scrolls sideways");
    }
    await open("crops.html");
    await shot("crops-mobile");
    await driver.manage().window().setRect({ width: 1366, height: 900 });
});

test("UI-06", "Admin crop form has both English and Kannada fields", async function() {
    await loginAs("admin", "admin123");
    await showTab("crops");
    var ids = ["crop_name_en", "crop_name_kn", "soil_en", "soil_kn", "sowing_en", "sowing_kn",
               "irrigation_en", "irrigation_kn", "fertilizer_en", "fertilizer_kn"];
    for (var i = 0; i < ids.length; i++) {
        assert.ok(await exists(ids[i]), ids[i] + " missing");
    }
    await shot("admin-crop-form");
});

// ----- Validation tests (Equivalence Partitioning and Boundary Value Analysis) -----

test("EP-01", "Login with empty username and password is rejected", async function() {
    await login("", "");
    await waitText("loginMessage", function(t) { return t.length > 0; });
    assert.equal(await textOf("loginMessage"), "Enter your username and password.");
});

test("EP-02", "Login with an unknown username is rejected", async function() {
    await login("nobody", "admin123");
    await waitText("loginMessage", function(t) { return t.length > 0 && t != "Logging in..."; });
    assert.equal(await textOf("loginMessage"), "Wrong username or password.");
});

test("EP-03", "Crop with an empty Kannada name is rejected", async function() {
    await loginAs("admin", "admin123");
    await showTab("crops");
    await fillCrop("EP Crop", "100");
    await type("crop_name_kn", "");
    await click("saveCrop");
    await waitText("adminMessage", function(t) { return t.indexOf("Please fill") != -1; });
});

test("BVA-01", "Crop duration 0 days (just below the valid minimum) is rejected", async function() {
    await loginAs("admin", "admin123");
    await showTab("crops");
    await fillCrop("BVA Crop", "0");
    await click("saveCrop");
    await waitText("adminMessage", function(t) { return t.indexOf("Duration") != -1; });
});

test("EP-04", "Crop duration -5 days (negative class) is rejected", async function() {
    await loginAs("admin", "admin123");
    await showTab("crops");
    await fillCrop("EP Negative Crop", "-5");
    await click("saveCrop");
    await waitText("adminMessage", function(t) { return t.indexOf("Duration") != -1; });
});

test("BVA-02", "Crop duration 1 day (minimum valid value) is accepted", async function() {
    await loginAs("admin", "admin123");
    await showTab("crops");
    await fillCrop("BVA One Day Crop", "1");
    await click("saveCrop");
    await waitText("adminMessage", function(t) { return t.indexOf("Saved") != -1; });
    assert.ok(await deleteRowWith("cropBody", "BVA One Day Crop"));
});

// Launch year must be from 1900 to 2100. Values: 1899, 1900, 1901, 2099, 2100, 2101
var yearCases = [
    { id: "BVA-03", year: "1899", valid: false },
    { id: "BVA-04", year: "1900", valid: true },
    { id: "BVA-05", year: "1901", valid: true },
    { id: "BVA-06", year: "2099", valid: true },
    { id: "BVA-07", year: "2100", valid: true },
    { id: "BVA-08", year: "2101", valid: false }
];

yearCases.forEach(function(c) {
    var title = "Scheme launch year " + c.year + (c.valid ? " is accepted" : " is rejected");
    test(c.id, title, async function() {
        await loginAs("admin", "admin123");
        await showTab("schemes");
        var name = "BVA Scheme " + c.year;
        await fillScheme(name, c.year);
        await click("saveScheme");
        if (c.valid) {
            await waitText("adminMessage", function(t) { return t.indexOf("Saved") != -1; });
            assert.ok(await deleteRowWith("schemeBody", name));
        }
        else {
            await waitText("adminMessage", function(t) { return t.indexOf("Launch year") != -1; });
        }
    });
});

test("EP-05", "Duplicate crop name is rejected", async function() {
    await loginAs("admin", "admin123");
    await showTab("crops");
    await fillCrop("Maize", "100");
    await click("saveCrop");
    await waitText("adminMessage", function(t) { return t.indexOf("already exists") != -1; });
});

// ----- Performance tests -----

test("PF-01", "Every public page loads in less than 3 seconds", async function() {
    var pages = ["index.html", "prices.html", "crops.html", "schemes.html", "weather.html"];
    for (var i = 0; i < pages.length; i++) {
        var start = Date.now();
        await open(pages[i]);
        await driver.wait(async function() {
            return (await driver.executeScript("return document.readyState;")) == "complete";
        }, 10000);
        var time = Date.now() - start;
        console.log("      " + pages[i] + ": " + time + " ms");
        assert.ok(time < 3000, pages[i] + " took " + time + " ms");
    }
});

test("PF-02", "Crops API answers in less than 1 second (average of 20 calls)", async function() {
    await open("index.html");
    var average = await driver.executeAsyncScript(
        "var done = arguments[arguments.length - 1];" +
        "var start = performance.now(); var count = 0;" +
        "function next() { fetch('/api/crops').then(function(r){ return r.json(); }).then(function() {" +
        "count++; if (count < 20) { next(); } else { done((performance.now() - start) / 20); } }); }" +
        "next();");
    console.log("      average: " + Math.round(average) + " ms");
    assert.ok(average < 1000);
});

test("PF-03", "50 users open the Schemes API at the same time and all get a reply", async function() {
    await open("index.html");
    var result = await driver.executeAsyncScript(
        "var done = arguments[arguments.length - 1];" +
        "var start = performance.now(); var jobs = [];" +
        "for (var i = 0; i < 50; i++) { jobs.push(fetch('/api/schemes').then(function(r){ return r.status; })); }" +
        "Promise.all(jobs).then(function(codes) { done({ codes: codes, time: performance.now() - start }); });");
    var good = result.codes.filter(function(code) { return code == 200; }).length;
    console.log("      " + good + " of 50 replies were OK, total time " + Math.round(result.time) + " ms");
    assert.equal(good, 50);
    assert.ok(result.time < 3000);
});

test("PF-04", "Login answers in less than 1 second", async function() {
    await open("login.html");
    var time = await driver.executeAsyncScript(
        "var done = arguments[arguments.length - 1];" +
        "var start = performance.now();" +
        "fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }," +
        "body: JSON.stringify({ username: 'admin', password: 'admin123' }) })" +
        ".then(function(r){ return r.json(); }).then(function() { done(performance.now() - start); });");
    console.log("      login time: " + Math.round(time) + " ms");
    assert.ok(time < 1000);
});


// ---------- run ----------

async function main() {
    await startBrowser();
    console.log("Browser: " + BROWSER + "   Website: " + BASE + "\n");

    for (var i = 0; i < tests.length; i++) {
        var t = tests[i];
        var start = Date.now();
        var status = "PASS";
        var note = "";

        try {
            await t.run();
        }
        catch (error) {
            status = "FAIL";
            note = String(error.message).split("\n")[0];
            try { await driver.switchTo().alert().dismiss(); } catch (e) { }
            try { await shot("FAIL-" + t.id); } catch (e) { }
        }

        var seconds = ((Date.now() - start) / 1000).toFixed(1);
        console.log(status + "  " + t.id + "  " + t.title + "  (" + seconds + " s)" + (note ? "\n      " + note : ""));
        results.push({ id: t.id, title: t.title, status: status, seconds: seconds, note: note });
    }

    await driver.quit();

    var passed = results.filter(function(r) { return r.status == "PASS"; }).length;
    console.log("\nTotal: " + results.length + "   Passed: " + passed + "   Failed: " + (results.length - passed));

    fs.writeFileSync("results-" + BROWSER + ".json", JSON.stringify({ browser: BROWSER, results: results }, null, 2));
    process.exit(passed == results.length ? 0 : 1);
}

main();

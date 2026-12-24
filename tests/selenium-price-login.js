// Selenium (JavaScript) tests for Krishi Mitra: Market Prices page and Login page (Mithil).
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

async function api(path) {
    return await driver.executeAsyncScript(
        "var done = arguments[arguments.length - 1];" +
        "fetch('" + path + "').then(function(r){ return r.json(); }).then(done);");
}


// ---------- test list ----------

var tests = [];
function test(id, title, run) {
    tests.push({ id: id, title: title, run: run });
}

// Waits until the table has at least one row (the prices come from the Agmarknet API, which can be slow). Returns the row count.
async function waitPrices() {
    await driver.wait(async function() { return (await countChildren("priceBody")) >= 1; }, 20000);
    return await countChildren("priceBody");
}

// Value of the first commodity in the drop-down (the option after "All commodities")
async function firstCommodity() {
    var options = await (await byId("commoditySelect")).findElements(By.css("option"));
    return await options[1].getAttribute("value");
}

async function loginMessage() {
    await waitText("loginMessage", function(t) { return t.length > 0 && t != "Logging in..."; });
    return await textOf("loginMessage");
}

// ----- Functional tests -----

test("FT-01", "Prices page shows the price table and the highest / lowest APMC table", async function() {
    await open("prices.html");
    var rows = await waitPrices();
    assert.ok(rows >= 1 && rows <= 3);
    var table = await textOf("priceTable");
    assert.ok(table.indexOf("Onion") != -1 || table.indexOf("Dry Chilli") != -1 || table.indexOf("Tomato") != -1);
    assert.ok((await countChildren("analysisBody")) >= 1);
    await shot("prices");
});

test("FT-02", "Prices page shows the real data notice (Agmarknet) and no demo label", async function() {
    await open("prices.html");
    await waitPrices();
    var notice = await textOf("dataNotice");
    assert.ok(notice.indexOf("Agmarknet") != -1);
    assert.ok(notice.indexOf("DEMO") == -1);
});

test("FT-03", "Prices page: choosing one commodity shows only 1 row", async function() {
    await open("prices.html");
    await waitPrices();
    var name = await firstCommodity();
    await select("commoditySelect", name);
    await driver.wait(async function() { return (await countChildren("priceBody")) == 1; }, 5000);
    assert.ok((await textOf("priceBody")).indexOf(name) != -1);
    await shot("prices-filter");
});

test("FT-04", "Prices page: choosing All commodities shows all the rows again, and choosing a state reloads the prices", async function() {
    await open("prices.html");
    var rows = await waitPrices();
    await select("commoditySelect", await firstCommodity());
    await driver.wait(async function() { return (await countChildren("priceBody")) == 1; }, 5000);
    var all = await (await byId("commoditySelect")).findElements(By.css("option"));
    await all[0].click();
    await driver.wait(async function() { return (await countChildren("priceBody")) == rows; }, 5000);

    // Choosing All India loads the prices of every state
    await select("stateSelect", "All India");
    await driver.wait(async function() { return (await textOf("stateNotice")) == ""; }, 20000);
    await driver.wait(async function() { return (await countChildren("analysisBody")) >= 1; }, 20000);
    assert.equal(await (await byId("stateSelect")).getAttribute("value"), "All India");
});

test("FT-05", "Prices API: minimum <= average <= maximum for every commodity", async function() {
    var data = await api("/api/prices");
    assert.equal(data.success, true);
    assert.equal(data.dataType, "real");
    assert.ok(data.states.length >= 1);
    assert.ok(data.prices.length >= 1 && data.prices.length <= 3);
    assert.equal(data.analysis.length, data.prices.length);
    data.analysis.forEach(function(a) {
        assert.ok(a.highest.price >= a.lowest.price, a.commodity);
    });
    data.prices.forEach(function(p) {
        assert.ok(Number(p.minPrice) <= Number(p.avgPrice) && Number(p.avgPrice) <= Number(p.maxPrice), p.commodity);
    });
});

test("FT-06", "Admin logs in with the correct username and password", async function() {
    await loginAs("admin", "admin123");
    assert.equal(await textOf("pageHeading"), "Admin Dashboard");
    assert.ok((await textOf("adminInfo")).indexOf("Admin") != -1);
    await shot("admin-dashboard");
});

test("FT-07", "Manager logs in and gets the view-only dashboard", async function() {
    await loginAs("manager", "manager123");
    assert.equal(await textOf("pageHeading"), "Manager Dashboard");
    assert.equal(await (await byId("tab_crops")).isDisplayed(), false);
    await shot("manager-dashboard");
});

test("FT-08", "Login is rejected for a wrong password", async function() {
    await login("admin", "wrong-password");
    assert.equal(await loginMessage(), "Wrong username or password.");
    assert.ok((await driver.getCurrentUrl()).indexOf("login.html") != -1);
    await shot("login-error");
});

test("FT-09", "Logout ends the session and the admin page needs login again", async function() {
    await loginAs("admin", "admin123");
    await click("logoutButton");
    await driver.wait(until.urlContains("login.html"), 8000);
    await open("admin.html");
    await driver.wait(until.urlContains("login.html"), 8000);
});

test("FT-10", "Admin page cannot be opened without login", async function() {
    await clearLogin();
    await open("admin.html");
    await driver.wait(until.urlContains("login.html"), 8000);
});

// ----- User interface tests -----

test("UI-01", "Market Prices menu link opens the Prices page", async function() {
    await open("index.html");
    await click("navPrices");
    await driver.wait(until.urlContains("prices.html"), 5000);
});

test("UI-02", "Prices page shows the data notice in Kannada too", async function() {
    await open("prices.html");
    await click("languageButton");
    await waitText("dataNotice", function(t) { return /[\u0C80-\u0CFF]/.test(t); });
    await click("languageButton");
});

test("UI-03", "Prices page fits a phone screen (375 px) without sideways scrolling", async function() {
    await driver.manage().window().setRect({ width: 375, height: 800 });
    await open("prices.html");
    await driver.sleep(600);
    var wide = await driver.executeScript("return document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;");
    assert.equal(wide, false);
    await shot("prices-mobile");
    await driver.manage().window().setRect({ width: 1366, height: 900 });
});

test("UI-04", "Login page has username, password (masked) and Login button", async function() {
    await clearLogin();
    await open("login.html");
    assert.equal(await (await byId("username")).getAttribute("type"), "text");
    assert.equal(await (await byId("password")).getAttribute("type"), "password");
    assert.ok(await exists("loginButton"));
    await shot("login-page");
});

test("UI-05", "Footer Admin Login link opens the Login page", async function() {
    await open("prices.html");
    await click("footerAdmin");
    await driver.wait(until.urlContains("login.html"), 5000);
});

// ----- Equivalence partitioning (login) -----

test("EP-01", "Valid class: correct Admin username and password", async function() {
    await login("admin", "admin123");
    await driver.wait(until.urlContains("admin.html"), 8000);
});

test("EP-02", "Valid class: correct Manager username and password", async function() {
    await login("manager", "manager123");
    await driver.wait(until.urlContains("admin.html"), 8000);
});

test("EP-03", "Invalid class: existing username with a wrong password", async function() {
    await login("manager", "admin123");
    assert.equal(await loginMessage(), "Wrong username or password.");
});

test("EP-04", "Invalid class: unknown username", async function() {
    await login("nobody", "admin123");
    assert.equal(await loginMessage(), "Wrong username or password.");
});

test("EP-05", "Invalid class: both fields empty", async function() {
    await login("", "");
    assert.equal(await loginMessage(), "Enter your username and password.");
});

test("EP-06", "Invalid class: Admin username with a wrong password", async function() {
    await login("admin", "manager123");
    assert.equal(await loginMessage(), "Wrong username or password.");
});

test("EP-07", "Invalid class: only the username is empty", async function() {
    await login("", "admin123");
    assert.equal(await loginMessage(), "Enter your username and password.");
});

// ----- Boundary value analysis (length of the required fields: 0 and 1 character) -----

test("BVA-01", "Username length 0 (just below the minimum) is rejected", async function() {
    await login("", "admin123");
    assert.equal(await loginMessage(), "Enter your username and password.");
});

test("BVA-02", "Username length 1 (minimum) passes the empty check", async function() {
    await login("a", "admin123");
    assert.equal(await loginMessage(), "Wrong username or password.");
});

test("BVA-03", "Password length 0 (just below the minimum) is rejected", async function() {
    await login("admin", "");
    assert.equal(await loginMessage(), "Enter your username and password.");
});

test("BVA-04", "Password length 1 (minimum) passes the empty check", async function() {
    await login("admin", "a");
    assert.equal(await loginMessage(), "Wrong username or password.");
});

test("BVA-05", "Username of only spaces counts as length 0 and is rejected", async function() {
    await login("   ", "admin123");
    assert.equal(await loginMessage(), "Enter your username and password.");
});

test("BVA-06", "Username length 2 (just above the minimum) passes the empty check", async function() {
    await login("ab", "admin123");
    assert.equal(await loginMessage(), "Wrong username or password.");
});

test("BVA-07", "Password length 2 (just above the minimum) passes the empty check", async function() {
    await login("admin", "ab");
    assert.equal(await loginMessage(), "Wrong username or password.");
});

// ----- Performance tests -----

test("PF-01", "Prices page loads in less than 3 seconds", async function() {
    var start = Date.now();
    await open("prices.html");
    await driver.wait(async function() {
        return (await driver.executeScript("return document.readyState;")) == "complete";
    }, 10000);
    await waitPrices();
    var time = Date.now() - start;
    console.log("      prices.html (with the table filled): " + time + " ms");
    assert.ok(time < 3000);
});

test("PF-02", "Prices API answers in less than 1 second (average of 20 calls)", async function() {
    await open("prices.html");
    var avg = await driver.executeAsyncScript(
        "var done = arguments[arguments.length - 1]; var n = 0; var start = performance.now();" +
        "function next() { if (n == 20) { done((performance.now() - start) / 20); return; }" +
        "n++; fetch('/api/prices').then(function(r){ return r.json(); }).then(next); }" +
        "next();");
    console.log("      average: " + Math.round(avg) + " ms");
    assert.ok(avg < 1000);
});

test("PF-03", "Login answers in less than 1 second", async function() {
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

    fs.writeFileSync("results-price-login-" + BROWSER + ".json", JSON.stringify({ browser: BROWSER, results: results }, null, 2));
    process.exit(passed == results.length ? 0 : 1);
}

main();

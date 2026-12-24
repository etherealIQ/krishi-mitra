// Market Prices route.
// Prices are real: Agmarknet (Govt. of India), published on data.gov.in, served by config.priceApiUrl.
// The API gives only the latest day. Not every state reports every day, so if the chosen state
// has no prices today, the route shows the state that has the most data and says so.

var fs = require('fs');
var path = require('path');
var config = require('../config/config');

var allState = "All India";
var savedFile = path.join(__dirname, '..', 'data', 'last-prices.json');

// Rows of every commodity are remembered for 30 minutes so the page loads quickly
var savedRows = null;
var savedTime = 0;


// Gets all the market rows of one commodity (all states) from the API
async function getRows(name) {
    var apiName = config.agmarknetNames[name];
    var response = await fetch(config.priceApiUrl + "?commodity=" + encodeURIComponent(apiName));

    if (response.ok == false) {
        throw new Error("Price service returned status " + response.status);
    }

    var data = await response.json();

    if (Array.isArray(data.data) == false) {
        throw new Error("Price service sent an unexpected answer");
    }

    var rows = [];

    for (var i = 0; i < data.data.length; i++) {
        var r = data.data[i];
        var min = Number(r.min_price);
        var max = Number(r.max_price);
        var modal = Number(r.modal_price);

        if (isNaN(min) || isNaN(max) || isNaN(modal)) {
            continue;
        }

        if (String(r.commodity).toLowerCase() != apiName.toLowerCase()) {
            continue;
        }

        rows.push({ date: r.date, state: r.state, district: r.district, market: r.market, min: min, max: max, modal: modal });
    }

    return rows;
}


// Gets the rows of all the commodities: from memory, from the API, or (if the API fails) from the saved file
async function getAllRows() {
    if (savedRows != null && Date.now() - savedTime < 1800000) {
        return savedRows;
    }

    try {
        var all = {};

        for (var i = 0; i < config.priceCommodities.length; i++) {
            var name = config.priceCommodities[i];
            all[name] = await getRows(name);
        }

        savedRows = all;
        savedTime = Date.now();

        try {
            fs.mkdirSync(path.dirname(savedFile), { recursive: true });
            fs.writeFileSync(savedFile, JSON.stringify(all));
        }
        catch (error) {
            // Saving the file is only a backup. The site still works without it.
        }

        return all;
    }
    catch (error) {
        if (savedRows != null) {
            return savedRows;
        }

        if (fs.existsSync(savedFile)) {
            savedRows = JSON.parse(fs.readFileSync(savedFile, 'utf8'));
            return savedRows;
        }

        throw error;
    }
}


// Keeps the rows of the chosen state and the newest date only
function pickRows(rows, state) {
    var latest = "";
    var chosen = [];

    for (var i = 0; i < rows.length; i++) {
        if (state == allState || rows[i].state == state) {
            chosen.push(rows[i]);
            if (rows[i].date > latest) {
                latest = rows[i].date;
            }
        }
    }

    var result = [];
    for (var j = 0; j < chosen.length; j++) {
        if (chosen[j].date == latest) {
            result.push(chosen[j]);
        }
    }

    return result;
}


// Minimum, maximum and average (of the modal prices) of the rows
function makePrice(name, rows) {
    var lowest = rows[0].min;
    var highest = rows[0].max;
    var total = 0;

    for (var i = 0; i < rows.length; i++) {
        if (rows[i].min < lowest) { lowest = rows[i].min; }
        if (rows[i].max > highest) { highest = rows[i].max; }
        total = total + rows[i].modal;
    }

    return {
        commodity: name,
        minPrice: lowest,
        maxPrice: highest,
        avgPrice: Math.round(total / rows.length),
        lastUpdated: rows[0].date
    };
}


// Finds the market with the highest and the lowest price (average modal price of the market)
function makeAnalysis(name, rows) {
    var markets = {};
    var keys = [];

    for (var i = 0; i < rows.length; i++) {
        var key = rows[i].state + "|" + rows[i].district + "|" + rows[i].market;

        if (markets[key] == undefined) {
            markets[key] = { market: rows[i].market, district: rows[i].district, state: rows[i].state, total: 0, count: 0 };
            keys.push(key);
        }

        markets[key].total = markets[key].total + rows[i].modal;
        markets[key].count = markets[key].count + 1;
    }

    var highest = null;
    var lowest = null;

    for (var j = 0; j < keys.length; j++) {
        var m = markets[keys[j]];
        var price = Math.round(m.total / m.count);
        var item = { market: m.market, district: m.district, state: m.state, price: price };

        if (highest == null || price > highest.price) { highest = item; }
        if (lowest == null || price < lowest.price) { lowest = item; }
    }

    return { commodity: name, marketCount: keys.length, highest: highest, lowest: lowest };
}


// Chooses the state to show: the asked state if it has data, otherwise the state that has the most commodities
function chooseState(all, asked) {
    var names = config.priceCommodities;
    var counts = {};
    var rowCounts = {};

    for (var i = 0; i < names.length; i++) {
        var seen = {};
        var rows = all[names[i]];

        for (var j = 0; j < rows.length; j++) {
            var s = rows[j].state;
            rowCounts[s] = (rowCounts[s] || 0) + 1;

            if (seen[s] == undefined) {
                seen[s] = true;
                counts[s] = (counts[s] || 0) + 1;
            }
        }
    }

    if (asked == allState || counts[asked] != undefined) {
        return asked;
    }

    var best = null;
    for (var state in counts) {
        if (best == null || counts[state] > counts[best] ||
            (counts[state] == counts[best] && rowCounts[state] > rowCounts[best])) {
            best = state;
        }
    }

    return best;
}


module.exports = function(app) {

    app.get('/api/prices', async function(req, res) {
        try {
            var all = await getAllRows();

            var asked = req.query.state;
            if (asked == undefined || asked == "") {
                asked = config.priceState;
            }

            // List of states that have prices, for the state drop-down
            var stateList = {};
            for (var n = 0; n < config.priceCommodities.length; n++) {
                var list = all[config.priceCommodities[n]];
                for (var k = 0; k < list.length; k++) {
                    stateList[list[k].state] = true;
                }
            }
            var states = Object.keys(stateList).sort();

            var state = chooseState(all, asked);

            if (state == null) {
                throw new Error("No prices have been reported today");
            }

            var prices = [];
            var analysis = [];
            var missing = [];

            for (var i = 0; i < config.priceCommodities.length; i++) {
                var name = config.priceCommodities[i];
                var rows = pickRows(all[name], state);

                if (rows.length == 0) {
                    missing.push(name);
                }
                else {
                    prices.push(makePrice(name, rows));
                    analysis.push(makeAnalysis(name, rows));
                }
            }

            res.json({
                success: true,
                dataType: "real",
                state: state,
                requestedState: asked,
                states: states,
                prices: prices,
                analysis: analysis,
                missing: missing
            });
        }
        catch (error) {
            res.json({ success: false, error: error.message });
        }
    });
};

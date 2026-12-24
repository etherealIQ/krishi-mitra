// MySQL connection used by the crop and scheme routes

var mysql = require('mysql');
var config = require('../config/config');

// A pool keeps connections ready, so the server does not break if one closes
var pool = mysql.createPool(config.database);

// Check the connection once when the server starts
pool.query("select 1", function(err, result) {
    if (err) {
        console.log("MySQL not connected: " + err.message);
    }
    else {
        console.log("MySQL connected");
    }
});

// query(sql, callback) or query(sql, values, callback)
// The values replace the ? marks in the sql, which keeps user input safe
function query(sql, values, callback) {
    if (callback == undefined) {
        callback = values;
        values = [];
    }
    pool.query(sql, values, callback);
}

// Same as query, but returns a Promise so that async / await can be used
function run(sql, values) {
    return new Promise(function(resolve, reject) {
        pool.query(sql, values || [], function(err, result) {
            if (err) {
                reject(err);
            }
            else {
                resolve(result);
            }
        });
    });
}

// Converts a MySQL error into a short message for the user
function errorText(err) {
    if (err.code == "ECONNREFUSED") {
        return "Database is not running. Start MySQL and try again.";
    }
    if (err.code == "ER_BAD_DB_ERROR" || err.code == "ER_NO_SUCH_TABLE") {
        return "Database not set up. Import database/schema.sql and database/data.sql.";
    }
    if (err.code == "ER_ACCESS_DENIED_ERROR") {
        return "Wrong MySQL user name or password in config/config.js.";
    }
    if (err.code == "ER_NO_REFERENCED_ROW_2") {
        return "The selected season, pest or document does not exist.";
    }
    if (err.code == "ER_DUP_ENTRY") {
        return "A record with this name already exists.";
    }
    return "Database error: " + err.message;
}

module.exports = { query: query, run: run, errorText: errorText };

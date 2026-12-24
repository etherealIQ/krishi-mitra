// Admin routes: the Admin can add, edit and delete data. The Manager can only view it.
// Every change is saved straight into MySQL.

var db = require('../database/db');
var auth = require('./auth');

// What can be managed: table, id column, text fields and the link (many-to-many) table
var entities = {

    crop: {
        table: "crop",
        id: "crop_id",
        fields: ["crop_name_en", "crop_name_kn", "season_id", "duration_days",
                 "soil_en", "soil_kn", "sowing_en", "sowing_kn",
                 "irrigation_en", "irrigation_kn", "fertilizer_en", "fertilizer_kn"],
        savesUser: true,
        link: { table: "crop_pest_disease", ownColumn: "crop_id", otherColumn: "problem_id", listName: "problemIds" },
        check: function(body) {
            if (isWholeNumber(body.duration_days) == false || Number(body.duration_days) <= 0) {
                return "Duration must be a whole number above 0.";
            }
            return "";
        }
    },

    problem: {
        table: "pest_disease",
        id: "problem_id",
        fields: ["problem_name_en", "problem_name_kn", "problem_type",
                 "symptoms_en", "symptoms_kn", "control_en", "control_kn"],
        savesUser: false,
        link: null,
        check: function(body) {
            if (body.problem_type != "Pest" && body.problem_type != "Disease") {
                return "Type must be Pest or Disease.";
            }
            return "";
        }
    },

    scheme: {
        table: "scheme",
        id: "scheme_id",
        fields: ["scheme_name_en", "scheme_name_kn", "category_en", "category_kn", "launch_year",
                 "purpose_en", "purpose_kn", "eligibility_en", "eligibility_kn",
                 "how_to_apply_en", "how_to_apply_kn", "where_to_apply_en", "where_to_apply_kn",
                 "official_link"],
        savesUser: true,
        link: { table: "scheme_document", ownColumn: "scheme_id", otherColumn: "document_id", listName: "documentIds" },
        check: function(body) {
            if (isWholeNumber(body.launch_year) == false || Number(body.launch_year) < 1900 || Number(body.launch_year) > 2100) {
                return "Launch year must be a year between 1900 and 2100.";
            }
            if (String(body.official_link).indexOf("http") != 0) {
                return "Official link must start with http.";
            }
            return "";
        }
    },

    document: {
        table: "document",
        id: "document_id",
        fields: ["document_name_en", "document_name_kn"],
        savesUser: false,
        link: null,
        check: function(body) { return ""; }
    }
};


function isWholeNumber(value) {
    return /^[0-9]+$/.test(String(value).trim());
}

// Returns the first field that is empty, or "" when all are filled
function emptyField(body, fields) {
    for (var i = 0; i < fields.length; i++) {
        if (String(body[fields[i]] == undefined ? "" : body[fields[i]]).trim() == "") {
            return fields[i];
        }
    }
    return "";
}

// Returns the ids of the checked pests / documents as a list without repeats
function idList(list) {
    var result = [];

    if (Array.isArray(list) == false) {
        return result;
    }
    for (var i = 0; i < list.length; i++) {
        if (isWholeNumber(list[i]) && result.indexOf(Number(list[i])) == -1) {
            result.push(Number(list[i]));
        }
    }
    return result;
}

// Saves the many-to-many links of a crop or scheme
async function saveLinks(e, ownId, ids) {
    if (e.link == null || ids.length == 0) {
        return;
    }

    var pairs = [];
    for (var i = 0; i < ids.length; i++) {
        pairs.push([ownId, ids[i]]);
    }

    var sql = "insert into " + e.link.table + " (" + e.link.ownColumn + ", " + e.link.otherColumn + ") values ?";
    await db.run(sql, [pairs]);
}

// Duplicate and wrong-reference errors are the admin's mistake (400), the rest are server errors (500)
function sendError(res, error) {
    var status = 500;

    if (error.code == "ER_DUP_ENTRY" || error.code == "ER_NO_REFERENCED_ROW_2") {
        status = 400;
    }
    res.status(status).json({ success: false, error: db.errorText(error) });
}


// Adds the add, update and delete routes of one entity
function addEntityRoutes(app, name, e) {

    // ADD
    app.post('/api/admin/' + name + '/add', auth.requireAdmin, async function(req, res) {
        try {
            var body = req.body || {};

            var empty = emptyField(body, e.fields);
            if (empty != "") {
                res.status(400).json({ success: false, error: "Please fill in: " + empty });
                return;
            }
            var problem = e.check(body);
            if (problem != "") {
                res.status(400).json({ success: false, error: problem });
                return;
            }

            var columns = e.fields.slice();
            var values = [];
            for (var i = 0; i < e.fields.length; i++) {
                values.push(String(body[e.fields[i]]).trim());
            }
            if (e.savesUser) {
                columns.push("added_by");
                values.push(req.user.userId);
            }

            var marks = [];
            for (var j = 0; j < columns.length; j++) {
                marks.push("?");
            }

            var sql = "insert into " + e.table + " (" + columns.join(", ") + ") values (" + marks.join(", ") + ")";
            var result = await db.run(sql, values);

            try {
                await saveLinks(e, result.insertId, idList(body[e.link ? e.link.listName : ""]));
            }
            catch (linkError) {
                // The links failed, so remove the new row again
                await db.run("delete from " + e.table + " where " + e.id + " = ?", [result.insertId]);
                throw linkError;
            }

            res.json({ success: true, id: result.insertId });
        }
        catch (error) {
            sendError(res, error);
        }
    });

    // UPDATE
    app.post('/api/admin/' + name + '/update', auth.requireAdmin, async function(req, res) {
        try {
            var body = req.body || {};

            if (isWholeNumber(body.id) == false) {
                res.status(400).json({ success: false, error: "Record id is missing." });
                return;
            }
            var empty = emptyField(body, e.fields);
            if (empty != "") {
                res.status(400).json({ success: false, error: "Please fill in: " + empty });
                return;
            }
            var problem = e.check(body);
            if (problem != "") {
                res.status(400).json({ success: false, error: problem });
                return;
            }

            var setParts = [];
            var values = [];
            for (var i = 0; i < e.fields.length; i++) {
                setParts.push(e.fields[i] + " = ?");
                values.push(String(body[e.fields[i]]).trim());
            }
            values.push(Number(body.id));

            var sql = "update " + e.table + " set " + setParts.join(", ") + " where " + e.id + " = ?";
            var result = await db.run(sql, values);

            if (result.affectedRows == 0) {
                res.status(404).json({ success: false, error: "Record not found." });
                return;
            }

            // Replace the links with the newly checked ones
            if (e.link != null) {
                await db.run("delete from " + e.link.table + " where " + e.link.ownColumn + " = ?", [Number(body.id)]);
                await saveLinks(e, Number(body.id), idList(body[e.link.listName]));
            }

            res.json({ success: true });
        }
        catch (error) {
            sendError(res, error);
        }
    });

    // DELETE (the link rows are removed by ON DELETE CASCADE)
    app.post('/api/admin/' + name + '/delete', auth.requireAdmin, async function(req, res) {
        try {
            var body = req.body || {};

            if (isWholeNumber(body.id) == false) {
                res.status(400).json({ success: false, error: "Record id is missing." });
                return;
            }

            var result = await db.run("delete from " + e.table + " where " + e.id + " = ?", [Number(body.id)]);

            if (result.affectedRows == 0) {
                res.status(404).json({ success: false, error: "Record not found." });
                return;
            }

            res.json({ success: true });
        }
        catch (error) {
            sendError(res, error);
        }
    });
}


module.exports = function(app) {

    // Everything the admin page needs. Admin and Manager can both read it.
    app.get('/api/admin/data', auth.requireLogin, async function(req, res) {
        try {
            var seasons = await db.run("select * from season order by season_id");

            var crops = await db.run("select c.*, u.full_name as added_by_name from crop c " +
                                     "join users u on c.added_by = u.user_id order by c.crop_id");
            var cropLinks = await db.run("select * from crop_pest_disease");

            var problems = await db.run("select * from pest_disease order by problem_id");

            var schemes = await db.run("select s.*, u.full_name as added_by_name from scheme s " +
                                       "join users u on s.added_by = u.user_id order by s.scheme_id");
            var schemeLinks = await db.run("select * from scheme_document");

            var documents = await db.run("select * from document order by document_id");

            var users = await db.run("select u.user_id, u.username, u.full_name, r.role_name from users u " +
                                     "join role r on u.role_id = r.role_id order by u.user_id");

            // Put the ids of the linked pests / documents inside each crop / scheme
            for (var i = 0; i < crops.length; i++) {
                crops[i].problemIds = [];
                for (var j = 0; j < cropLinks.length; j++) {
                    if (cropLinks[j].crop_id == crops[i].crop_id) {
                        crops[i].problemIds.push(cropLinks[j].problem_id);
                    }
                }
            }
            for (var k = 0; k < schemes.length; k++) {
                schemes[k].documentIds = [];
                for (var m = 0; m < schemeLinks.length; m++) {
                    if (schemeLinks[m].scheme_id == schemes[k].scheme_id) {
                        schemes[k].documentIds.push(schemeLinks[m].document_id);
                    }
                }
            }

            res.json({
                success: true,
                seasons: seasons,
                crops: crops,
                problems: problems,
                schemes: schemes,
                documents: documents,
                users: users
            });
        }
        catch (error) {
            sendError(res, error);
        }
    });

    for (var name in entities) {
        addEntityRoutes(app, name, entities[name]);
    }
};

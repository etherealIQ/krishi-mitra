// Crop Advisory route: reads crops, seasons and pests/diseases from MySQL

var db = require('../database/db');

module.exports = function(app) {

    app.get('/api/crops', function(req, res) {

        // JOIN: each crop with its season
        var sqlCrops = "select c.*, s.season_name_en, s.season_name_kn, s.months_en, s.months_kn " +
                       "from crop c join season s on c.season_id = s.season_id " +
                       "order by c.crop_id";

        db.query(sqlCrops, function(err, crops) {
            if (err) {
                res.json({ success: false, error: db.errorText(err) });
                return;
            }

            // JOIN through crop_pest_disease: pests and diseases of each crop
            var sqlProblems = "select cp.crop_id, p.* " +
                              "from crop_pest_disease cp join pest_disease p on cp.problem_id = p.problem_id " +
                              "order by p.problem_type, p.problem_id";

            db.query(sqlProblems, function(err2, problems) {
                if (err2) {
                    res.json({ success: false, error: db.errorText(err2) });
                    return;
                }

                // Put each problem inside its crop
                for (var i = 0; i < crops.length; i++) {
                    crops[i].problems = [];

                    for (var j = 0; j < problems.length; j++) {
                        if (problems[j].crop_id == crops[i].crop_id) {
                            crops[i].problems.push(problems[j]);
                        }
                    }
                }

                res.json({ success: true, crops: crops });
            });
        });
    });
};

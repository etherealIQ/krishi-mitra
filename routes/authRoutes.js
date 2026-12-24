// Login routes: log in, log out and check who is logged in

var db = require('../database/db');
var auth = require('./auth');

module.exports = function(app) {

    app.post('/api/login', async function(req, res) {
        try {
            var body = req.body || {};
            var username = String(body.username || "").trim();
            var password = String(body.password || "");

            if (username == "" || password == "") {
                res.status(400).json({ success: false, error: "Enter your username and password." });
                return;
            }

            var sql = "select u.*, r.role_name from users u join role r on u.role_id = r.role_id where u.username = ?";
            var rows = await db.run(sql, [username]);

            // The same message for a wrong username and a wrong password
            if (rows.length == 0 || auth.checkPassword(password, rows[0].password_hash) == false) {
                res.status(401).json({ success: false, error: "Wrong username or password." });
                return;
            }

            var token = auth.createSession(rows[0]);

            res.json({
                success: true,
                token: token,
                fullName: rows[0].full_name,
                role: rows[0].role_name
            });
        }
        catch (error) {
            res.status(500).json({ success: false, error: db.errorText(error) });
        }
    });

    app.post('/api/logout', function(req, res) {
        auth.deleteSession(req.headers.authorization);
        res.json({ success: true });
    });

    // Used by the admin page to check that the saved token is still valid
    app.get('/api/me', auth.requireLogin, function(req, res) {
        res.json({ success: true, fullName: req.user.fullName, role: req.user.role });
    });
};

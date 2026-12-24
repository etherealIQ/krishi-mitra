// Login helpers: password hashing, login tokens and role checks.
// Used by authRoutes.js and adminRoutes.js

var crypto = require('crypto');

// Logged in users are kept here: token -> user details
var sessions = {};

// A login stays valid for 2 hours
var LOGIN_TIME = 2 * 60 * 60 * 1000;


// Turns a password into "salt:hash". The salt makes equal passwords look different.
function hashPassword(password) {
    var salt = crypto.randomBytes(16).toString('hex');
    var hash = crypto.scryptSync(password, salt, 32).toString('hex');
    return salt + ':' + hash;
}

// Checks a typed password against the saved "salt:hash"
function checkPassword(password, saved) {
    var parts = saved.split(':');
    var hash = crypto.scryptSync(password, parts[0], 32).toString('hex');
    return hash == parts[1];
}

// Creates a random token for a user who logged in
function createSession(user) {
    var token = crypto.randomBytes(24).toString('hex');

    sessions[token] = {
        userId: user.user_id,
        username: user.username,
        fullName: user.full_name,
        role: user.role_name,
        expires: Date.now() + LOGIN_TIME
    };

    return token;
}

function deleteSession(token) {
    delete sessions[token];
}

// Finds the user of a request from the token in the Authorization header
function getUser(req) {
    var token = req.headers.authorization;
    var user = sessions[token];

    if (user == undefined) {
        return null;
    }
    if (Date.now() > user.expires) {
        delete sessions[token];
        return null;
    }
    return user;
}

// Route guard: any logged in user (Admin or Manager)
function requireLogin(req, res, next) {
    var user = getUser(req);

    if (user == null) {
        res.status(401).json({ success: false, error: "Please log in first." });
        return;
    }

    req.user = user;
    next();
}

// Route guard: only the Admin role
function requireAdmin(req, res, next) {
    var user = getUser(req);

    if (user == null) {
        res.status(401).json({ success: false, error: "Please log in first." });
        return;
    }
    if (user.role != "Admin") {
        res.status(403).json({ success: false, error: "Only the Admin can change data." });
        return;
    }

    req.user = user;
    next();
}

module.exports = {
    hashPassword: hashPassword,
    checkPassword: checkPassword,
    createSession: createSession,
    deleteSession: deleteSession,
    requireLogin: requireLogin,
    requireAdmin: requireAdmin
};

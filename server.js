// Krishi Mitra server (Node.js + Express.js)

var express = require('express');
var config = require('./config/config');

var app = express();

// Make the public folder accessible (HTML, CSS, JS, images)
app.use(express.static('public'));

// Lets the server read the JSON data sent by the login and admin forms
app.use(express.json());

// Each file adds its own routes to the app
require('./routes/priceRoutes')(app);
require('./routes/cropRoutes')(app);
require('./routes/schemeRoutes')(app);
require('./routes/weatherRoutes')(app);
require('./routes/authRoutes')(app);
require('./routes/adminRoutes')(app);

// Start the server
app.listen(config.port, function() {
    console.log('Server is running on port ' + config.port);
});

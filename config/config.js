// Settings for the Krishi Mitra server.
// Passwords and links are kept here (backend), not in the frontend code.

module.exports = {

    // The hosting service (Render) gives the port in PORT. On your computer it is 3000.
    port: process.env.PORT || 3000,

    // MySQL connection. On your computer: XAMPP / WAMP default (user root, empty password).
    // On the hosting service the values come from environment variables (DB_HOST, DB_USER ...),
    // so the real password is never written in the code.
    database: {
        host: process.env.DB_HOST || "127.0.0.1",
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "krishimitra",
        // Online databases (TiDB Cloud) need a secure connection: set DB_SSL=true
        ssl: process.env.DB_SSL == "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined
    },

    // REAL PRICES: Agmarknet (Govt. of India), published on data.gov.in, served by this API
    priceApiUrl: "https://api.dharun.dev/v1/mandi",

    // The state shown first. If it has no prices today, the site shows another state automatically
    priceState: "Karnataka",

    // Commodities shown on the site, and their names in Agmarknet
    priceCommodities: ["Onion", "Dry Chilli", "Tomato"],
    agmarknetNames: { "Onion": "Onion", "Dry Chilli": "Chili Red", "Tomato": "Tomato" },

    // Hubli-Dharwad coordinates for the weather API
    latitude: 15.36,
    longitude: 75.12
};

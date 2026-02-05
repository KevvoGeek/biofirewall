const express = require('express');
const axios = require('axios');
const BioFirewall = require('biofirewall');

const app = express();
const port = 3333; // Running on a different port

// 1. Setup the Firewall
const firewall = new BioFirewall({
    blockBrowsers: true,       // No humans allowed
    enforceChallenge: true,    // Must solve PoW
    challengeDifficulty: 4     // Moderate difficulty
});

app.use(firewall.middleware());

// 2. The "Real" API Endpoint
// Fetches real weather data from Open-Meteo (no key required for demo)
app.get('/weather', async (req, res) => {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
        return res.status(400).json({ error: "Missing lat/lon parameters" });
    }

    try {
        console.log(`🌦️  Fetching weather for [${lat}, ${lon}]...`);
        const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
            params: {
                latitude: lat,
                longitude: lon,
                current_weather: true
            }
        });

        res.json({
            service: "SecureBotWeather v1",
            security_level: "SILICON_VERIFIED",
            data: response.data.current_weather
        });

    } catch (error) {
        console.error("Upstream error:", error.message);
        res.status(502).json({ error: "Failed to fetch upstream weather data" });
    }
});

app.listen(port, () => {
    console.log(`🌩️  Secure Weather API running on http://localhost:${port}`);
    console.log("    Try: GET /weather?lat=40.41&lon=-3.70 (Madrid)");
});

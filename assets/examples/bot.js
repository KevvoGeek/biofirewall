const http = require('http');
const BioFirewall = require('biofirewall');

// Helper to make the HTTP request and handle the challenge loop
async function fetchSecureWeather(lat, lon) {
    const path = `/weather?lat=${lat}&lon=${lon}`;
    const options = {
        hostname: 'localhost',
        port: 3333,
        path: path,
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'User-Agent': 'WeatherBot/2.0'
        }
    };

    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                const body = JSON.parse(data);

                // CASE 1: Challenge Received
                if (res.statusCode === 428) {
                    console.log("🔒 Firewall Hit! Solving puzzle...");
                    const { seed, difficulty } = body.challenge;

                    // Specific Solver Logic
                    const nonce = BioFirewall.solve(seed, difficulty);
                    console.log(`🔓 Solved: ${nonce}`);

                    // RETRY with solution
                    const retryOptions = { ...options, headers: { ...options.headers, 'X-Bio-Solution': nonce, 'X-Bio-Challenge-Seed': seed } };
                    const retryReq = http.request(retryOptions, (retryRes) => {
                        let retryData = '';
                        retryRes.on('data', c => retryData += c);
                        retryRes.on('end', () => resolve(JSON.parse(retryData)));
                    });
                    retryReq.end();
                }
                // CASE 2: Success
                else if (res.statusCode === 200) {
                    resolve(body);
                }
                // CASE 3: Error
                else {
                    reject(body);
                }
            });
        });
        req.end();
    });
}

// User Action
(async () => {
    console.log("🤖 Asking for Weather in Madrid (Lat: 40.41, Lon: -3.70)...");

    try {
        const weather = await fetchSecureWeather(40.41, -3.70); // Madrid
        console.log("\n☀️  Weather Report Received:");
        console.log("------------------------");
        console.log(`Temp: ${weather.data.temperature}°C`);
        console.log(`Wind: ${weather.data.windspeed} km/h`);
        console.log(`Time: ${weather.data.time}`);
        console.log("------------------------");
    } catch (e) {
        console.error("Error:", e);
    }
})();

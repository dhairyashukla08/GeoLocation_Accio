const API_KEY = 'c4dd0e9d9f144f53910203bc7709d6f2';


window.onload = () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                // Fetch using Reverse Geocoding for current location
                fetchReverseGeocode(lat, lon, "curr");
            },
            (error) => {
                console.error("Geolocation error:", error);
                alert("Please enable location services.");
            }
        );
    }
};


async function fetchReverseGeocode(lat, lon, prefix) {
    try {
        const response = await fetch(`https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&apiKey=${API_KEY}`);
        const data = await response.json();
        
        if (data.features && data.features.length > 0) {
            // Reverse Geocode returns properties which include timezone
            const properties = data.features[0].properties;
            populateUI(properties, prefix, lat, lon);
        }
    } catch (error) {
        console.error("Error fetching data:", error);
    }
}


function populateUI(data, prefix, lat, lon) {

    const tz = data.timezone || {};
    
    document.getElementById(`${prefix}-name`).innerText = tz.name || "N/A";
    document.getElementById(`${prefix}-lat`).innerText = lat;
    document.getElementById(`${prefix}-lon`).innerText = lon;
    document.getElementById(`${prefix}-std`).innerText = tz.offset_STD || "N/A";
    document.getElementById(`${prefix}-std-sec`).innerText = tz.offset_STD_seconds || "N/A";
    document.getElementById(`${prefix}-dst`).innerText = tz.offset_DST || "N/A";
    document.getElementById(`${prefix}-dst-sec`).innerText = tz.offset_DST_seconds || "N/A";
    document.getElementById(`${prefix}-country`).innerText = data.country || "N/A";
    document.getElementById(`${prefix}-post`).innerText = data.postcode || "N/A";
    document.getElementById(`${prefix}-city`).innerText = data.city || "N/A";
}


document.getElementById('submit-btn').addEventListener('click', async () => {
    const address = document.getElementById('address-input').value.trim();
    const errorMsg = document.getElementById('error-msg');
    const resultDiv = document.getElementById('result-container');

    if (!address) {
        errorMsg.innerText = "Please enter an address!";
        resultDiv.style.display = "none";
        return;
    }

    errorMsg.innerText = "";
    try {

        const geoUrl = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(address)}&apiKey=${API_KEY}`;
        const res = await fetch(geoUrl);
        const geoData = await res.json();

        if (geoData.features && geoData.features.length > 0) {
            const feature = geoData.features[0];
            const lon = feature.geometry.coordinates[0];
            const lat = feature.geometry.coordinates[1];
            
            populateUI(feature.properties, "res", lat, lon);
            resultDiv.style.display = "block";
        } else {
            errorMsg.innerText = "Address not found!";
            resultDiv.style.display = "none";
        }
    } catch (e) {
        errorMsg.innerText = "Error fetching data.";
    }
});
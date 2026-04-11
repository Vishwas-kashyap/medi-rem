const searchArea = 'Sector 17, Chandigarh';
fetch('https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(searchArea))
.then(r => typeof r.text === 'function' ? r.text() : r)
.then(text => {
    console.log('Nominatim Raw:', text.substring(0, 100));
    const geoData = JSON.parse(text);
    console.log('geoData.length:', geoData.length);
    if(geoData.length === 0) return;
    const lat = geoData[0].lat;
    const lon = geoData[0].lon;
    const selectedRadius = 5000;
    const query = `[out:json][timeout:25];(
        nwr["amenity"](around:${selectedRadius},${lat},${lon});
        nwr["shop"](around:${selectedRadius},${lat},${lon});
        nwr["leisure"](around:${selectedRadius},${lat},${lon});
        nwr["tourism"](around:${selectedRadius},${lat},${lon});
        nwr["office"](around:${selectedRadius},${lat},${lon});
    );out center 250 qt;`;
    return fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: 'data=' + encodeURIComponent(query)
    }).then(async r => ({ status: r.status, ok: r.ok, text: await r.text() }))
})
.then(x => {
    if(x) {
        console.log('Overpass status:', x.status);
        console.log('Overpass ok:', x.ok);
        try { console.log('Overpass JSON elements:', JSON.parse(x.text).elements.length); }
        catch(e) { console.log('Overpass parse error:', e.message); console.log('Overpass raw response:', x.text.substring(0,200)); }
    }
})
.catch(console.error);

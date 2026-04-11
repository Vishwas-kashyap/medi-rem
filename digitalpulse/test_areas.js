const AREAS = [
  'Sector 17, Chandigarh', 'Koramangala, Bangalore', 'Bandra West, Mumbai',
  'Connaught Place, Delhi', 'T. Nagar, Chennai', 'Jubilee Hills, Hyderabad',
  'Salt Lake, Kolkata', 'C.G. Road, Ahmedabad', 'Civil Lines, Jaipur',
  'Pushkar, Rajasthan',
];

async function checkAreas() {
  for (const area of AREAS) {
    const geoUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(area)}&addressdetails=1&limit=1&email=hello@digitalpulse.app`;
    const r = await fetch(geoUrl);
    const geo = await r.json();
    if (!geo.length) {
      console.log(area, 'Location not found');
      continue;
    }
    const lat = geo[0].lat;
    const lon = geo[0].lon;
    
    const query = `[out:json][timeout:25];(
      nwr["amenity"](around:5000,${lat},${lon});
      nwr["shop"](around:5000,${lat},${lon});
      nwr["leisure"](around:5000,${lat},${lon});
      nwr["tourism"](around:5000,${lat},${lon});
      nwr["office"](around:5000,${lat},${lon});
    );out center 250 qt;`;
    
    try {
      const opResp = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'data=' + encodeURIComponent(query)
      });
      const opData = await opResp.json();
      const numElements = opData.elements ? opData.elements.length : 0;
      const parsed = (opData.elements || []).filter(el => el.tags && el.tags.name);
      console.log(area, '->', numElements, 'elements,', parsed.length, 'parsed businesses');
    } catch (e) {
      console.log(area, '-> Error fetching overpass', e.message);
    }
  }
}

checkAreas();

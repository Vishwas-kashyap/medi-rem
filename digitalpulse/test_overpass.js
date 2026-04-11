const selectedRadius = 5000;
const lat = 12.926;
const lon = 77.625;
const query = `[out:json][timeout:25];(
  nwr["amenity"](around:${selectedRadius},${lat},${lon});
  nwr["shop"](around:${selectedRadius},${lat},${lon});
  nwr["leisure"](around:${selectedRadius},${lat},${lon});
  nwr["tourism"](around:${selectedRadius},${lat},${lon});
  nwr["office"](around:${selectedRadius},${lat},${lon});
);out center 250 qt;`;

fetch('https://overpass-api.de/api/interpreter', {
  method: 'POST',
  body: 'data=' + encodeURIComponent(query),
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded'
  }
})
.then(r => r.json())
.then(data => {
  console.log('Got elements:', data.elements ? data.elements.length : 'none');
  if(!data.elements) console.log(data);
})
.catch(console.error);

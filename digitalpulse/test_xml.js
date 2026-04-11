const lat = 12.926;
const lon = 77.625;
const radius = 500; // 500m is much more stable on the Overpass servers

const query = `[out:json][timeout:25];(
  node["amenity"]["name"](around:${radius},${lat},${lon});
  node["shop"]["name"](around:${radius},${lat},${lon});
  way["amenity"]["name"](around:${radius},${lat},${lon});
  way["shop"]["name"](around:${radius},${lat},${lon});
);out center 50;`;

fetch('https://overpass-api.de/api/interpreter', {
  method: 'POST',
  body: 'data=' + encodeURIComponent(query),
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
})
.then(r => r.json())
.then(data => {
  console.log("SUCCESS! Found:", data.elements.length, "businesses within 500m.");
  data.elements.slice(0, 5).forEach(el => {
    console.log(`- ${el.tags.name} (${el.tags.amenity || el.tags.shop})`);
  });
})
.catch(err => console.error("Error:", err));

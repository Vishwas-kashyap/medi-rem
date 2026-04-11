const lat = 12.926;
const lon = 77.625;

async function checkQuery(query) {
  try {
    console.log("--- Testing query ---");
    console.log(query);
    const start = Date.now();
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(query)
    });
    const text = await res.text();
    const duration = (Date.now() - start) / 1000;
    if (!res.ok) {
      console.log("Response status:", res.status, "Duration:", duration, "s");
      return;
    }
    const data = JSON.parse(text);
    console.log("Success! Elements:", data.elements.length, "Duration:", duration, "s");
  } catch(e) {
    console.error("Error:", e.message);
  }
}

async function run() {
  await checkQuery(`[out:json][timeout:25];(
    node["amenity"]["name"](around:2000,${lat},${lon});
    way["amenity"]["name"](around:2000,${lat},${lon});
    node["shop"]["name"](around:2000,${lat},${lon});
    way["shop"]["name"](around:2000,${lat},${lon});
    node["leisure"]["name"](around:2000,${lat},${lon});
    way["leisure"]["name"](around:2000,${lat},${lon});
    node["tourism"]["name"](around:2000,${lat},${lon});
    way["tourism"]["name"](around:2000,${lat},${lon});
    node["office"]["name"](around:2000,${lat},${lon});
    way["office"]["name"](around:2000,${lat},${lon});
  );out center 250;`);
}
run();

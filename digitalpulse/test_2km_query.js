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
    console.log("Success! Elements found:", data.elements ? data.elements.length : "undefined", "Duration:", duration, "s");
  } catch(e) {
    console.error("Error:", e.message);
  }
}

async function run() {
  await checkQuery(`[out:json][timeout:15];(
    nwr["amenity"]["name"](around:2000,${lat},${lon});
    nwr["shop"]["name"](around:2000,${lat},${lon});
    nwr["leisure"]["name"](around:2000,${lat},${lon});
    nwr["tourism"]["name"](around:2000,${lat},${lon});
    nwr["office"]["name"](around:2000,${lat},${lon});
  );out center 250 qt;`);
}
run();

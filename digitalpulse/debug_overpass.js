const lat = 12.926;
const lon = 77.625;

async function checkQuery(query) {
  try {
    console.log("--- Testing query ---");
    console.log(query);
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(query)
    });
    const text = await res.text();
    if (!res.ok) {
      console.log("Response status:", res.status);
      console.log("Response text:", text);
      return;
    }
    const data = JSON.parse(text);
    console.log("Success! Elements found:", data.elements ? data.elements.length : "undefined");
  } catch(e) {
    console.error("Fetch/Parse Error:", e);
  }
}

async function run() {
  await checkQuery(`[out:json][timeout:25];nwr["amenity"]["name"](around:5000,${lat},${lon});out center 10 qt;`);
}
run();

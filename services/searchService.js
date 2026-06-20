// services/searchService.js
const NOMINATIM = process.env.NOMINATIM_BASE_URL || 'https://nominatim.openstreetmap.org/search';
const NOMINATIM_EMAIL = process.env.NOMINATIM_EMAIL || 'safarix-app@example.com';
const NOMINATIM_USER_AGENT = 'SafariX-Transport-App/1.0 (+https://github.com/safarix; contact: safarix-app@example.com)';

// Rate limiting: track last request time
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1000; // 1 second between requests

export async function searchLocation(query, limit = 6) {
  if (!query || query.trim().length < 1) return [];
  
  // Rate limiting: wait minimum interval between requests
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve => 
      setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest)
    );
  }
  lastRequestTime = Date.now();

  const url = `${NOMINATIM}?q=${encodeURIComponent(query)}&format=json&limit=${limit}&addressdetails=1&email=${encodeURIComponent(NOMINATIM_EMAIL)}`;
  try {
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': NOMINATIM_USER_AGENT,
      },
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      const errorMessage = `Nominatim search failed ${res.status} ${res.statusText}: ${body}`;
      console.log(errorMessage);
      throw new Error(errorMessage);
    }

    const data = await res.json();
    if (!Array.isArray(data)) {
      throw new Error('Nominatim search returned invalid data');
    }

    return data.map(d => ({
      place_id: d.place_id,
      display_name: d.display_name,
      lat: d.lat,
      lon: d.lon,
      city: (d.address && (d.address.city || d.address.town || d.address.village)) || '',
      country: (d.address && d.address.country) || '',
    }));
  } catch (err) {
    console.log('searchService error', err);
    throw new Error(err.message || 'Search error');
  }
}

export default { searchLocation };

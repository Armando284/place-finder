// Configuration
const LOCATIONIQ_API_KEY = 'pk.7e062b3344a27b46148884a5da90143f' // Replace with your key

export async function locationIQPlacesQuery(query, limit = 1) {
  return await fetch(`https://api.locationiq.com/v1/search?key=${LOCATIONIQ_API_KEY}&q=${encodeURIComponent(
    query
  )}&format=json&limit=${limit}`).then((response) => response.json())
}

export async function locationIQPlacesLatLon(lat, lon) {
  return await fetch(`https://api.locationiq.com/v1/reverse?key=${LOCATIONIQ_API_KEY}&lat=${lat}&lon=${lon}&format=json`).then((response) => response.json())
}

export async function PlacesQuery(query, limit = 1) {
  return await fetch(`https://api-locator-test-ercjeeh8azaheyaa.eastus2-01.azurewebsites.net/api/autocomplete?query=${query}`).then((response) => response.json())
}

export async function PlacesLatLon(lat, lon, radius = 4000) {
  return await fetch(`https://api-locator-test-ercjeeh8azaheyaa.eastus2-01.azurewebsites.net/api/places?lat=${lat}&lon=${lon}&radius=${radius}`).then((response) => response.json())
}
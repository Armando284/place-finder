import { debounce } from './lib.js'
import { PlacesService } from './services/places-api.js'

// Global variables
let map = null
let markers = []

// Init map
function initMap(lat = 40.4168, lon = -3.7038) {
  if (map) map.remove()

  map = L.map('map').setView([lat, lon], 13)
  L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }
  ).addTo(map)
}

// Autocomplete
async function handleSearch() {
  const query = searchInput.value.trim()
  const resultsContainer = document.getElementById(
    'autocompleteResults'
  )

  if (query.length < 3) {
    resultsContainer.innerHTML = ''
    return
  }

  try {

    const data = await PlacesService.placesQuery(query, 5)

    resultsContainer.innerHTML = ''
    data.forEach((item) => {
      const div = document.createElement('div')
      div.className = 'autocomplete-item'
      div.textContent = item.display_name
      div.addEventListener('click', () => {
        document.getElementById('searchInput').value =
          item.display_name
        resultsContainer.innerHTML = ''
        searchPlace(
          item.display_name,
          item.lat,
          item.lon
        )
      })
      resultsContainer.appendChild(div)
    })
  } catch (error) {
    console.error('Autocomplete error:', error)
  }
}

const searchInput = document.getElementById('searchInput');

const debouncedSearch = debounce(handleSearch, 300);

searchInput.addEventListener('input', debouncedSearch);

// Search place by name or coordinates
async function searchPlace(query, lat = null, lon = null) {
  try {

    const data = (lat && lon)
      ? await PlacesService.placesLatLon(lat, lon)
      : await PlacesService.placesQuery(query)

    // Process result
    const result = Array.isArray(data) ? data[0] : data
    const {
      lat: resultLat,
      lon: resultLon,
      display_name,
    } = result

    // Update map
    initMap(resultLat, resultLon)
    addMarker(resultLat, resultLon, display_name)

    // Show results
    document.getElementById('results').innerHTML = `
          <div class="card bg-light text-dark mb-3">
            <div class="card-body">
              <h5 class="card-title">${display_name}</h5>
              <p class="card-text">
                <strong>Coordinates:</strong> ${resultLat}, ${resultLon}<br>
                <strong>Type:</strong> ${result.type || 'N/A'}
              </p>
            </div>
          </div>
        `
  } catch (error) {
    console.error('Search Error:', error)
    document.getElementById('results').innerHTML = `
          <div class="alert alert-danger">Search error. PLease try again.</div>
        `
  }
}

// Adds marker
function addMarker(lat, lon, title) {
  clearMarkers()
  const marker = L.marker([lat, lon]).addTo(map).bindPopup(title)
  markers.push(marker)
}

// Clean up markers
function clearMarkers() {
  markers.forEach((marker) => map.removeLayer(marker))
  markers = []
}

// Initialize map on page load
document.addEventListener('DOMContentLoaded', () => {
  initMap()
})
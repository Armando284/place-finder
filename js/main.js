import { debounce } from './lib.js'

// Configuration
const LOCATIONIQ_API_KEY = 'pk.7e062b3344a27b46148884a5da90143f' // Replace with your key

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
    const response = await fetch(
      `https://api.locationiq.com/v1/autocomplete?key=${LOCATIONIQ_API_KEY}&q=${encodeURIComponent(
        query
      )}&limit=5`
    )
    const data = await response.json()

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
    let url
    if (lat && lon) {
      url = `https://api.locationiq.com/v1/reverse?key=${LOCATIONIQ_API_KEY}&lat=${lat}&lon=${lon}&format=json`
    } else {
      url = `https://api.locationiq.com/v1/search?key=${LOCATIONIQ_API_KEY}&q=${encodeURIComponent(
        query
      )}&format=json&limit=1`
    }

    const response = await fetch(url)
    const data = await response.json()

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
          <div class="card">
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
// Weather icon mapping
const weatherIcons = {
    'clear sky': 'fa-sun',
    'few clouds': 'fa-cloud-sun',
    'scattered clouds': 'fa-cloud',
    'broken clouds': 'fa-cloud',
    'shower rain': 'fa-cloud-showers-heavy',
    'rain': 'fa-cloud-rain',
    'light rain': 'fa-cloud-rain',
    'moderate rain': 'fa-cloud-rain',
    'heavy rain': 'fa-cloud-showers-heavy',
    'thunderstorm': 'fa-bolt',
    'snow': 'fa-snowflake',
    'mist': 'fa-smog',
    'fog': 'fa-smog',
    'haze': 'fa-smog'
};

// Load search history on page load
let searchHistory = JSON.parse(localStorage.getItem('weatherHistory')) || [];
renderHistory();

async function getWeather() {
    const city = document.getElementById('cityInput').value.trim();
    const resultDiv = document.getElementById('weatherResult');
    const loadingDiv = document.getElementById('loading');
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    // Show loading
    resultDiv.innerHTML = '';
    loadingDiv.classList.remove('hidden');
    
    try {
        const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
        
        if (!response.ok) {
            throw new Error('City not found');
        }
        
        const data = await response.json();
        
        // Hide loading
        loadingDiv.classList.add('hidden');
        
        // Get weather icon
        const description = data.weather[0].description;
        const iconClass = weatherIcons[description] || 'fa-cloud';
        
        // Display weather
        resultDiv.innerHTML = `
            <div class="weather-card">
                <div class="weather-header">
                    <h2>${data.name}</h2>
                    <span class="country">${data.sys.country}</span>
                </div>
                <div class="weather-icon">
                    <i class="fas ${iconClass}"></i>
                </div>
                <div class="temp">${Math.round(data.main.temp)}<sup>°C</sup></div>
                <div class="desc">${description}</div>
                <div class="details">
                    <div class="detail-item">
                        <i class="fas fa-tint"></i>
                        <div class="label">Humidity</div>
                        <div class="value">${data.main.humidity}%</div>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-wind"></i>
                        <div class="label">Wind</div>
                        <div class="value">${data.wind.speed} m/s</div>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-temperature-high"></i>
                        <div class="label">Feels Like</div>
                        <div class="value">${Math.round(data.main.feels_like)}°C</div>
                    </div>
                </div>
            </div>
        `;
        
        // Add to history
        addToHistory(data.name);
        
    } catch (error) {
        loadingDiv.classList.add('hidden');
        showError(error.message === 'City not found' 
            ? 'City not found. Please check the spelling and try again.' 
            : 'Something went wrong. Please try again.');
    }
}

function showError(message) {
    const resultDiv = document.getElementById('weatherResult');
    resultDiv.innerHTML = `
        <div class="error-card">
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        </div>
    `;
}

function addToHistory(city) {
    // Remove if already exists
    searchHistory = searchHistory.filter(c => c.toLowerCase() !== city.toLowerCase());
    // Add to beginning
    searchHistory.unshift(city);
    // Keep only last 10
    searchHistory = searchHistory.slice(0, 10);
    // Save
    localStorage.setItem('weatherHistory', JSON.stringify(searchHistory));
    renderHistory();
}

function renderHistory() {
    const historyList = document.getElementById('historyList');
    if (searchHistory.length === 0) {
        historyList.innerHTML = '<p style="color: #999; font-size: 0.85rem;">No recent searches</p>';
        return;
    }
    
    historyList.innerHTML = searchHistory.map(city => `
        <span class="history-tag" onclick="searchFromHistory('${city}')">${city}</span>
    `).join('');
}

function searchFromHistory(city) {
    document.getElementById('cityInput').value = city;
    getWeather();
}

// Allow Enter key to search
document.getElementById('cityInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getWeather();
});

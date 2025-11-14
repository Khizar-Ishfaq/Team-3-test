//  Damayanthi work
// Mahdi work
// Khizar work 

document.addEventListener('DOMContentLoaded', function() {
  const $ = (id) => document.getElementById(id);
  const set = (id, t) => { 
    const el = $(id); 
    if (el) el.textContent = t; 
  };
  const rand = (a, b) => Math.round(a + Math.random() * (b - a));

  // Store chart instances globally
  let hourlyChartInstance = null;
  let dailyChartInstance = null;

  // ============================================
  // SIMULATED DATA - Replace with API calls
  // ============================================
  function getSim() {
    const tOut = rand(14, 28);
    const tIn = tOut + rand(0, 3);
    const insideH = rand(40, 75);
    const outsideH = rand(35, 80);
    const pressure = rand(1001, 1021);
    const hourlyOutside = Array.from({ length: 12 }, () => rand(12, 30));
    const hourlyInside = hourlyOutside.map(v => v + rand(0, 2));
    const start = tOut + rand(-2, 2);
    const fHigh = Array.from({ length: 7 }, () => start + rand(-3, 4));
    const fLow = fHigh.map(v => v - rand(3, 6));

    return { 
      nowTemp: tOut + '°C', 
      insideT: tIn + '°C', 
      outsideT: tOut + '°C',
      pressure: pressure + ' hPa', 
      insideH: insideH + '%', 
      outsideH: outsideH + '%',
      hourlyInside, 
      hourlyOutside, 
      fHigh, 
      fLow 
    };
  }

  // ============================================
  // FORMAT TIMESTAMP (24-hour format)
  // ============================================
  function formatTime(date) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return hours + ':' + minutes;
  }

  // ============================================
  // UPDATE TIMESTAMP
  // ============================================
  function updateTimestamp() {
    set('timestamp', 'Last updated: ' + formatTime(new Date()));
  }

  // ============================================
  // UPDATE WIDGETS
  // ============================================
  function updateWidgets(data) {
    set('nowTemp', data.nowTemp);
    set('insideT', data.insideT);
    $('insideTempWidget').dataset.state = 'ready';
    
    set('outsideT', data.outsideT);
    $('outsideTempWidget').dataset.state = 'ready';
    
    set('insideH', data.insideH);
    $('insideHumWidget').dataset.state = 'ready';
    
    set('outsideH', data.outsideH);
    $('outsideHumWidget').dataset.state = 'ready';
    
    set('pressure', data.pressure);
    $('pressureWidget').dataset.state = 'ready';
    
    updateTimestamp();
  }

  // ============================================
  // CREATE/UPDATE HOURLY CHART
  // ============================================
  function createHourlyChart(data) {
    const hourlyCtx = $('hourlyChart').getContext('2d');
    
    // Destroy previous chart instance if exists
    if (hourlyChartInstance) {
      hourlyChartInstance.destroy();
    }

    const gradOut = hourlyCtx.createLinearGradient(0, 0, 0, 220);
    gradOut.addColorStop(0, 'rgba(92,209,255,.35)');
    gradOut.addColorStop(1, 'rgba(92,209,255,.04)');
    
    const gradIn = hourlyCtx.createLinearGradient(0, 0, 0, 220);
    gradIn.addColorStop(0, 'rgba(149,240,201,.28)');
    gradIn.addColorStop(1, 'rgba(149,240,201,.05)');
    
    const hourLabels = Array.from({ length: 12 }, (_, i) => 
      ((i * 2) % 24).toString().padStart(2, '0') + ':00'
    );

    hourlyChartInstance = new Chart(hourlyCtx, {
      type: 'line',
      data: {
        labels: hourLabels,
        datasets: [
          { 
            label: 'Outside (°C)', 
            data: data.hourlyOutside, 
            fill: true, 
            tension: 0.35,
            borderWidth: 2, 
            borderColor: '#7de3ff', 
            backgroundColor: gradOut, 
            pointRadius: 0 
          },
          { 
            label: 'Inside (°C)',  
            data: data.hourlyInside,  
            fill: true, 
            tension: 0.35,
            borderWidth: 2, 
            borderColor: '#95f0c9', 
            backgroundColor: gradIn,  
            pointRadius: 0 
          }
        ]
      },
      options: { 
        maintainAspectRatio: false,
        scales: { 
          x: { 
            ticks: { color: '#9cb5cc' }, 
            grid: { color: 'rgba(255,255,255,.06)' } 
          },
          y: { 
            ticks: { color: '#9cb5cc' }, 
            grid: { color: 'rgba(255,255,255,.06)' } 
          } 
        },
        plugins: { 
          legend: { 
            labels: { color: '#cfe7ff' } 
          },
          tooltip: { 
            backgroundColor: '#0c1c2b', 
            borderColor: '#2a4e6d', 
            borderWidth: 1,
            titleColor: '#d7ecff', 
            bodyColor: '#cfe7ff' 
          } 
        } 
      }
    });
  }

  // ============================================
  // CREATE/UPDATE DAILY FORECAST CHART
  // ============================================
  function createDailyChart(data) {
    const dailyCtx = $('dailyChart').getContext('2d');
    
    // Destroy previous chart instance if exists
    if (dailyChartInstance) {
      dailyChartInstance.destroy();
    }

    const gradHi = dailyCtx.createLinearGradient(0, 0, 0, 220);
    gradHi.addColorStop(0, 'rgba(92,209,255,.25)');
    gradHi.addColorStop(1, 'rgba(92,209,255,.03)');
    
    const gradLo = dailyCtx.createLinearGradient(0, 0, 0, 220);
    gradLo.addColorStop(0, 'rgba(149,240,201,.22)');
    gradLo.addColorStop(1, 'rgba(149,240,201,.03)');
    
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i + 1);
      return d.toLocaleDateString(undefined, { weekday: 'short' });
    });

    dailyChartInstance = new Chart(dailyCtx, {
      type: 'line',
      data: { 
        labels: days, 
        datasets: [
          { 
            label: 'High (°C)', 
            data: data.fHigh, 
            fill: true, 
            tension: 0.35,
            borderWidth: 2, 
            borderColor: '#7de3ff', 
            backgroundColor: gradHi, 
            pointRadius: 3 
          },
          { 
            label: 'Low (°C)',  
            data: data.fLow,  
            fill: true, 
            tension: 0.35,
            borderWidth: 2, 
            borderColor: '#95f0c9', 
            backgroundColor: gradLo, 
            pointRadius: 3 
          }
        ] 
      },
      options: { 
        maintainAspectRatio: false,
        scales: { 
          x: { 
            ticks: { color: '#9cb5cc' }, 
            grid: { color: 'rgba(255,255,255,.06)' } 
          },
          y: { 
            ticks: { color: '#9cb5cc' }, 
            grid: { color: 'rgba(255,255,255,.06)' } 
          } 
        },
        plugins: { 
          legend: { 
            labels: { color: '#cfe7ff' } 
          },
          tooltip: { 
            backgroundColor: '#0c1c2b', 
            borderColor: '#2a4e6d', 
            borderWidth: 1,
            titleColor: '#d7ecff', 
            bodyColor: '#cfe7ff' 
          } 
        } 
      }
    });
  }

  // ============================================
  // FETCH AND UPDATE ALL DATA
  // ============================================
  function fetchAndUpdateData() {
    // TODO: Replace getSim() with actual API calls
    // Example:
    // fetch('YOUR_API_ENDPOINT')
    //   .then(response => response.json())
    //   .then(data => {
    //     updateWidgets(data);
    //     createHourlyChart(data);
    //     createDailyChart(data);
    //   })
    //   .catch(error => console.error('Error fetching data:', error));

    const data = getSim();
    updateWidgets(data);
    createHourlyChart(data);
    createDailyChart(data);
  }

  // ============================================
  // INITIAL LOAD
  // ============================================
  fetchAndUpdateData();

  // ============================================
  // AUTO-REFRESH EVERY 5 MINUTES
  // ============================================
  setInterval(function() {
    console.log('Refreshing data...');
    fetchAndUpdateData();
  }, 5 * 60 * 1000); // 5 minutes in milliseconds
});

// ============================================
// API INTEGRATION GUIDE
// ============================================
/*
To integrate with real weather APIs:

1. Replace the getSim() function with API calls
2. Popular weather APIs:
   - OpenWeatherMap: https://openweathermap.org/api
   - WeatherAPI: https://www.weatherapi.com/
   - Visual Crossing: https://www.visualcrossing.com/
   
3. Example API integration:

async function fetchWeatherData() {
  const API_KEY = 'YOUR_API_KEY_HERE';
  const location = 'Joensuu,Finland';
  
  try {
    // Current weather
    const currentResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${API_KEY}&units=metric`
    );
    const currentData = await currentResponse.json();
    
    // Hourly forecast
    const hourlyResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${location}&appid=${API_KEY}&units=metric`
    );
    const hourlyData = await hourlyResponse.json();
    
    // Process and return data in the expected format
    return {
      nowTemp: Math.round(currentData.main.temp) + '°C',
      insideT: Math.round(currentData.main.temp + 2) + '°C', // Adjust based on indoor sensor
      outsideT: Math.round(currentData.main.temp) + '°C',
      insideH: '45%', // Replace with actual indoor sensor data
      outsideH: currentData.main.humidity + '%',
      pressure: currentData.main.pressure + ' hPa',
      hourlyInside: hourlyData.list.slice(0, 12).map(item => item.main.temp + 2),
      hourlyOutside: hourlyData.list.slice(0, 12).map(item => item.main.temp),
      fHigh: [], // Extract from 7-day forecast API
      fLow: []   // Extract from 7-day forecast API
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return getSim(); // Fallback to simulated data
  }
}

4. Update the fetchAndUpdateData function to use your API:

function fetchAndUpdateData() {
  fetchWeatherData().then(data => {
    updateWidgets(data);
    createHourlyChart(data);
    createDailyChart(data);
  });
}

5. Tips for production:
   - Add loading states while fetching data
   - Implement error handling and user notifications
   - Cache data in localStorage to reduce API calls
   - Add retry logic for failed requests
   - Consider rate limiting based on your API plan
   
6. To change the location:
   - Update the 'location' variable in the HTML (line with id="location")
   - Update the location parameter in your API calls
*/
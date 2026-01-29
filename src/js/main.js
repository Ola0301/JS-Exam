
const Allinks = document.querySelectorAll("aside a");
const Allsections = document.querySelectorAll("section");

for (let i = 0; i < Allinks.length; i++) {
  Allinks[i].addEventListener("click", function (e) {
    e.preventDefault();

    for (let j = 0; j < Allsections.length; j++) {
      Allsections[j].classList.remove("active");
    }

    const sectionId = this.getAttribute("data-section");
    document.getElementById(sectionId).classList.add("active");
  });
}


let isFetchingEvents = false;

let availableCountries = [];

const selectCountry = document.getElementById("countries");
const searchInput = document.getElementById("country-search");
const countriesBox = document.getElementById("countries");
const globalCountrySelect = document.getElementById("global-country");
const customBox = document.getElementById("custom");
const topSelectText = document.querySelector(".top-select span");


async function getCountries() {
  try {
    const response = await fetch(
      "https://date.nager.at/api/v3/AvailableCountries"
    );
    availableCountries = await response.json();
  } catch (error) {
    console.error("Error fetching countries:", error);
    availableCountries = [];
  }
}

function renderCountries(list) {
  let cartona = "";

  list.forEach(country => {
    cartona += `
      <div class="country"
           data-name="${country.name}"
           data-code="${country.countryCode}">
        <div class="img">
          <img src="https://flagcdn.com/w40/${country.countryCode.toLowerCase()}.png">
        </div>
        <span>${country.name}</span>
        <span class="sm">${country.countryCode}</span>
      </div>
    `;
  });

  selectCountry.innerHTML = cartona;
}





async function displayCountries() {
  await getCountries();
  renderCountries(availableCountries);
}

displayCountries();


function searchCountry(element) {
  const text = element.value.toLowerCase();

  const filteredCountries = availableCountries.filter(country =>
    country.name.toLowerCase().includes(text) ||
    country.countryCode.toLowerCase().includes(text)
  );

  renderCountries(filteredCountries);
}


let selectedCountry = null;

countriesBox.addEventListener("click", async function (e) {
  const countryDiv = e.target.closest(".country");
  if (!countryDiv) return;

  const name = countryDiv.dataset.name;
  const code = countryDiv.dataset.code;

  selectedCountry = { name, code, flag: `https://flagcdn.com/w40/${code.toLowerCase()}.png` };

  
  topSelectText.innerHTML = `<img src="${selectedCountry.flag}" width="20"> ${name}`;

  globalCountrySelect.innerHTML = `<option value="${code}" selected>${name}</option>`;

  customBox.classList.add("d-none");

  const countryData = await getCountryByCode(code);
  if (!countryData) return;

  selectedCountryFlag.src = countryData.flags.png;
  selectedCountryName.textContent = countryData.name.common;

  const capitals = countryData.capital || ["N/A"];
  updateCitySelect(capitals);

  selectedDestination.classList.remove("d-none");
  selectedDestination.classList.add("show");

  if (countryData.timezones && countryData.timezones.length > 0) {
    const validTimezone = countryData.timezones.find(tz => !tz.startsWith('UTC'));
    if (validTimezone) {
      currentTimezone = validTimezone;
      updateLocalTime();
    }
  }
});


document.querySelector(".top-select").addEventListener("click", () => {
  customBox.classList.toggle("d-none");
});
globalCountrySelect.addEventListener("click", () => {
  customBox.classList.toggle("d-none");
});

/*************** CLEAR SELECTION ****************/
const clearBtn = document.getElementById("clear-selection-btn");
const selectedDestination = document.getElementById("selected-destination");
const selectedCountryFlag = document.getElementById("selected-country-flag");
const selectedCountryName = document.getElementById("selected-country-name");
const selectedCityName = document.getElementById("selected-city-name");
const citySelect = document.getElementById("global-city");

clearBtn.addEventListener("click", function () {
  selectedDestination.classList.add("d-none");
  selectedDestination.classList.remove("show");

  selectedCountryName.textContent = "";
  selectedCityName.textContent = "";
  selectedCountryFlag.src = "";

  citySelect.selectedIndex = 0;
});

/*************** CITY SELECT ****************/
citySelect.addEventListener("change", function () {
  selectedCityName.textContent = "• " + this.value;
});

function updateCitySelect(capitals) {
  citySelect.innerHTML = "";
  capitals.forEach((city, index) => {
    const option = document.createElement("option");
    option.value = city;
    option.textContent = city;
    if (index === 0) option.selected = true;
    citySelect.appendChild(option);
  });
  selectedCityName.textContent = "• " + (capitals[0] || "");
}

/*************** COUNTRY DATA FETCH ****************/
async function getCountryByCode(code) {
  try {
    const response = await fetch(
      `https://restcountries.com/v3.1/alpha/${code}`
    );
    const data = await response.json();
    return data[0];
  } catch (err) {
    console.error("Country details error:", err);
    return null;
  }
}

/*************** AUTO UPDATE LOCAL TIME ****************/
let currentTimezone = undefined;

function updateLocalTime() {
  const timeElement = document.getElementById("country-local-time");
  const timezoneElement = document.querySelector(".local-time-zone");

  if (!timeElement) return;

  const now = new Date();
  let hours, minutes, seconds, timezone;

  if (currentTimezone) {
    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: currentTimezone,
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });

      const parts = formatter.formatToParts(now);
      hours = parseInt(parts.find(p => p.type === 'hour').value);
      minutes = parseInt(parts.find(p => p.type === 'minute').value);
      seconds = parseInt(parts.find(p => p.type === 'second').value);

      const offsetFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: currentTimezone,
        timeZoneName: 'shortOffset'
      });
      const offsetParts = offsetFormatter.formatToParts(now);
      const offsetPart = offsetParts.find(p => p.type === 'timeZoneName');
      timezone = offsetPart ? offsetPart.value : '';

    } catch (error) {
      hours = now.getHours();
      minutes = now.getMinutes();
      seconds = now.getSeconds();
      timezone = '';
    }
  } else {
    hours = now.getHours();
    minutes = now.getMinutes();
    seconds = now.getSeconds();

    const offset = -now.getTimezoneOffset();
    const offsetHours = Math.floor(Math.abs(offset) / 60);
    const offsetMinutes = Math.abs(offset) % 60;
    const sign = offset >= 0 ? '+' : '-';
    timezone = `UTC${sign}${String(offsetHours).padStart(2, '0')}:${String(offsetMinutes).padStart(2, '0')}`;
  }

  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  hours = hours < 10 ? '0' + hours : hours;
  minutes = minutes < 10 ? '0' + minutes : minutes;
  seconds = seconds < 10 ? '0' + seconds : seconds;

  const timeString = `${hours}:${minutes}:${seconds} ${ampm}`;
  timeElement.textContent = timeString;

  if (timezoneElement && timezone) {
    timezoneElement.textContent = timezone;
  }
}

setInterval(updateLocalTime, 1000);
async function updateCountryTimeAndSun(countryCode) {
  try {
    const countryData = await getCountryByCode(countryCode);
    if (!countryData) return;

  
    selectedCountryFlag.src = countryData.flags.png;
    selectedCountryName.textContent = countryData.name.common;

   
    const capitals = countryData.capital || ["N/A"];
    updateCitySelect(capitals);

    
    const validTimezone = countryData.timezones.find(tz => !tz.startsWith('UTC'));
    if (validTimezone) {
      currentTimezone = validTimezone;
      updateLocalTime(); 
    }

    
    const lat = countryData.capitalInfo?.latlng?.[0];
    const lng = countryData.capitalInfo?.latlng?.[1];

    if (lat !== undefined && lng !== undefined) {
      const today = new Date().toISOString().split('T')[0]; 
      const sunResp = await fetch(`https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${today}&formatted=0`);
      const sunData = await sunResp.json();

      
    }

   
    selectedDestination.classList.remove("d-none");
    

  } catch (err) {
    console.error("Error updating country time & sun:", err);
  }
}




countriesBox.addEventListener("click", function (e) {
  const countryDiv = e.target.closest(".country");
  if (!countryDiv) return;

  const code = countryDiv.dataset.code;
  selectedCountry = { code, name: countryDiv.dataset.name, flag: `https://flagcdn.com/w40/${code.toLowerCase()}.png` };

  topSelectText.innerHTML = `<img src="${selectedCountry.flag}" width="20"> ${selectedCountry.name}`;
  globalCountrySelect.innerHTML = `<option value="${code}" selected>${selectedCountry.name}</option>`;
  customBox.classList.add("d-none");

  updateCountryTimeAndSun(code);
});




const HOLIDAYS_CONTAINER = document.getElementById("holidays-content"); // Ticketmaster Events
const HOLIDAYS_SELECTION = document.getElementById("holidays-selection");

const EVENTS_CONTAINER = document.getElementById("events-content"); // Public Holidays
const EVENTS_SELECTION = document.querySelector("#events-view .current-selection-badge");

const exploresIn = document.getElementById("global-search-btn");
const dashboardCountryInfoSection = document.getElementById("dashboard-country-info-section")


async function fetchCountryEvents(countryCode, year) {
  
  if (isFetchingEvents) {
    console.warn("Events fetch already in progress...");
    return null;
  }

  isFetchingEvents = true;

  const startDate = `${year}-01-01T00:00:00Z`;
  const endDate   = `${year}-12-31T23:59:59Z`;

  const url =
    `https://app.ticketmaster.com/discovery/v2/events.json` +
    `?apikey=VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y` +
    `&countryCode=${countryCode}` +
    `&startDateTime=${startDate}` +
    `&endDateTime=${endDate}` +
    `&size=20`;

  try {
    const res = await fetch(url);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Ticketmaster fetch error:", err);
    return null;
  } finally {
    
    isFetchingEvents = false;
  }
}


async function fetchCountryHolidays(countryCode, year) {
  const url = `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch holidays");
    return await res.json();
  } catch (err) {
    console.error("Holidays fetch error:", err);
    return [];
  }
}

/*************** RENDER FUNCTIONS ****************/
function renderHolidayCards(events) {
  HOLIDAYS_CONTAINER.innerHTML = "";

  if (!events?._embedded?.events) {
    HOLIDAYS_CONTAINER.innerHTML = "<p>No events found.</p>";
    return;
  }

  events._embedded.events.forEach(event => {
    const date = new Date(event.dates.start.localDate);
    const day = date.getDate();
    const month = date.toLocaleString("en", { month: "short" });
    const weekday = date.toLocaleString("en", { weekday: "long" });

    HOLIDAYS_CONTAINER.innerHTML += `
      <div class="holiday-card">
        <div class="holiday-card-header">
          <div class="holiday-date-box">
            <span class="day">${day}</span>
            <span class="month">${month}</span>
          </div>
          <button class="holiday-action-btn"><i class="fa-regular fa-heart"></i></button>
        </div>
        <h3>${event.name}</h3>
        <p class="holiday-name">${event.classifications?.[0]?.segment?.name || "Event"}</p>
        <div class="holiday-card-footer">
          <span class="holiday-day-badge"><i class="fa-regular fa-calendar"></i> ${weekday}</span>
          <span class="holiday-type-badge">${event.type || "Live"}</span>
        </div>
      </div>
    `;
  });
}

function renderHolidaysCards(holidays) {
  EVENTS_CONTAINER.innerHTML = "";

  if (!holidays || holidays.length === 0) {
    EVENTS_CONTAINER.innerHTML = "<p>No holidays found.</p>";
    return;
  }

  holidays.forEach(holiday => {
    const date = new Date(holiday.date);
    const day = date.getDate();
    const month = date.toLocaleString("en", { month: "short" });
    const weekday = date.toLocaleString("en", { weekday: "long" });

    EVENTS_CONTAINER.innerHTML += `
      <div class="event-card">
        <div class="event-card-image">
          <img src="https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&h=200&fit=crop" alt="${holiday.localName}">
          <span class="event-card-category">Holiday</span>
        </div>
        <div class="event-card-body">
          <h3>${holiday.name}</h3>
          <div class="event-card-info">
            <div><i class="fa-regular fa-calendar"></i> ${weekday}, ${month} ${day}, ${date.getFullYear()}</div>
          </div>
          <div class="event-card-footer">
            <button class="btn-event"><i class="fa-regular fa-heart"></i> Save</button>
          </div>
        </div>
      </div>
    `;
  });
}

/*************** HEADER UPDATES ****************/
function updateHolidaysHeader(countryData, year) {
  HOLIDAYS_SELECTION.innerHTML = `
    <div class="current-selection-badge">
      <img src="${countryData.flags.png}" class="selection-flag">
      <span>${countryData.name.common}</span>
      <span class="selection-year">${year}</span>
    </div>
  `;
}

function updateEventsHeader(countryData, city) {
  EVENTS_SELECTION.innerHTML = `
    <img src="${countryData.flags.png}" class="selection-flag">
    <span>${countryData.name.common}</span>
    <span class="selection-city">• ${city}</span>
  `;
}

/*************** long holiday ****************/
const LW_CONTAINER = document.getElementById("lw-content");
const LW_HEADER_SELECTION = document.querySelector(
  "#long-weekends-view .view-header-selection"
);
async function fetchLongWeekends(year, countryCode) {
  const url = `https://date.nager.at/api/v3/LongWeekend/${year}/${countryCode}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch long weekends");
    return await res.json();
  } catch (err) {
    console.error("LongWeekend API error:", err);
    return [];
  }
}


function updateLongWeekendHeader(countryData, year) {
  LW_HEADER_SELECTION.innerHTML = `
    <div class="current-selection-badge">
      <img src="${countryData.flags.png}" class="selection-flag">
      <span>${countryData.name.common}</span>
      <span class="selection-year">${year}</span>
    </div>
  `;
}


function renderLongWeekends(longWeekends) {
  LW_CONTAINER.innerHTML = "";

  if (!longWeekends.length) {
    LW_CONTAINER.innerHTML = `<p>No long weekends found.</p>`;
    return;
  }

  longWeekends.forEach((lw, index) => {
    const start = new Date(lw.startDate);
    const end = new Date(lw.endDate);
    const totalDays = lw.dayCount;

    const daysHtml = [];
    const tempDate = new Date(start);

    while (tempDate <= end) {
      const isWeekend = tempDate.getDay() === 5 || tempDate.getDay() === 6;
      daysHtml.push(`
        <div class="lw-day ${isWeekend ? "weekend" : ""}">
          <span class="name">${tempDate.toLocaleDateString("en", { weekday: "short" })}</span>
          <span class="num">${tempDate.getDate()}</span>
        </div>
      `);
      tempDate.setDate(tempDate.getDate() + 1);
    }

    LW_CONTAINER.innerHTML += `
      <div class="lw-card">
        <div class="lw-card-header">
          <span class="lw-badge">
            <i class="fa-solid fa-calendar-days"></i> ${totalDays} Days
          </span>
          <button class="holiday-action-btn lw-fav-btn">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>

        <h3>Long Weekend #${index + 1}</h3>

        <div class="lw-dates">
          <i class="fa-regular fa-calendar"></i>
          ${start.toLocaleDateString("en", { month: "short", day: "numeric" })}
          -
          ${end.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
        </div>

        <div class="lw-info-box ${lw.needBridgeDay ? "warning" : "success"}">
          <i class="fa-solid ${lw.needBridgeDay ? "fa-info-circle" : "fa-check-circle"}"></i>
          ${lw.needBridgeDay ? "Requires taking a bridge day off" : "No extra days off needed!"}
        </div>

        <div class="lw-days-visual">
          ${daysHtml.join("")}
        </div>
      </div>
    `;
  });
}




/*************** MY PLANS WITH LOCAL STORAGE & NEW CARD STYLE ****************/
const PLANS_CONTAINER = document.getElementById("plans-content");
const FILTER_BUTTONS = document.querySelectorAll(".plan-filter");
const CLEAR_ALL_BTN = document.getElementById("clear-all-plans-btn");


let myPlans = JSON.parse(localStorage.getItem("myPlans")) || [];


function updatePlansCounts() {
  const counts = { all: 0, holiday: 0, event: 0, longweekend: 0 };
  myPlans.forEach(plan => {
    counts.all++;
    if (plan.type === "holiday") counts.holiday++;
    if (plan.type === "event") counts.event++;
    if (plan.type === "longweekend") counts.longweekend++;
  });

  document.getElementById("filter-all-count").textContent = counts.all;
  document.getElementById("filter-holiday-count").textContent = counts.holiday;
  document.getElementById("filter-event-count").textContent = counts.event;
  document.getElementById("filter-lw-count").textContent = counts.longweekend;
}


function renderMyPlans(filter = "all") {
  PLANS_CONTAINER.innerHTML = "";

  const filteredPlans = myPlans.filter(p => filter === "all" ? true : p.type === filter);

  if (filteredPlans.length === 0) {
    PLANS_CONTAINER.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-heart-crack"></i></div>
        <h3>No Saved Plans Yet</h3>
        <p>Start exploring and save holidays, events, or long weekends you like!</p>
        <button class="btn-primary" id="start-exploring-btn">
          <i class="fa-solid fa-compass"></i> Start Exploring
        </button>
      </div>
    `;
    return;
  }

  filteredPlans.forEach(plan => {
    PLANS_CONTAINER.innerHTML += `
      <div class="plan-card" data-id="${plan.id}" data-type="${plan.type}">
        <span class="plan-card-type ${plan.type}">${plan.type.charAt(0).toUpperCase() + plan.type.slice(1)}</span>
        <div class="plan-card-content">
          <h4>${plan.name}</h4>
          <div class="plan-card-details">
            <div><i class="fa-regular fa-calendar"></i>${plan.date}</div>
            <div><i class="fa-solid fa-circle-info"></i>${plan.info || ""}</div>
          </div>
          <div class="plan-card-actions">
            <button class="btn-plan-remove">
              <i class="fa-solid fa-trash"></i> Remove
            </button>
          </div>
        </div>
      </div>
    `;
  });
}


function addPlan(plan) {
  if (!myPlans.find(p => p.id === plan.id && p.type === plan.type)) {
    myPlans.push(plan);
    localStorage.setItem("myPlans", JSON.stringify(myPlans));
    updatePlansCounts();
    renderMyPlans(document.querySelector(".plan-filter.active").dataset.filter);
  }
}


function removePlanById(id) {
  myPlans = myPlans.filter(p => p.id !== id);
  localStorage.setItem("myPlans", JSON.stringify(myPlans));
  updatePlansCounts();
  renderMyPlans(document.querySelector(".plan-filter.active").dataset.filter);
}


document.body.addEventListener("click", (e) => {
  
  if (e.target.closest(".holiday-action-btn")) {
    const card = e.target.closest(".holiday-card");
    const name = card.querySelector("h3").textContent;
    const date = card.querySelector(".holiday-day-badge").textContent;
    const image = card.querySelector("img") ? card.querySelector("img").src : "";
    const id = Date.now(); 
    addPlan({ id, type: "holiday", name, date, image, info: card.querySelector(".holiday-name")?.textContent || "" });

    
    e.target.closest("button").classList.add("added");
  }

  
  if (e.target.closest(".btn-event")) {
    const card = e.target.closest(".event-card");
    const name = card.querySelector("h3").textContent;
    const date = card.querySelector(".event-card-info div").textContent;
    const image = card.querySelector("img")?.src || "";
    const id = Date.now(); 
    addPlan({ id, type: "event", name, date, image });

   
    const heartBtn = card.querySelector(".btn-event i");
    if (heartBtn) heartBtn.style.color = "red";
  }

 
  if (e.target.closest(".btn-plan-remove")) {
    const planCard = e.target.closest(".plan-card");
    const id = parseInt(planCard.dataset.id);
    removePlanById(id);
  }
});

FILTER_BUTTONS.forEach(btn => {
  btn.addEventListener("click", () => {
    FILTER_BUTTONS.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderMyPlans(btn.dataset.filter);
  });
});


CLEAR_ALL_BTN.addEventListener("click", () => {
  myPlans = [];
  localStorage.removeItem("myPlans");
  updatePlansCounts();
  renderMyPlans();
});


updatePlansCounts();
renderMyPlans();


/*************** WEATHER FETCH ****************/

async function getCityCoordinates(cityName, countryCode) {
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&country=${countryCode}&count=1`
    );
    const data = await res.json();

    if (!data.results || !data.results.length) return null;

    return {
      lat: data.results[0].latitude,
      lon: data.results[0].longitude
    };
  } catch (err) {
    console.error("Geocoding error:", err);
    return null;
  }
}

async function fetchWeatherForecast(lat, lon) {
  try {
    const url =
      "https://api.open-meteo.com/v1/forecast" +
      `?latitude=${lat}` +
      `&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,uv_index` +
      `&hourly=temperature_2m,weather_code,precipitation_probability` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
      `&timezone=auto`;

    const res = await fetch(url);
    return await res.json();
  } catch (err) {
    console.error("Weather API error:", err);
    return null;
  }
}



function getWeatherIcon(code) {
  if (code === 0) return "fa-sun";
  if ([1,2,3].includes(code)) return "fa-cloud-sun";
  if ([45,48].includes(code)) return "fa-smog";
  if ([51,53,55,61,63,65,80,81,82].includes(code)) return "fa-cloud-rain";
  if ([71,73,75].includes(code)) return "fa-snowflake";
  if ([95,96,99].includes(code)) return "fa-bolt";
  return "fa-cloud";
}


function renderCurrentWeather(data, city) {
  if (!data?.current) return;

  document.querySelector(".weather-location span").textContent = city;
  document.querySelector(".temp-value").textContent = Math.round(data.current.temperature_2m);
  document.querySelector(".weather-feels").textContent =
    `Feels like ${Math.round(data.current.apparent_temperature)}°C`;

  document.querySelector(".detail-value").textContent =
    `${data.current.relative_humidity_2m}%`;

  const iconClass = getWeatherIcon(data.current.weather_code);
  document.querySelector(".weather-hero-icon i").className =
    `fa-solid ${iconClass}`;
}

function render7DayForecast(data) {
  const container = document.querySelector(".forecast-list");
  container.innerHTML = "";

  data.daily.time.forEach((date, i) => {
    const d = new Date(date);
    container.innerHTML += `
      <div class="forecast-day">
        <div class="forecast-day-name">
          <span class="day-label">${d.toLocaleDateString("en",{weekday:"short"})}</span>
          <span class="day-date">${d.getDate()} ${d.toLocaleDateString("en",{month:"short"})}</span>
        </div>
        <div class="forecast-icon">
          <i class="fa-solid ${getWeatherIcon(data.daily.weather_code[i])}"></i>
        </div>
        <div class="forecast-temps">
          <span class="temp-max">${Math.round(data.daily.temperature_2m_max[i])}°</span>
          <span class="temp-min">${Math.round(data.daily.temperature_2m_min[i])}°</span>
        </div>
      </div>
    `;
  });
}


/*************** sun time FETCH ****************/

async function fetchSunTimes(lat, lng, date) {
  try {
    const url =
      "https://api.sunrise-sunset.org/json" +
      `?lat=${lat}` +
      `&lng=${lng}` +
      `&date=${date}` +
      `&formatted=0`;

    const res = await fetch(url);
    const data = await res.json();

    if (data.status !== "OK") return null;
    return data.results;
  } catch (err) {
    console.error("Sun times fetch error:", err);
    return null;
  }
}


function formatTime(isoString) {
  return new Date(isoString).toLocaleTimeString("en", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getDayLength(start, end) {
  const diff = (new Date(end) - new Date(start)) / 60000;
  const h = Math.floor(diff / 60);
  const m = Math.round(diff % 60);
  return `${h}h ${m}m`;
}



function renderSunTimes(data, cityName, countryName, date) {
  if (!data) return;

  
  document.querySelector("#sun-times-view .selection-city").textContent = `• ${cityName}`;
  document.querySelector("#sun-times-view .current-selection-badge span").textContent = countryName;

  document.querySelector(".sun-location h2").innerHTML =
    `<i class="fa-solid fa-location-dot"></i> ${cityName}`;

  const dateObj = new Date(date);
  document.querySelector(".sun-date-display .date").textContent =
    dateObj.toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" });

  document.querySelector(".sun-date-display .day").textContent =
    dateObj.toLocaleDateString("en", { weekday: "long" });

  
  document.querySelector(".sun-time-card.dawn .time").textContent =
    formatTime(data.civil_twilight_begin);

  document.querySelector(".sun-time-card.sunrise .time").textContent =
    formatTime(data.sunrise);

  document.querySelector(".sun-time-card.noon .time").textContent =
    formatTime(data.solar_noon);

  document.querySelector(".sun-time-card.sunset .time").textContent =
    formatTime(data.sunset);

  document.querySelector(".sun-time-card.dusk .time").textContent =
    formatTime(data.civil_twilight_end);

  const dayLength = getDayLength(data.sunrise, data.sunset);
  document.querySelector(".sun-time-card.daylight .time").textContent = dayLength;

  
  const minutes =
    (new Date(data.sunset) - new Date(data.sunrise)) / 60000;
  const percent = ((minutes / 1440) * 100).toFixed(1);

  document.querySelector(".day-progress-fill").style.width = `${percent}%`;

  document.querySelector(".day-stat:nth-child(1) .value").textContent = dayLength;
  document.querySelector(".day-stat:nth-child(2) .value").textContent = `${percent}%`;
  document.querySelector(".day-stat:nth-child(3) .value").textContent =
    getDayLength(data.sunset, data.sunrise);
}



/*************** EXPLORE BUTTON ****************/
exploresIn.addEventListener("click", async function () {
  if (!selectedCountry) return alert("Please select a country");

  dashboardCountryInfoSection.classList.remove("d-none");

  const year = document.getElementById("global-year").value;
  const city = citySelect.value;

  const countryData = await getCountryByCode(selectedCountry.code);
  if (!countryData) return;

 
  document.getElementById("dashboard-flag").src = countryData.flags.png;
  document.getElementById("dashboard-country-name").textContent = countryData.name.common;
  document.getElementById("dashboard-official-name").textContent = countryData.name.official;
  document.getElementById("dashboard-region").textContent = `${countryData.region} • ${countryData.subregion}`;
  document.getElementById("detail-capital").textContent = countryData.capital?.[0] || "-";
  document.getElementById("detail-population").textContent = countryData.population.toLocaleString();
  document.getElementById("detail-area").textContent = countryData.area.toLocaleString() + " km²";
  document.getElementById("detail-continent").textContent = countryData.region;
  document.getElementById("detail-calling-code").textContent = "+" + (countryData.idd?.root || "") + (countryData.idd?.suffixes?.[0] || "");
  document.getElementById("detail-driving-side").textContent = countryData.car?.side || "-";
  document.getElementById("detail-week-start").textContent = countryData.startOfWeek || "-";
  document.getElementById("country-map-link").href = `https://www.google.com/maps/place/${countryData.name.common}`;

  
  const tz = countryData.timezones.find(t => !t.startsWith("UTC"));
  if (tz) {
    currentTimezone = tz;
    updateLocalTime();
  }

  
  updateHolidaysHeader(countryData, year);
  updateEventsHeader(countryData, city);

  const holidays = await fetchCountryHolidays(selectedCountry.code, year);
  renderHolidaysCards(holidays);

  const eventsData = await fetchCountryEvents(countryData.cca2, year);
  renderHolidayCards(eventsData);


  updateLongWeekendHeader(countryData, year);

  const longWeekendsData = await fetchLongWeekends(year, countryData.cca2);
  renderLongWeekends(longWeekendsData);
  const coords = await getCityCoordinates(city, selectedCountry.code);
  if (coords) {
    const weatherData = await fetchWeatherForecast(coords.lat, coords.lon);
    if (weatherData) {
      renderCurrentWeather(weatherData, city);
      render7DayForecast(weatherData);
    }
  }


  const sunTimesCountry = await getCityCoordinates(city, selectedCountry.code);
    if (sunTimesCountry) {
        const sunData = await fetchSunTimes(coords.lat, coords.lon, new Date().toISOString().split('T')[0]);
        renderSunTimes(sunData, city, countryData.name.common, new Date().toISOString().split('T')[0]);
    }

  

});




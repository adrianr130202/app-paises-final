const searchInput = document.querySelector('#search');
const container = document.querySelector('.container');
const body = document.querySelector('.main');
const loader = document.querySelector('.loader');
const formContainer = document.querySelector('.form-container');
const title = document.querySelector('.title');


// Se guardan los paises
let countries = [];

// Funcion que pide todos los paises
const getCountries = async () => {
  try {
    const response = await fetch(
      'https://restcountries.com/v3.1/all?fields=name,flags,capital,population,region,capitalInfo,subregion,timezones'
    );
    const data = await response.json();
    countries = data;
    console.log("Base de datos de países lista ");
  } catch (error) {
    console.error(error);
    container.innerHTML = '<p class="text-white">Error al cargar los datos.</p>';
  }
};

getCountries();

// Función del clima 
const getWeather = async (lat, lon) => {
  const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=cd1189e0340abb5439da70ba75d95714&units=metric&lang=es`);
  const data = await response.json();
  return data;
};

//  Renderizado lista de paises
const renderCountryList = (countries) => {
  container.innerHTML = '';
  countries.forEach(country => {
    const countryCard = document.createElement('div');
    countryCard.className = `flex items-center gap-4 p-4 rounded-xl bg-white/10 backdrop-blur border border-white/10 shadow-lg hover:scale-105 transition cursor-pointer text-white`;
    countryCard.innerHTML = `
      <img src="${country.flags.png}" class="w-10 h-6 rounded shadow">
      <p class="font-medium">${country.name.common}</p>
    `;
    countryCard.addEventListener('click', () => renderCountryDetail(country));
    container.appendChild(countryCard);
  });
};

//  Informacion de los paises
const renderCountryDetail = async (country) => {
  container.innerHTML = '<p class="text-white">Cargando detalles...</p>';

  const capital = country.capital ? country.capital[0] : 'No disponible';
  const population = country.population.toLocaleString('es-ES');
  const region = country.region;
  const subregion = country.subregion || 'No especificada';
  const timezone = country.timezones ? country.timezones[0] : 'N/A';
  const latlng = country.capitalInfo?.latlng;

  let weatherHTML = '';

  if (latlng) {
    const [lat, lon] = latlng;
    const weather = await getWeather(lat, lon);
    weatherHTML = `
      <div class="absolute bottom-0 left-0 right-0 bg-black/40 backdrop-blur-sm p-3 flex justify-around items-center text-xs border-t border-white/10">
        <div class="flex items-center gap-1">
          <img src="https://openweathermap.org/img/wn/${weather.weather[0].icon}.png" class="w-8">
          <span class="capitalize">${weather.weather[0].description}</span>
        </div>
        <div class="w-px h-4 bg-white/20"></div>
        <span>${weather.main.temp} °C</span>
      </div>
    `;
  }

  // Diseño de la imagen
  container.innerHTML = `
    <div class="col-span-full max-w-4xl mx-auto bg-slate-900/60 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row border border-white/10 text-white animate-fade-in">
      
      <div class="relative w-full md:w-1/2 h-64 md:h-auto">
        <img src="${country.flags.png}" class="w-full h-full object-cover">
        ${weatherHTML}
      </div>

      <div class="p-8 w-full md:w-1/2 flex flex-col justify-center">
        <h2 class="text-4xl font-bold mb-6 text-right">${country.name.common}</h2>
        <div class="space-y-2 text-slate-300 text-right text-sm">
          <p class="hover:text-white transition">${capital}</p>
          <p class="hover:text-white transition">${population} habitantes</p>
          <p class="hover:text-white transition">${region}</p>
          <p class="hover:text-white transition">${subregion}</p>
          <p class="hover:text-white transition font-mono">${timezone}</p>
        </div>
      </div>
    </div>
  `;
};

// Buscador

searchInput.addEventListener('input', e => {
  const value = e.target.value.toLowerCase().trim();
  container.innerHTML = '';

  if (value === '') return;

  const filteredCountries = countries.filter(country =>
    country.name.common.toLowerCase().startsWith(value)
  );

  if (filteredCountries.length > 10) {
    container.innerHTML = '<p class="text-white text-center col-span-full bg-black/20 py-2 rounded">La búsqueda debe ser más específica...</p>';
  } else if (filteredCountries.length > 1) {
    renderCountryList(filteredCountries);
  } else if (filteredCountries.length === 1) {
    renderCountryDetail(filteredCountries[0]);
  } else {
  
    container.innerHTML = '<p class="text-white text-center col-span-full">No hay países que comiencen con esa letra.</p>';
  }
});
import { useState, useEffect } from 'react'
import axios from 'axios'

const CountryDetails = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const capital = country.capital?.[0]
  const apiKey = import.meta.env.VITE_WEATHER_KEY

  useEffect(() => {
    if(!capital || !apiKey) return

    axios
      .get(
        `https://api.openweathermap.org/data/2.5/weater?q=${capital}&units=metric&appid=${apiKey}`
      )
      .then((response) => {
        setWeather(response.data)
      })
      .catch((error) => {
        console.log('Weather fecth error:', error.message)
      })
  }, [capital, apiKey])

  const languages = country.languages ? Object.values(country.languages) : []

  return (
    <div>
      <h1>{country.name.common}</h1>
      <div>capital {capital || 'N/A'}</div>
      <div>area {country.area}</div>

      <h3>languages:</h3>
      <ul>
        {languages.map((lang) => (
          <li key={lang}>{lang}</li>
        ))}
      </ul>

      <img
        src={country.flags.png}
        alt={country.flags.alt || `Flag of ${country.name.common}`}
        width="150"
      />

      {weather && (
        <div>
          <h2>Weather in {capital}</h2>
          <div>temperature {weather.main.temp} Celsius</div>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt={weather.weather[0].description}
          />
          <div>wind {weather.wind.speed} m/s</div>
        </div>
      )}

    </div>
  )
}


const App = () => {
  const [countries, setCountries] =useState([])
  const [filter, setFilter] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)


  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then((response) => {
        setCountries(response.data)
      })
  },[])

  const handleFilterChange = (event) => {
    setFilter(event.target.value)
    setSelectedCountry(null)
  }

  const matches = filter
    ? countries.filter((c) => 
        c.name.common.toLowerCase().includes(filter.toLowerCase())
      )
    : []

  const countryToShow = 
      selectedCountry || (matches.length === 1 ? matches[0] : null )
  
  return (
    <div>
      <div>
        find countries <input value={filter} onChange={handleFilterChange} />

      </div>

      {countryToShow ? (
        <CountryDetails country={countryToShow} />
      ) : matches.length > 10 ? (
        <div>Too many matches, specify another filter</div>
      ) : (
        <div>
          {matches.map((c) => (
            <div key={c.cca3}>
              {c.name.common}{' '}
              <button onClick={() => setSelectedCountry(c)}>show</button>
            </div>
          ))}
        </div>
      )}

    </div>
  )
}

export default App

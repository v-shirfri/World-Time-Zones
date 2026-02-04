import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchTimeNow, type TimeNowResult } from '../api/timeNow'
import { cities } from '../data/cities'
import { formatTime, getDayNightEmoji } from '../utils/timeFormat'

type CityTimes = Record<string, TimeNowResult>

const HomePage = () => {
  const [times, setTimes] = useState<CityTimes>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadTimes = useCallback(async () => {
    setLoading(true)
    setError(null)

    const results = await Promise.allSettled(
      cities.map(async (city) => ({
        id: city.id,
        result: await fetchTimeNow(city.timeZone)
      }))
    )

    const nextTimes: CityTimes = {}
    let hasError = false

    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        nextTimes[result.value.id] = result.value.result
      } else {
        hasError = true
      }
    })

    setTimes(nextTimes)
    setLoading(false)
    if (hasError) {
      setError('Some cities failed to load. Please try again.')
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    const run = async () => {
      try {
        await loadTimes()
      } catch (err) {
        if (isMounted) {
          setError('Some cities failed to load. Please try again.')
          setLoading(false)
        }
      }
    }

    run()

    const interval = setInterval(() => {
      loadTimes()
    }, 60000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [loadTimes])

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>World Time Zones</h1>
          <p>Pick a city to see its live time and details.</p>
        </div>
      </div>

      {loading && <div className="status">Loading time zones...</div>}

      {error && !loading && (
        <div className="status status-error">
          <span>{error}</span>
        </div>
      )}

      <div className="city-grid">
        {cities.map((city) => {
          const cityTime = times[city.id]
          const emoji = cityTime ? getDayNightEmoji(cityTime.date, city.timeZone) : '🌤️'
          return (
            <Link key={city.id} to={`/city/${city.id}`} className="city-card">
              <h2>{city.name}</h2>
              <p className="city-time">
                {cityTime ? formatTime(cityTime.date, city.timeZone) : 'Unavailable'} {emoji}
              </p>
              <p className="city-zone">{city.timeZone}</p>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export default HomePage

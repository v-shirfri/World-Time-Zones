import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchTimeNow, type TimeNowResult } from '../api/timeNow'
import { cities } from '../data/cities'
import { formatDate, formatTime, getDayNightEmoji } from '../utils/timeFormat'

const CityPage = () => {
  const { cityId } = useParams()
  const city = useMemo(
    () => cities.find((item) => item.id === cityId),
    [cityId]
  )

  const [timeData, setTimeData] = useState<TimeNowResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const isMountedRef = useRef(true)

  const loadCityTime = useCallback(async () => {
    if (!city) {
      setLoading(false)
      setError('City not found')
      return
    }

    try {
      setLoading(true)
      setError(null)
      const result = await fetchTimeNow(city.timeZone)
      if (!isMountedRef.current) {
        return
      }
      setTimeData(result)
      setLoading(false)
    } catch (err) {
      if (!isMountedRef.current) {
        return
      }
      setError('Unavailable')
      setLoading(false)
    }
  }, [city])

  useEffect(() => {
    isMountedRef.current = true

    loadCityTime()

    const interval = setInterval(() => {
      loadCityTime()
    }, 60000)

    return () => {
      isMountedRef.current = false
      clearInterval(interval)
    }
  }, [loadCityTime])

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>{city?.name ?? 'City Details'}</h1>
          <p>Local time, date, and full time zone information.</p>
        </div>
        <div className="header-actions">
          <button type="button" className="ghost-button" onClick={loadCityTime}>
            Refresh
          </button>
          <Link className="ghost-button" to="/">
            Back to Home
          </Link>
        </div>
      </div>

      {loading && <div className="status">Loading city details...</div>}

      {error && !loading && <div className="status status-error">{error}</div>}

      {!loading && !error && timeData && city && (
        <div className="details-card">
          <div>
            <h2>Local Time</h2>
            <p className="detail-value">
              {formatTime(timeData.date, city.timeZone)} {getDayNightEmoji(timeData.date, city.timeZone)}
            </p>
          </div>
          <div>
            <h2>Date</h2>
            <p className="detail-value">
              {formatDate(timeData.date, city.timeZone)}
            </p>
          </div>
          <div>
            <h2>Full IANA Time Zone</h2>
            <p className="detail-value">{timeData.timeZone}</p>
          </div>
        </div>
      )}
    </section>
  )
}

export default CityPage

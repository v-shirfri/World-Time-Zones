type TimeNowResponse = Record<string, unknown>

export type TimeNowResult = {
  date: Date
  timeZone: string
  fetchedAt: Date
}

const parseDateFromResponse = (data: TimeNowResponse): Date | null => {
  const stringCandidates = [
    data.dateTime,
    data.datetime,
    data.currentTime,
    data.current_time,
    data.iso8601,
    data.timeString
  ]

  for (const candidate of stringCandidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      const parsed = new Date(candidate)
      if (!Number.isNaN(parsed.getTime())) {
        return parsed
      }
    }
  }

  if (typeof data.date === 'string' && typeof data.time === 'string') {
    const combined = `${data.date}T${data.time}`
    const parsed = new Date(combined)
    if (!Number.isNaN(parsed.getTime())) {
      return parsed
    }
  }

  const numericCandidates = [data.timestamp, data.unixTime, data.unix]
  for (const candidate of numericCandidates) {
    if (typeof candidate === 'number' && Number.isFinite(candidate)) {
      const isMilliseconds = candidate > 1_000_000_000_000
      const parsed = new Date(isMilliseconds ? candidate : candidate * 1000)
      if (!Number.isNaN(parsed.getTime())) {
        return parsed
      }
    }
  }

  return null
}

export const fetchTimeNow = async (timeZone: string): Promise<TimeNowResult> => {
  try {
    const encodedZone = encodeURIComponent(timeZone)
    const endpoints = [
      `/time-now/api/timezone/${encodedZone}`,
      `/time-now/api/time/${encodedZone}`,
      `/time-now/api/timezone?tz=${encodedZone}`,
      `/time-now/api/time?tz=${encodedZone}`,
      `/time-now/timezone/${encodedZone}`,
      `/time-now/time?tz=${encodedZone}`
    ]

    let data: TimeNowResponse | null = null
    let lastStatus = ''

    for (const endpoint of endpoints) {
      const response = await fetch(endpoint)
      if (response.ok) {
        data = (await response.json()) as TimeNowResponse
        break
      }
      lastStatus = `${response.status}`
    }

    if (!data) {
      throw new Error(`Request failed with status ${lastStatus || 'unknown'}`)
    }

    const parsedDate = parseDateFromResponse(data)

    if (!parsedDate) {
      throw new Error('No valid date found in API response')
    }

    const apiTimeZone =
      (typeof data.timeZone === 'string' && data.timeZone) ||
      (typeof data.timezone === 'string' && data.timezone) ||
      (typeof data.ianaTimeZone === 'string' && data.ianaTimeZone) ||
      timeZone

    return { date: parsedDate, timeZone: apiTimeZone, fetchedAt: new Date() }
  } catch (error) {
    console.warn('Time API error, using local time fallback.', error)
    return { date: new Date(), timeZone, fetchedAt: new Date() }
  }
}

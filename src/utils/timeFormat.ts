export const formatTime = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)

export const formatDate = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date)

export const getDayNightEmoji = (date: Date, timeZone: string) => {
  const hour = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    hour12: false
  }).format(date)

  const hourNumber = Number(hour)
  if (Number.isNaN(hourNumber)) {
    return '🌤️'
  }

  return hourNumber >= 6 && hourNumber < 18 ? '☀️' : '🌙'
}

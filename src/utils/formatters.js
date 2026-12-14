export function formatDate(timestamp) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(timestamp))
}

export function formatTime(timestamp) {
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(timestamp))
}

export function formatTimeRange(startMs, durationMinutes) {
  const endMs = startMs + durationMinutes * 60 * 1000
  return `${formatTime(startMs)} – ${formatTime(endMs)}`
}

export function formatDateTime(timestamp) {
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(timestamp))
}

export function formatRelativeWindow(targetMs, nowMs = Date.now()) {
  const diff = targetMs - nowMs
  const absMin = Math.round(Math.abs(diff) / 60000)
  if (absMin < 60) {
    return diff >= 0 ? `in ${absMin}m` : `${absMin}m ago`
  }
  const hours = Math.round(absMin / 60)
  if (hours < 24) {
    return diff >= 0 ? `in ${hours}h` : `${hours}h ago`
  }
  const days = Math.round(hours / 24)
  return diff >= 0 ? `in ${days}d` : `${days}d ago`
}

export function toDatetimeLocalValue(timestamp) {
  const d = new Date(timestamp)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

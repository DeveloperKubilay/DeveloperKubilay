const millisecondsPerDay = 86_400_000
const turkeyDate = new Intl.DateTimeFormat('en', {
  timeZone: 'Europe/Istanbul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const sessionPicker = document.querySelector('#sessions')
const activeSession = document.querySelector('#active-session')
const readout = document.querySelector('#readout')
const remaining = document.querySelector('#remaining')
const unit = document.querySelector('#unit')
const calendarButton = document.querySelector('#calendar-button')
const sessions = Array.from(sessionPicker.querySelectorAll('input'), (input) => {
  const date = input.closest('label').querySelector('time').dateTime
  return { input, date, name: input.value, day: Date.parse(date) }
})

function todayInTurkey() {
  const { year, month, day } = Object.fromEntries(
    turkeyDate.formatToParts(new Date()).map(({ type, value }) => [type, value]),
  )

  return Date.UTC(Number(year), Number(month) - 1, Number(day))
}

const today = todayInTurkey()
let selectedSession = sessions.find((session) => session.day >= today) ?? sessions[0]

function updateCountdown() {
  const days = (selectedSession.day - todayInTurkey()) / millisecondsPerDay
  const value = days > 0 ? String(days) : days === 0 ? 'Bugün' : 'Geçti'

  if (remaining.textContent !== value) {
    readout.dataset.hasDays = String(days > 0)
    remaining.textContent = value
    unit.textContent = days > 0 ? 'gün kaldı' : ''
  }
}

function useSelectedSession() {
  activeSession.textContent = selectedSession.name
  calendarButton.setAttribute('aria-label', selectedSession.name + ' oturumunu takvime ekle')
  updateCountdown()
}

function downloadCalendarEvent() {
  const nextDay = new Date(selectedSession.day + millisecondsPerDay).toISOString().slice(0, 10)
  const formatDate = (date) => date.replaceAll('-', '')
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  const year = selectedSession.date.slice(0, 4)
  const eventId = `yks-${year}-${selectedSession.name.toLowerCase()}`
  const eventName = `YKS ${year} - ${selectedSession.name}`
  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DeveloperKubilay//YKS Sayaci//TR',
    'BEGIN:VEVENT',
    `UID:${eventId}@kubidev.com`,
    `DTSTAMP:${timestamp}`,
    `DTSTART;VALUE=DATE:${formatDate(selectedSession.date)}`,
    `DTEND;VALUE=DATE:${formatDate(nextDay)}`,
    `SUMMARY:${eventName}`,
    'URL:https://www.osym.gov.tr/Sayfa/SinavTakvimi/tr-TR',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')

  const url = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = eventId + '.ics'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

selectedSession.input.checked = true
useSelectedSession()
sessionPicker.disabled = false
calendarButton.disabled = false

sessionPicker.addEventListener('change', (event) => {
  selectedSession = sessions.find((session) => session.input === event.target)
  useSelectedSession()
})

calendarButton.addEventListener('click', downloadCalendarEvent)
window.addEventListener('pageshow', updateCountdown)
document.addEventListener('visibilitychange', updateCountdown)
setInterval(updateCountdown, 15_000)

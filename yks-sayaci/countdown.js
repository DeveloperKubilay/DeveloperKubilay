const secondsPerDay = 86_400
const millisecondsPerDay = secondsPerDay * 1000
const sessionPicker = document.querySelector('#sessions')
const activeDate = document.querySelector('#active-date')
const timer = document.querySelector('#timer')
const timerStatus = document.querySelector('#timer-status')
const calendarButton = document.querySelector('#calendar-button')
const digits = ['days', 'hours', 'minutes', 'seconds'].map((id) => document.getElementById(id))

const sessions = Array.from(sessionPicker.querySelectorAll('input'), (input) => {
  const date = document.querySelector(`[data-session="${input.value}"]`)
  // The ÖSYM calendar confirms the date. Count down to midnight in Türkiye.
  const countdownEnd = Date.parse(`${date.dateTime}T00:00:00+03:00`)
  return { input, date, name: input.value, countdownEnd }
})

const now = Date.now()
let selectedSession = sessions.find((session) => now < session.countdownEnd + millisecondsPerDay) ?? sessions[0]
let lastSecond

function updateCountdown() {
  const seconds = Math.ceil((selectedSession.countdownEnd - Date.now()) / 1000)
  if (seconds === lastSecond) return
  lastSecond = seconds

  const hasTimeLeft = seconds > 0
  timer.hidden = !hasTimeLeft
  timerStatus.hidden = hasTimeLeft

  if (!hasTimeLeft) {
    const message = seconds > -secondsPerDay ? 'Oturum bugün' : 'Oturum tarihi geçti'
    if (timerStatus.textContent !== message) timerStatus.textContent = message
    return
  }

  const values = [
    Math.floor(seconds / secondsPerDay),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
  values.forEach((value, index) => {
    const text = String(value).padStart(2, '0')
    if (digits[index].textContent !== text) digits[index].textContent = text
  })
}

function useSelectedSession() {
  activeDate.dateTime = selectedSession.date.dateTime
  activeDate.textContent = selectedSession.date.textContent
  calendarButton.setAttribute('aria-label', selectedSession.name + ' oturumunu takvime ekle')
  lastSecond = undefined
  updateCountdown()
}

function downloadCalendarEvent() {
  const date = selectedSession.date.dateTime
  const nextDay = new Date(Date.parse(date) + millisecondsPerDay).toISOString().slice(0, 10)
  const formatDate = (value) => value.replaceAll('-', '')
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  const year = date.slice(0, 4)
  const isMsu = selectedSession.name === 'MSÜ'
  const eventId = isMsu ? `msu-${year}` : `yks-${year}-${selectedSession.name.toLowerCase()}`
  const summary = isMsu ? `MSÜ ${year}` : `YKS ${year} - ${selectedSession.name}`
  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DeveloperKubilay//YKS Sayaci//TR',
    'BEGIN:VEVENT',
    `UID:${eventId}@kubidev.com`,
    `DTSTAMP:${timestamp}`,
    `DTSTART;VALUE=DATE:${formatDate(date)}`,
    `DTEND;VALUE=DATE:${formatDate(nextDay)}`,
    `SUMMARY:${summary}`,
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
setInterval(updateCountdown, 250)

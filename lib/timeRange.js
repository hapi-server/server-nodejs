const moment = require('moment')
const { timeregexes } = require('hapi-server-verifier').is

function normalizeTime (input, version) {
  if (typeof input !== 'string' || input.length > 30) return null
  const time = input.endsWith('Z') ? input : input + 'Z'
  const patterns = timeregexes(version)
  if (!Array.isArray(patterns) || !patterns.some(pattern =>
    typeof pattern === 'string' && pattern.length && new RegExp(pattern).exec(time)?.[0] === time
  )) return null

  const [whole, fraction = ''] = time.slice(0, -1).split('.')
  if (!/^[0-9]{0,9}$/.test(fraction)) return null
  // Moment does not represent leap seconds. Validate the calendar using :59,
  // then restore :60 so ordering and the backend timestamp retain that second.
  const leap = whole.endsWith(':60')
  const date = moment.utc(leap ? whole.slice(0, -2) + '59' : whole, moment.ISO_8601, true)
  if (!date.isValid() || date.year() > 9999) return null
  const seconds = date.format('YYYY-MM-DDTHH:mm:') + (leap ? '60' : date.format('ss'))
  return seconds + '.' + fraction.padEnd(9, '0') + 'Z'
}

module.exports = function timeRange (header) {
  const normalize = value => normalizeTime(value, header.HAPI)
  const start = normalize(header.status.x_startDateRequested)
  if (!start) return 1402
  const stop = normalize(header.status.x_stopDateRequested)
  if (!stop) return 1403
  if (stop <= start) return 1404
  const first = normalize(header.startDate)
  const last = normalize(header.stopDate)
  if (!first || !last) return 1500
  if (start < first || stop > last) return 1405
  return { start, stop }
}

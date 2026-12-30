const assert = require('assert').strict
const timeRange = require('../lib/timeRange')

for (const HAPI of ['2.0', '3.0', '3.1', '3.2']) {
  const range = (start, stop) => timeRange({
    HAPI,
    startDate: '1970Z',
    stopDate: '2020Z',
    status: { x_startDateRequested: start, x_stopDateRequested: stop }
  })
  assert.deepEqual(range('1970-001', '1970-01-01T00:00:00.000000001Z'), {
    start: '1970-01-01T00:00:00.000000000Z',
    stop: '1970-01-01T00:00:00.000000001Z'
  })
  for (const invalid of ['unknown', '1970-02-30Z', '1970Z\n', ['1970Z'], '1970-01-01T00:00:00.1234567890Z']) {
    assert.equal(range(invalid, '1971Z'), 1402)
    assert.equal(range('1970Z', invalid), 1403)
  }
  assert.equal(range('2016-366T23:59:60Z', '2017Z').start, '2016-12-31T23:59:60.000000000Z')
}

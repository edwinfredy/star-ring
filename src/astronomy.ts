import type { Coordinates, starStatusType } from './types'

const millisecondsPerDay = 86_400_000
const siderealDegreesPerDay = 360.98564736629

function normalizeDegrees(degrees: number) {
  return ((degrees % 360) + 360) % 360
}

function degreesToRadians(degrees: number) {
  return degrees * Math.PI / 180
}

function radiansToDegrees(radians: number) {
  return radians * 180 / Math.PI
}

export function getJulianDate(timestamp: number) {
  const date = new Date(timestamp)
  let year = date.getUTCFullYear()
  let month = date.getUTCMonth() + 1
  const day = date.getUTCDate()
  const utcTime =
    date.getUTCHours() +
    date.getUTCMinutes() / 60 +
    date.getUTCSeconds() / 3600 +
    date.getUTCMilliseconds() / 3_600_000

  if (month <= 2) {
    year--
    month += 12
  }

  const century = Math.floor(year / 100)
  const calendarCorrection = 2 - century + Math.floor(century / 4)

  return (
    Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) +
    day +
    calendarCorrection -
    1524.5 +
    utcTime / 24
  )
}

export function getGreenwichMeanSiderealTime(julianDate: number) {
  const centuriesSinceJ2000 = (julianDate - 2451545.0) / 36525
  const degrees =
    280.46061837 +
    360.98564736629 * (julianDate - 2451545.0) +
    0.000387933 * centuriesSinceJ2000 ** 2 -
    centuriesSinceJ2000 ** 3 / 38_710_000

  return normalizeDegrees(degrees)
}

export function calculateRiseSetTimes(
  timestamp: number,
  location: Coordinates,
  rightAscension: number,
  declination: number
) {
  const julianDate = getJulianDate(timestamp)
  const localSiderealTime = normalizeDegrees(
    getGreenwichMeanSiderealTime(julianDate) + location.longitude
  )
  const cosineHourAngle =
    -Math.tan(degreesToRadians(location.latitude)) *
    Math.tan(degreesToRadians(declination))

  let starStatus: starStatusType
  if (cosineHourAngle > 1) {
    starStatus = 'always-set'
  } else if (cosineHourAngle < -1) {
    starStatus = 'always-risen'
  } else {
    starStatus = 'rises-and-sets'
  }

  if (starStatus !== 'rises-and-sets') {
    return { starStatus, LST: localSiderealTime, risingTime: 0, settingTime: 0 }
  }

  const hourAngle = radiansToDegrees(Math.acos(cosineHourAngle))
  const risingSiderealTime = normalizeDegrees(rightAscension - hourAngle)
  const settingSiderealTime = normalizeDegrees(rightAscension + hourAngle)
  const timeUntilEvent = (eventSiderealTime: number) =>
    normalizeDegrees(eventSiderealTime - localSiderealTime) *
    millisecondsPerDay /
    siderealDegreesPerDay

  return {
    starStatus,
    LST: localSiderealTime,
    risingTime: timestamp + timeUntilEvent(risingSiderealTime),
    settingTime: timestamp + timeUntilEvent(settingSiderealTime)
  }
}

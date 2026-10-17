const { toGregorian, toEthiopian } = require('ethiopian-date');

/**
 * Ethiopian calendar date helpers
 */

const pad = (num) => String(num).padStart(2, '0');

/**
 * Get today's date in Ethiopian Calendar.
 *
 * Returns:
 * {
 *   year: 2019,
 *   month: 2,
 *   day: 29
 * }
 */
// const getTodayEthiopian = () => {
//   const now = new Date();

//   const [year, month, day] = toEthiopian(
//     now.getUTCFullYear(),
//     now.getUTCMonth() + 1,
//     now.getUTCDate()
//   );

//   return { year, month, day };
// };
const getTodayEthiopian = () => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Addis_Ababa',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, Number(part.value)])
  );

  const [year, month, day] = toEthiopian(
    values.year,
    values.month,
    values.day
  );

  return { year, month, day };
};

/**
 * Convert Ethiopian date to UTC Gregorian Date.
 *
 * Ethiopian date:
 * YYYY-MM-DD
 *
 * The database stores reportDate as a Gregorian Date (@db.Date),
 * so Ethiopian dates must be converted before querying PostgreSQL.
 */
const ethiopianToUTC = (year, month, day, endOfDay = false) => {
  const [gregorianYear, gregorianMonth, gregorianDay] = toGregorian(
    year,
    month,
    day
  );

  if (endOfDay) {
    return new Date(
      Date.UTC(
        gregorianYear,
        gregorianMonth - 1,
        gregorianDay,
        23,
        59,
        59,
        999
      )
    );
  }

  return new Date(
    Date.UTC(
      gregorianYear,
      gregorianMonth - 1,
      gregorianDay,
      0,
      0,
      0,
      0
    )
  );
};

/**
 * Convert an Ethiopian date to a JavaScript Date object
 * while keeping the Ethiopian date information.
 *
 * This is used internally for adding/subtracting Ethiopian
 * calendar days correctly.
 */
// const ethDateToUTC = (year, month, day) => {
//   return ethiopianToUTC(year, month, day);
// };
const ethDateToUTC = (year, month, day, endOfDay = false) => {
  return ethiopianToUTC(year, month, day, endOfDay);
};

/**
 * Convert a Gregorian UTC date back to Ethiopian date.
 */
const utcToEthiopian = (date) => {
  const [year, month, day] = toEthiopian(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate()
  );

  return { year, month, day };
};

/**
 * Add/subtract calendar days using JavaScript UTC dates.
 *
 * This is safe here because the date is always converted through
 * the Ethiopian calendar before being used as a database boundary.
 */
const addDays = (date, days) => {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
};

/**
 * Helper to create a UTC Gregorian date from an Ethiopian date.
 */
const createEthDate = (year, month, day, endOfDay = false) => {
  return ethDateToUTC(year, month, day, endOfDay);
};

/**
 * Calculate start and end dates based on reporting filters.
 *
 * Supported periods:
 *
 * daily
 * weekly
 * last30days
 * monthly
 * custom
 *
 * Important:
 * - All reporting periods are based on the Ethiopian Calendar.
 * - PostgreSQL still receives Gregorian UTC dates.
 * - Date ranges are inclusive.
 *
 * Examples:
 *
 * If today is EC 2019-02-29:
 *
 * daily:
 *   2019-02-29 → 2019-02-29
 *
 * weekly:
 *   2019-02-23 → 2019-02-29
 *
 * last30days:
 *   2019-01-30 → 2019-02-29
 *
 * monthly:
 *   2019-02-01 → 2019-02-29
 */
const getDateRange = (period = 'daily', startDate, endDate) => {
  const normalizedPeriod = (period || 'daily').toLowerCase();

  const today = getTodayEthiopian();

  let start;
  let end;

  switch (normalizedPeriod) {
    /**
     * TODAY
     *
     * EC 2019-02-29
     * → 2019-02-29
     */
    case 'daily':
      start = createEthDate(
        today.year,
        today.month,
        today.day
      );

      end = createEthDate(
        today.year,
        today.month,
        today.day,
        true
      );
      break;

    /**
     * LAST 7 DAYS
     *
     * Today minus 6 days through today.
     *
     * Example:
     * 2019-02-29
     * → 2019-02-23 to 2019-02-29
     */
    case 'weekly': {
      const todayGregorian = createEthDate(
        today.year,
        today.month,
        today.day
      );

      const sevenDayStart = addDays(todayGregorian, -6);

      const ethStart = utcToEthiopian(sevenDayStart);

      start = createEthDate(
        ethStart.year,
        ethStart.month,
        ethStart.day
      );

      end = createEthDate(
        today.year,
        today.month,
        today.day,
        true
      );

      break;
    }

    /**
     * LAST 30 DAYS
     *
     * IMPORTANT:
     * We subtract 29 days because both start and end
     * dates are included.
     *
     * Example:
     *
     * Today:
     * EC 2019-02-29
     *
     * Start:
     * EC 2019-01-30
     *
     * Included:
     * Jan 30 ... Feb 29 = 30 days
     */
    case 'last30days': {
      const todayGregorian = createEthDate(
        today.year,
        today.month,
        today.day
      );

      const last30Start = addDays(todayGregorian, -29);

      const ethStart = utcToEthiopian(last30Start);

      start = createEthDate(
        ethStart.year,
        ethStart.month,
        ethStart.day
      );

      end = createEthDate(
        today.year,
        today.month,
        today.day,
        true
      );

      break;
    }

    /**
     * THIS MONTH
     *
     * Ethiopian month-to-date.
     *
     * Example:
     *
     * Today:
     * EC 2019-02-29
     *
     * Start:
     * EC 2019-02-01
     *
     * End:
     * EC 2019-02-29
     *
     * This also works for Pagume (month 13).
     */
    case 'monthly':
      start = createEthDate(
        today.year,
        today.month,
        1
      );

      end = createEthDate(
        today.year,
        today.month,
        today.day,
        true
      );

      break;

    /**
     * CUSTOM
     *
     * User provides Ethiopian dates:
     *
     * startDate = YYYY-MM-DD
     * endDate   = YYYY-MM-DD
     *
     * Example:
     * 2019-01-10 → 2019-02-05
     */
    case 'custom': {
      if (!startDate || !endDate) {
        throw new Error(
          'startDate and endDate are required for custom period filters.'
        );
      }

      const [ethStartYear, ethStartMonth, ethStartDay] =
        startDate.split('-').map(Number);

      const [ethEndYear, ethEndMonth, ethEndDay] =
        endDate.split('-').map(Number);

      start = createEthDate(
        ethStartYear,
        ethStartMonth,
        ethStartDay
      );

      end = createEthDate(
        ethEndYear,
        ethEndMonth,
        ethEndDay,
        true
      );

      break;
    }

    default:
      throw new Error(
        'Invalid period filter. Must be daily, weekly, last30days, monthly, or custom.'
      );
  }

  return { start, end };
};

module.exports = {
  getDateRange,
};
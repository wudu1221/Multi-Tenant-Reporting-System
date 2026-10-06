const { toGregorian } = require('ethiopian-date');

/**
 * Helper to calculate start and end dates based on filter criteria
 * @param {string} period - 'daily' | 'weekly' | 'monthly' | 'custom'
 * @param {string} startDate - YYYY-MM-DD in Ethiopian Calendar (for custom)
 * @param {string} endDate - YYYY-MM-DD in Ethiopian Calendar (for custom)
 */
const getDateRange = (period = 'daily', startDate, endDate) => {
  const now = new Date();
  let start = new Date(now);
  let end = new Date(now);

  switch ((period || 'daily').toLowerCase()) {
    case 'daily':
      start.setUTCHours(0, 0, 0, 0);
      end.setUTCHours(23, 59, 59, 999);
      break;

    case 'weekly':
      start.setUTCDate(now.getUTCDate() - 6);
      start.setUTCHours(0, 0, 0, 0);
      end.setUTCHours(23, 59, 59, 999);
      break;

    case 'monthly':
      start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
      end.setUTCHours(23, 59, 59, 999);
      break;

    case 'custom':
      if (!startDate || !endDate) {
        throw new Error('startDate and endDate are required for custom period filters.');
      }

      // 1. Parse Ethiopian Start Date (YYYY-MM-DD) -> Convert to Gregorian
      const [ethStartYear, ethStartMonth, ethStartDay] = startDate.split('-').map(Number);
      const [gStartYear, gStartMonth, gStartDay] = toGregorian(ethStartYear, ethStartMonth, ethStartDay);
      
      start = new Date(Date.UTC(gStartYear, gStartMonth - 1, gStartDay, 0, 0, 0, 0));

      // 2. Parse Ethiopian End Date (YYYY-MM-DD) -> Convert to Gregorian
      const [ethEndYear, ethEndMonth, ethEndDay] = endDate.split('-').map(Number);
      const [gEndYear, gEndMonth, gEndDay] = toGregorian(ethEndYear, ethEndMonth, ethEndDay);

      end = new Date(Date.UTC(gEndYear, gEndMonth - 1, gEndDay, 23, 59, 59, 999));
      break;

    default:
      throw new Error('Invalid period filter. Must be daily, weekly, monthly, or custom.');
  }

  return { start, end };
};

module.exports = { getDateRange };
import { toEthiopian, toGregorian } from 'ethiopian-date';

/**
 * Get current date in Ethiopian Calendar as YYYY-MM-DD
 */
export const getCurrentEthiopianDate = () => {
  const today = new Date();
  const [ethYear, ethMonth, ethDay] = toEthiopian(
    today.getFullYear(),
    today.getMonth() + 1,
    today.getDate()
  );
  
  const pad = (num) => String(num).padStart(2, '0');
  return `${ethYear}-${pad(ethMonth)}-${pad(ethDay)}`;
};

/**
 * Converts a Gregorian ISO string or Date object to an Ethiopian date string (YYYY-MM-DD)
 * Useful for displaying database records in tables.
 */
export const formatToEthiopian = (dateInput) => {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  
  const [ethYear, ethMonth, ethDay] = toEthiopian(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  );

  const pad = (num) => String(num).padStart(2, '0');
  return `${ethYear}-${pad(ethMonth)}-${pad(ethDay)}`;
};
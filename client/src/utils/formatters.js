import dayjs from 'dayjs';

export const formatDate = (value, format = 'DD MMM YYYY') => {
  if (!value) {
    return '—';
  }
  return dayjs(value).format(format);
};

export const minutesToTime = (minutes) => {
  if (minutes === undefined || minutes === null) {
    return '--:--';
  }
  const hours = Math.floor(minutes / 60)
    .toString()
    .padStart(2, '0');
  const mins = Math.round(minutes % 60)
    .toString()
    .padStart(2, '0');
  return `${hours}:${mins}`;
};

export const formatDuration = (minutes) => {
  if (minutes === undefined || minutes === null) {
    return '—';
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const hourPart = hours ? `${hours}h` : '';
  const minutePart = mins ? `${mins}m` : '';
  return `${hourPart} ${minutePart}`.trim() || '0m';
};

export const currency = (value = 0) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);


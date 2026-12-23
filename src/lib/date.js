const MS_PER_DAY = 24 * 60 * 60 * 1000;

const differenceInDays = (later, earlier) =>
  Math.floor((later - earlier) / MS_PER_DAY);

const formatDistanceToNow = (date) => {
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'always' });
  const days = differenceInDays(date, new Date());
  const abs = Math.abs(days);

  if (abs < 30) {
    return rtf.format(days, 'day');
  }

  if (abs < 365) {
    return rtf.format(Math.round(days / 30), 'month');
  }

  return rtf.format(Math.round(days / 365), 'year');
};

module.exports = {
  differenceInDays,
  formatDistanceToNow
};

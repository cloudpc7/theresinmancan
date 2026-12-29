const MEDIUM_DATE = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

// "2026-12-28T12:00:00.000Z" → "Dec 28, 2026"
export const formatDate = (date) => MEDIUM_DATE.format(new Date(date));

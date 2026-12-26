
// Business logic: no Express here, so it can be tested on its own
const DAY_MS = 24 * 60 * 60 * 1000;

// Converts "YYYY-MM-DD" to a UTC time value
function parseDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    throw new Error('Date must be YYYY-MM-DD');
  }

  const time = Date.parse(`${text}T00:00:00Z`);

  if (
    Number.isNaN(time) ||
    new Date(time).toISOString().slice(0, 10) !== text
  ) {
    throw new Error('Invalid calendar date');
  }

  return time;
}

function daysLate(dueDate, returnDate) {
  const days = (parseDate(returnDate) - parseDate(dueDate)) / DAY_MS;
  return Math.max(0, days);
}

// Fine calculation based on the number of days late
function calculateFine(days) {
  if (!Number.isInteger(days) || days < 0) {
    throw new Error('Days must be a non-negative integer');
  }

  if (days <= 5) return days * 2;
  if (days <= 15) return 10 + (days - 5) * 5;

  return 60 + (days - 15) * 10;
}

module.exports = { daysLate, calculateFine };

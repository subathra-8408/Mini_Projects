
const express = require('express');
const path = require('path');
const { daysLate, calculateFine } = require('./fine');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/fine', (req, res) => {
  const { dueDate, returnDate } = req.body || {};

  try {
    const days = daysLate(dueDate, returnDate);

    res.json({
      daysLate: days,
      fine: calculateFine(days)
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = app;

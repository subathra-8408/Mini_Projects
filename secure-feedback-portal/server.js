
const express = require('express');
const helmet = require('helmet');
const sanitizeHtml = require('sanitize-html');
const { body, validationResult, checkExact } = require('express-validator');
const path = require('path');

const app = express();

app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const feedbacks = [];

const decode = s => s.replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&amp;/g, '&');

function clean(value) {
  if (typeof value !== 'string') return value;

  let text = value;
  let previous;

  do {
    previous = text;
    text = decode(
      sanitizeHtml(previous, {
        allowedTags: [],
        allowedAttributes: {}
      })
    );
  } while (text !== previous);

  return text.trim();
}

const isText = value => typeof value === 'string';

const rules = [
  body('name').customSanitizer(clean)
    .custom(isText).withMessage('Name is required').bail()
    .matches(/^\p{L}[\p{L}\p{M} .'-]{1,49}$/u)
    .withMessage('Name must be 2-50 letters'),

  body('email').customSanitizer(clean)
    .custom(isText).withMessage('Email is required').bail()
    .isLength({ max: 100 })
    .isEmail()
    .withMessage('Enter a valid email address'),

  body('rating')
    .custom(v => Number.isInteger(v) && v >= 1 && v <= 5)
    .withMessage('Rating must be a whole number from 1 to 5'),

  body('message').customSanitizer(clean)
    .custom(isText).withMessage('Message is required').bail()
    .isLength({ min: 10, max: 500 })
    .withMessage('Message must be 10-500 characters'),

  checkExact([], { message: 'Unexpected field in request' })
];

// Save feedback
app.post('/api/feedback', rules, (req, res) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array().map(e => ({
      field: e.path || 'form',
      message: e.msg
    }));

    return res.status(400).json({ errors });
  }

  const { name, email, rating, message } = req.body;

  const item = {
    id: feedbacks.length + 1,
    name,
    email,
    rating,
    message
  };

  feedbacks.push(item);

  res.status(201).json(item);
});

// Public feedback list without email
app.get('/api/feedback', (req, res) => {
  res.json(
    feedbacks.map(({ id, name, rating, message }) => ({
      id,
      name,
      rating,
      message
    }))
  );
});

// Safe error handler
app.use((err, req, res, next) => {
  const status = err.status || 500;

  const message = status === 413
    ? 'Request body is too large'
    : status === 400
    ? 'Malformed JSON'
    : 'Server error';

  res.status(status).json({
    errors: [{
      field: 'form',
      message
    }]
  });
});

app.listen(3000, () => {
  console.log(
    'Feedback portal running at http://localhost:3000'
  );
});

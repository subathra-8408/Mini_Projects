
// All settings are read from environment variables in this one file
const required = ['NODE_ENV', 'APP_NAME', 'API_KEY'];
const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error('Missing environment variables: ' + missing.join(', '));
  process.exit(1);
}

module.exports = {
  env: process.env.NODE_ENV,
  appName: process.env.APP_NAME,
  apiKey: process.env.API_KEY,
  port: Number(process.env.PORT) || 3000
};

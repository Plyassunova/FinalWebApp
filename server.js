require('dotenv').config();
const { initPostgres } = require('./src/config/postgres');
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

async function start() {
  if (process.env.NODE_ENV !== 'test') {
    await initPostgres();
  }
  return app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

if (require.main === module) {
  start();
}

module.exports = { app, start };

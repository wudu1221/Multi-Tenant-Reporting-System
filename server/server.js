// server/src/server.js (or server/server.js)
const app = require('./app'); // adjust path if app.js is in root or src
const dotenv = require('dotenv');

dotenv.config();

const PORT = process.env.PORT || 5003;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

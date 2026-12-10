require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', require('./routes'));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Shob error ekhane ashe
app.use((err, req, res, next) => {
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.code === 11000) return res.status(409).json({ message: 'Already exists' });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

module.exports = app;

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => app.listen(PORT, () => console.log('Server running on http://localhost:' + PORT)))
    .catch((e) => {
      console.error('MongoDB connect hoy nai:', e.message);
      process.exit(1);
    });
}

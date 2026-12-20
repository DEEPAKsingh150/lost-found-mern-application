const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '3mb' }));
app.use(express.urlencoded({ extended: true }));

// Database Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB Connected Successfully'))
.catch((err) => console.log('MongoDB Connection Error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/items', require('./routes/item'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// if (process.env.NODE_ENV === 'production') {
//   const frontendBuild = path.join(__dirname, '..', 'frontend', 'build');
//   app.use(express.static(frontendBuild));
//   app.get('*', (req, res, next) => {
//     if (req.path.startsWith('/api/')) return next();
//     res.sendFile(path.join(frontendBuild, 'index.html'));
//   });
// }

// Root Route
app.get('/', (req, res) => {
  res.json({ message: 'Lost and Found API is running' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

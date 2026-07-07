const dotenv = require('dotenv');
const app = require('./app');
const pool = require('./config/db');

dotenv.config();

const port = process.env.PORT || 5001;

const startServer = async () => {
  try {
    await pool.getConnection();
    console.log('Database connected');
  } catch (error) {
    console.warn('Database connection warning:', error.message);
  }

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

startServer();

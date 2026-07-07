const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const orderRoutes = require('./routes/order.routes');
const userRoutes = require('./routes/user.routes');
const notFoundMiddleware = require('./middlewares/notFound.middleware');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1', orderRoutes);
app.use('/api/v1', userRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;

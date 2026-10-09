// server/src/app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./src/routes/auth.routes');
const errorHandler = require('./src/middleware/error.middleware');
const superAdminRoutes = require('./src/routes/superAdmin.routes');
const centerAdminRoutes = require('./src/routes/centerAdmin.routes');
const staffReportRoutes = require('./src/routes/staffReport.routes');
const managerRoutes = require('./src/routes/manager.routes');
const superManagerRoutes = require('./src/routes/superManager.routes');
const exportRoutes = require('./src/routes/export.routes');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// app.use(morgan('dev'));
app.use(morgan('dev', {
  skip: (req, res) => res.statusCode < 400
}));

// 1. Mount All API Routes
app.use('/api/auth', authRoutes);
app.use('/api/super-admin', superAdminRoutes);
app.use('/api/admin', centerAdminRoutes);
app.use('/api/reports', staffReportRoutes);
app.use('/api/manager', managerRoutes);
app.use('/api/super-manager', superManagerRoutes);
app.use('/api/export', exportRoutes);

// 2. Error Handler MUST be registered LAST
app.use(errorHandler);

module.exports = app;
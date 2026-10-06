// server/src/middleware/error.middleware.js

const errorHandler = (err, req, res, next) => {
  console.error('❌ Global Error:', err);

  // 1. Prisma Known Request Errors (e.g., Unique constraint failed)
  if (err.code === 'P2002') {
    const fields = err.meta?.target ? err.meta.target.join(', ') : 'field';
    return res.status(409).json({
      message: `Duplicate entry error. A record with this ${fields} already exists.`,
    });
  }

  // 2. Prisma Record Not Found Error
  if (err.code === 'P2025') {
    return res.status(404).json({
      message: err.meta?.cause || 'Requested record was not found.',
    });
  }

  // 3. Custom Operational Errors
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
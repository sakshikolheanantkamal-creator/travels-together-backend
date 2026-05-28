const errorHandler = (err, req, res, next) => {
  console.error('--- ERROR START ---');
  console.error(`Method: ${req.method} | URL: ${req.url}`);
  console.error(err.stack);
  console.error('--- ERROR END ---');
  
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
};

const logger = (req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
};

module.exports = { errorHandler, logger };

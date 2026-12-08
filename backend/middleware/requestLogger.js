module.exports = function requestLogger(req, res, next) {
  const started = performance.now();
  const path = req.path;
  res.on('finish', () => {
    const elapsed = (performance.now() - started).toFixed(1);
    console.log(`[${req.method}] [${path}] [${res.statusCode}] [${elapsed} ms]`);
  });
  next();
};

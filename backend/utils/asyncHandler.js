// async route e error hole server.js er error handler e pathay
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

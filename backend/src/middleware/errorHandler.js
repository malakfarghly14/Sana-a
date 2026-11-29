export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `المسار غير موجود: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'حدث خطأ غير متوقع في الخادم',
    ...(err.errors ? { errors: err.errors } : {}),
  });
}

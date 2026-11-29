import jwt from 'jsonwebtoken';

const JWT_SECRET =
  process.env.JWT_SECRET || 'sonaa_super_secret_key_change_in_production';

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'يرجى تسجيل الدخول للمتابعة',
    });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجدداً',
    });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك صلاحية للوصول إلى هذا المورد',
      });
    }
    return next();
  };
}

export function requireHeadAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin' || req.user.adminLevel !== 'head') {
    return res.status(403).json({
      success: false,
      message: 'هذه الصلاحية مقصورة على المدير الرئيسي (Head Admin) فقط',
    });
  }
  return next();
}

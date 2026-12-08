const jwt = require("jsonwebtoken");

const protegerRoute = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        message: "Vous devez être connecte",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Token invalide",
    });
  }
};

const autoriserRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Acces interdit",
      });
    }

    next();
  };
};

module.exports = {
  protegerRoute,
  autoriserRole,
};

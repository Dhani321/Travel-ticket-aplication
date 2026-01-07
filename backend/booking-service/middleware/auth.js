const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    console.log(
      "[Auth Middleware] Authorization header:",
      authHeader ? authHeader.substring(0, 30) + "..." : "MISSING"
    );

    const token = authHeader?.split(" ")[1];

    if (!token) {
      console.log("[Auth Middleware] No token found");
      return res.status(401).json({
        success: false,
        message: "Authentication token required",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log(
      "[Auth Middleware] Token valid for user:",
      decoded.id,
      decoded.email
    );
    req.user = decoded;
    next();
  } catch (error) {
    console.log("[Auth Middleware] Token verification failed:", error.message);
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required",
    });
  }
  next();
};

module.exports = { authMiddleware, isAdmin };

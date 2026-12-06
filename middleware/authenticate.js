const jwt = require("jsonwebtoken");

function authenticateToken(req, res, next) {

  const token = req.cookies.access_token;

  if (!token) {
    return res.status(401).json({
      message: "Authentication token missing",
    });
  }


  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {urn: decoded.sub};
    next();
  } catch (err) {
    return res.status(401).json({
      message: "Invalid or expired authentication cookie",
    });
  }
}

module.exports = authenticateToken;

import jwt from "jsonwebtoken";

export default function auth(req, res, next) {
  try {
    // Token expected in Authorization header: "Bearer <token>"
    const authHeader = req.header("Authorization");
    if (!authHeader) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const token = authHeader.split(" ")[1]; // Bearer <token>
    if (!token) {
      return res.status(401).json({ success: false, message: "Token missing" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user; // req.user.id will contain user ID
    next();
  } catch (err) {
    console.error(err);
    res.status(401).json({ success: false, message: "Invalid token", error: err.message });
  }
}

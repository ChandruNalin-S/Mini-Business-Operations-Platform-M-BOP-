import jwt from "jsonwebtoken";

const authAdmin = (req, res, next) => {
  try {
 
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({ message: "No access token provided" });
    }
    
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    if (decoded.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    req.user = decoded;

    next();
  } catch (err) {
    console.error("Auth Admin Error:", err.message);
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

export default authAdmin;

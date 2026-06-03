const jwt = require("jsonwebtoken");
const Blocklist = require("../model/blocklist");

const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Please login first" });
    }
    const token = authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Please login first" });
    }

    try {
        const blockUser = await Blocklist.findOne({ token });
        if (blockUser) {
            return res.status(401).json({ message: "You are blocked" });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Session expired. Please login again." });
        }
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({ message: "Invalid token structure." });
        }
        res.status(500).json({ message: error.message });
    }
}

module.exports = authMiddleware;


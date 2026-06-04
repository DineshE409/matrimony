const User = require("../model/user");
const express = require("express");
const route = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Blocklist = require("../model/blocklist");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");
const { getFriendlyErrorMessage } = require("../utils/errorHandler");


const register = async (req, res) => {
    try {

        const { username, mail, mobile, password } = req.body;
        
        if (!username || !mail || !mobile || !password) {
            res.status(400).json({ message: "Please fill all the fields" });
            return;
        }

        const existingUser = await User.findOne({ username });
        const existingMobile = await User.findOne({ mobile });
        if (existingUser && existingMobile) {
            res.status(400).json({ message: "User already exists" });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            username,
            mail,
            mobile,
            password: hashedPassword
        })

        const newUser = await user.save();
        res.status(201).json(newUser);
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
}

const getToken = (id) => {
    const token = jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    return token;
}

const getUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
}

const login = async (req, res) => {
    try {
        const { mail, password } = req.body;

        if (!mail || !password) {
            res.status(400).json({ message: "Please fill all the fields" });
            return;
        }

        const loginuser = await User.findOne({ mail });
        if (!loginuser) {
            res.status(400).json({ message: "Invalid credentials" });
            return;
        }

        const isPasswordValid = await bcrypt.compare(password, loginuser.password);
        if (!isPasswordValid) {
            res.status(400).json({ message: "Invalid credentials" });
            return;
        }
        const token = await getToken(loginuser._id);
        res.status(200).json({ message: `${loginuser.username} has been Successfully Logged in`, token: `${token}` });
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
}

const logout = async (req, res) => {
    try {
        const token = req.headers.authorization;
        if (!token) {
            return res.status(401).json({ message: "Please login first" });
        }

        const checkToken = await Blocklist.findOne({ token });
        if (checkToken) {
            return res.status(401).json({ message: "You are blocked" });
        }

        const blockToken = new Blocklist({
            token
        })
        await blockToken.save();
        res.status(200).json({ message: "Successfully Logged out" });
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
}

const forget = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            res.status(400).json({ message: "Please fill all the fields" });
            return;
        }

        // The email is stored in the 'mail' field.
        const user = await User.findOne({ mail: email });

        if (!user) {
            res.status(400).json({ message: "Invalid credentials" });
            return;
        }

        const resetToken = crypto.randomBytes(32).toString("hex");

        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.resetToken = hashedToken;
        user.resetTokenExpiry = Date.now() + 15 * 60 * 1000;
        await user.save();

        const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/reset-password/${resetToken}`;
        await sendEmail(user.mail, resetUrl);
        res.status(200).json({ message: "Password reset link has been sent to your email" });
    } catch (error) {
        const status = error.code === "EMAIL_CONFIG_MISSING" ? 500 : 502;
        res.status(status).json({ message: error.message || "Failed to send reset email" });
    }
}

const resetpassword = async (req, res) => {
    const { resetToken } = req.params;
    const { newpassword } = req.body;

    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    const user = await User.findOne({
        resetToken: hashedToken,
        resetTokenExpiry: { $gt: Date.now() }
    })

    if (!user) {
        return res.status(400).json({ message: "Invalid token" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newpassword, salt);

    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;

    await user.save();
    res.status(200).json({ message: "Password reset successfully" });

}


module.exports = {
    register,
    getUser,
    login,
    logout,
    forget,
    resetpassword
}

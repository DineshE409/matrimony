const express = require("express");
const route = express.Router();
const controller = require("../controller/authController");
const authMidd = require("../middleware/authmiddleware.js");
const ddController = require("../controller/dropdownController");
const profileController = require("../controller/profileController");
const profile = require("../model/profileModel.js");
const profileview = require("../model/profileView.js");
const interest = require("../model/interest.js");
const shortlist = require("../model/shortlisted.js");
const message = require("../model/message.js");
const user = require("../model/user.js");

route.post("/register", controller.register);
route.get("/user", authMidd, controller.getUser);
route.post("/login", controller.login);
route.get("/logout", authMidd, controller.logout);
route.get("/getvalues", ddController.getddvalue);
route.post("/createvalues", ddController.createddvalue);
route.post("/forgetpassword", controller.forget);
route.patch("/resetpassword/:resetToken", controller.resetpassword);
route.post("/profile/create", authMidd, profileController.createProfile);
route.get("/profile/me", authMidd, profileController.getProfile);
route.patch("/profile/update", authMidd, profileController.updateProfile);
route.get("/dashboard", authMidd, profileController.dashboard);
route.get("/profiles", authMidd, profileController.discoverProfiles);
route.get("/profile/user/:userId", authMidd, profileController.getProfileById);
route.post("/profile/shortlist/:userId", authMidd, profileController.toggleShortlist);
route.get("/profile/shortlisted", authMidd, profileController.getShortlistedProfiles);
route.post("/profile/interest/:userId", authMidd, profileController.sendInterest);
route.patch("/profile/interest/:interestId", authMidd, profileController.respondInterest);
route.get("/profile/interests", authMidd, profileController.getInterests);
route.get("/notifications", authMidd, profileController.getNotifications);

module.exports = route;







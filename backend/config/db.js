const express = require("express");
const mongoose = require("mongoose");

const db = () => {
    mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");
}

module.exports = db;
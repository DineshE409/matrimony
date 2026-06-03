const mongoose = require("mongoose");

const shortlistSchema = new mongoose.Schema({
    forUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    byUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, { timestamps: true });

module.exports = mongoose.model("Shortlist", shortlistSchema);
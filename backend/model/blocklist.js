const mongoose = require("mongoose");

const blocklistSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        unique: true,
    },
});

module.exports = mongoose.model("Blocklist", blocklistSchema);
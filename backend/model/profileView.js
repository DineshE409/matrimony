const mongoose = require("mongoose");

const profileviewSchema = new mongoose.Schema({
    viewedUserID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    viewerUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model("Profileview", profileviewSchema);
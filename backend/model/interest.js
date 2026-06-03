const mongoose = require("mongoose");

const intrestedSchema = new mongoose.Schema({
    fromUserId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },

    toUserId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },

    status: {
        type: String,
        enum: ['Pending', 'Accepted', 'Rejected'],
        default: "Pending"
    }
}, { timestamps: true });

module.exports = mongoose.model("Interest", intrestedSchema);
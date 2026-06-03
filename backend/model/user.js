const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    username: {
        type: String,
        required: true
    },

    mail: {
        type: String,
        required: true,
        unique: true,
        lowercases: true,
        trim: true
    },

    // gender: {
    //     type: String,
    //     required: true
    // },

    // dob: {
    //     type: Date,
    //     required: true,
    //     max: Date.now(),
    //     min: ['1990-01-01']
    // },

    // religion: {
    //     type: String,
    //     required: true
    // },

    // caste: {
    //     type: String,
    //     required: true
    // },

    // mother_tongue: {
    //     type: String,
    //     required: true
    // },

    mobile: {
        type: Number,
        required: true
    },

    password: {
        type: String,
        required: true
    },

    subscriptionPlan: {
        type: String,
        enum: ['free', 'silver', 'gold'],
        default: "free",
    },

    resetToken: {
        type: String,
        default: null
    },

    resetTokenExpiry: {
        type: Date,
        default: null
    }

}, { timestamps: true });


module.exports = mongoose.model("User", userSchema);
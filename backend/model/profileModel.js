const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },

    profileId: {
        type: String,
        required: true,
        unique: true
    },

    profile_holder: {
        type: String,
        required: true
    },

    gender: {
        type: String,
        required: true
    },

    dob: {
        type: Date,
        max: Date.now(),
        min: ['1990-01-01'],
        required: true
    },

    religion: {
        type: String,
        required: true
    },

    caste: {
        type: String,
        required: true
    },

    mother_tongue: {
        type: String,
        required: true
    },

    education: {
        type: String,
        required: true
    },

    profession: {
        type: String,
        required: true
    },

    city: {
        type: String,
        required: true
    },

    state: {
        type: String,
        required: true
    },

    bio: {
        type: String,
        maxlength: 500
    },

    profileImage: {
        type: String
    },

    gallery: [{
        type: String
    }],

    partner_preferences: {
        agemin: {
            type: Number
        },
        agemax: {
            type: Number
        },
        religion: {
            type: String
        },
        caste: {
            type: String
        }
    },

    isProfileCompleted: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

profileSchema.pre("save", function(next) {
    if (!this.profileId) {
        this.profileId = `KM${String(this.userId).slice(-5).toUpperCase()}`;
    }
    next();
});

module.exports = mongoose.model("Profile", profileSchema);
const mongoose = require("mongoose");

const dropdownSchema = new mongoose.Schema({
    type: {
        type: String,
        trim: true,
    },
    value: [
        {
            type: String,
            trim: true,
        }
    ]
})

module.exports = mongoose.model("Dropdown", dropdownSchema);
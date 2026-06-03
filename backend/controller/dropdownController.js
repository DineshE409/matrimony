const dd = require("../model/dropdown");

const createddvalue = async (req, res) => {
    try {
        const value = await dd.create(req.body);
        res.status(201).json(value);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getddvalue = async (req, res) => {
    try {
        const value = await dd.find();
        res.status(200).json(value);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getddvalue,
    createddvalue
}
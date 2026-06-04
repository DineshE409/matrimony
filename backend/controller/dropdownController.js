const dd = require("../model/dropdown");
const { getFriendlyErrorMessage } = require("../utils/errorHandler");

const createddvalue = async (req, res) => {
    try {
        const value = await dd.create(req.body);
        res.status(201).json(value);
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
};

const getddvalue = async (req, res) => {
    try {
        const value = await dd.find();
        res.status(200).json(value);
    }
    catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
};

module.exports = {
    getddvalue,
    createddvalue
}
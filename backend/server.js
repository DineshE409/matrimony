const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const dbConnect = require("./config/db");
const route = require("./routes/mmroutes.js");

dotenv.config();

const port = process.env.PORT || 4000;
const app = express();
app.use(express.json());
app.use("/mm", route);

dbConnect();

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
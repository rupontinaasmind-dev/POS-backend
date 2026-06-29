const express = require("express");
const cors = require("cors");
require("dotenv").config();

const contactRoutes = require("../routes/contactRoutes");
const demoRoutes = require("../routes/demoRoutes");
const authRoutes = require("../routes/authRoutes");
const dbConnect = require("../utils/dbConnect");

const app = express();

app.use(cors());
app.use(express.json());

// Ensure database connection is established before handling any requests
app.use(async (req, res, next) => {
    try {
        await dbConnect();
        next();
    } catch (error) {
        res.status(500).json({ error: "Database connection failed" });
    }
});

app.get("/", (req, res) => {
    res.send("Backend Running");
});

app.use("/api/auth", authRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/demo", demoRoutes);

module.exports = app;

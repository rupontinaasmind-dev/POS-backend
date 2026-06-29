const express = require("express");
const cors = require("cors");
require("dotenv").config();

const contactRoutes = require("./routes/contactRoutes");
const demoRoutes = require("./routes/demoRoutes");
const authRoutes = require("./routes/authRoutes");
const dbConnect = require("./utils/dbConnect");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Backend Running");
});

app.use("/api/auth", authRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/demo", demoRoutes);

dbConnect().then(() => {
    app.listen(process.env.PORT || 5000, () => {
        console.log(`Server running on ${process.env.PORT || 5000}`);
    });
}).catch((err) => {
    console.error("Failed to connect to DB on startup", err);
});

const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config({ path: path.resolve(__dirname, "..", "..", ".env") });

const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const userRoutes = require("./routes/user");
const revocationRoutes = require("./routes/revocation");
const cookieParser = require('cookie-parser');
const errorHandler = require('./middleware/errorMiddleware');

const app = express();
app.use(cookieParser());
app.use(express.json());

const healthCheck = (req, res) => {
    res.send('Server is up and running healthy');
};

app.get('/health', healthCheck);
app.get('/api/health', healthCheck);

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", userRoutes);
app.use("/api/revocation", revocationRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 8080;

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is required. Set it in the repository-root .env.');
        }

        await connectDB();
        const server = app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
        server.on('error', (err) => {
            console.error(`Backend could not listen on port ${PORT}: ${err.message}`);
            process.exitCode = 1;
        });
    } catch (err) {
        console.error(`Backend startup failed: ${err.message}`);
        process.exitCode = 1;
    }
};

startServer();   
import 'dotenv/config';
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import helmet from "helmet";

import { connectDB } from "./config/db.js";
import summarizeRoute from "./routes/summarizeRoute.js";
import qaRoute from "./routes/qaRoute.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";

const app = express();

try {
  // Connect to MongoDB before starting server
  await connectDB();
} catch (error) {
  console.error("\n⚠️  Server starting without database connection!");
  console.error("   API endpoints requiring database will fail.");
  console.error("   Please fix the MongoDB connection and restart.\n");
}

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("combined"));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
  })
);

app.get("/", (req, res) => {
  res.send("Backend running");
});

app.use("/api", summarizeRoute);
app.use("/api", qaRoute);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
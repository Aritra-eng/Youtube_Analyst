import dns from "dns";
import mongoose from "mongoose";

let isConnected = false;
const MAX_RETRIES = 5;
let retryCount = 0;

const DEFAULT_DNS_SERVERS = ["8.8.8.8", "1.1.1.1"];

const getDnsServers = () => {
  const configuredServers = process.env.MONGO_DNS_SERVERS;

  if (!configuredServers) {
    return DEFAULT_DNS_SERVERS;
  }

  return configuredServers
    .split(",")
    .map((server) => server.trim())
    .filter(Boolean);
};

const configureMongoDns = (mongoUri) => {
  if (!mongoUri.startsWith("mongodb+srv://")) {
    return;
  }

  const dnsServers = getDnsServers();

  if (!dnsServers.length) {
    return;
  }

  dns.setServers(dnsServers);
  console.log(`Using DNS servers for MongoDB SRV lookup: ${dnsServers.join(", ")}`);
};

export const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI environment variable is not set");
    }

    configureMongoDns(process.env.MONGO_URI);
    console.log("Attempting to connect to MongoDB Atlas...");

    const connection = await mongoose.connect(process.env.MONGO_URI, {
      retryWrites: true,
      w: "majority",
      serverSelectionTimeoutMS: 20000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 20000,
      maxPoolSize: 10,
      family: 4,
    });

    isConnected = true;
    retryCount = 0;
    console.log("MongoDB connected successfully");
    return connection;
  } catch (error) {
    isConnected = false;
    console.error("\nMongoDB Connection Error:");
    console.error(`   Error: ${error.message}`);
    console.error(`   Code: ${error.code}`);

    if (error.code === "ECONNREFUSED" && error.syscall === "querySrv") {
      console.error("\n   DNS Resolution Failed - Possible causes:");
      console.error("   - Corporate/ISP firewall blocking MongoDB DNS");
      console.error("   - Network connectivity issue");
      console.error("   - MongoDB Atlas cluster not accessible from your location");
      console.error("\n   Troubleshooting steps:");
      console.error("   1. Try: nslookup _mongodb._tcp.cluster0.qjzdcvs.mongodb.net");
      console.error("   2. Ensure 0.0.0.0/0 is whitelisted in MongoDB Atlas Network Access");
      console.error("   3. Set MONGO_DNS_SERVERS to a comma-separated DNS list if needed");
      console.error("   4. Try connecting from a different network");
    } else if (error.message.includes("authentication failed")) {
      console.error("   Issue: Invalid username or password");
      console.error("   Check credentials in .env file");
    }

    if (retryCount < MAX_RETRIES) {
      retryCount++;
      const delay = Math.min(5000, 1000 * retryCount);
      console.log(`\n   Retrying in ${delay / 1000}s (${retryCount}/${MAX_RETRIES})...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return connectDB();
    }

    console.error("\nFailed to connect after retries. Server will run without database.");
    return null;
  }
};

export const isDatabaseReady = () => {
  return isConnected && mongoose.connection.readyState === 1;
};

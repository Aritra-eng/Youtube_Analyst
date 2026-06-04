import "dotenv/config";
import dns from "dns";
import { MongoClient } from "mongodb";

const DEFAULT_DNS_SERVERS = ["8.8.8.8", "1.1.1.1"];

const getDnsServers = () => {
  if (!process.env.MONGO_DNS_SERVERS) {
    return DEFAULT_DNS_SERVERS;
  }

  return process.env.MONGO_DNS_SERVERS
    .split(",")
    .map((server) => server.trim())
    .filter(Boolean);
};

const getSrvHostname = (uri) => {
  if (!uri?.startsWith("mongodb+srv://")) {
    return "";
  }

  const parsed = new URL(uri);
  return `_mongodb._tcp.${parsed.hostname}`;
};

async function testConnection() {
  const uri = process.env.MONGO_URI;
  const srvHostname = getSrvHostname(uri);
  const dnsServers = getDnsServers();
  const resolver = new dns.promises.Resolver();

  console.log("MongoDB Connection Diagnostics\n");
  console.log(`MONGO_URI: ${uri ? "Set" : "Not set"}`);

  if (srvHostname) {
    console.log(`DNS servers: ${dnsServers.join(", ")}`);
    dns.setServers(dnsServers);
    resolver.setServers(dnsServers);
  }

  console.log("\n1. Testing DNS resolution...");
  if (!srvHostname) {
    console.log("   Skipped: MONGO_URI is not a mongodb+srv URI");
  } else {
    try {
      const srvRecords = await resolver.resolveSrv(srvHostname);
      console.log(`   DNS resolved: ${srvRecords.length} SRV records found`);
    } catch (error) {
      console.log(`   DNS resolution failed: ${error.message}`);
      console.log("   Issue: DNS/network is blocking MongoDB SRV lookup");
    }
  }

  console.log("\n2. Testing MongoDB connection...");
  try {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      family: 4,
    });

    await client.connect();
    console.log("   Connected to MongoDB Atlas");

    const status = await client.db("admin").command({ ping: 1 });
    console.log(`   Ping successful: ${JSON.stringify(status)}`);

    await client.close();
  } catch (error) {
    console.log(`   Connection failed: ${error.message}`);
    if (error.message.includes("authentication failed")) {
      console.log("   Issue: Invalid username/password in MONGO_URI");
    } else if (error.message.includes("ECONNREFUSED")) {
      console.log("   Issue: Cannot connect to server (network/firewall)");
    }
  }

  console.log("\n3. Checking MONGO_URI format...");
  if (uri) {
    const hasProtocol = uri.startsWith("mongodb+srv://") || uri.startsWith("mongodb://");
    const hasUsername = uri.includes("@");

    console.log(`   Protocol present: ${hasProtocol ? "Yes" : "No"}`);
    console.log(`   Contains credentials: ${hasUsername ? "Yes" : "No"}`);

    if (!hasProtocol || !hasUsername) {
      console.log("\n   MONGO_URI format may be incorrect");
    }
  }
}

testConnection().catch(console.error);

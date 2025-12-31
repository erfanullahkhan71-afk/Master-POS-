const http = require("http");
const fs = require("fs");
const { MongoClient, ObjectId } = require("mongodb");

const uri = "mongodb+srv://erfanullahkhan71_db_user:JTEcXl3G9ez9NW6d@cluster0.jzjq4ju.mongodb.net/"; // MongoDB لوکال
const client = new MongoClient(uri);
let db;

async function startServer() {
  try {
    await client.connect();
    db = client.db("dashboardDB");
    console.log("✅ MongoDB Connected");

    const server = http.createServer(async (req, res) => {
      // تنظیم هدرها
      res.setHeader("Content-Type", "application/json");

      if (req.url.startsWith("/api/")) {
        const parts = req.url.split("/"); // ["", "api", "products", "id"]
        const collection = parts[2];
        const id = parts[3];

        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", async () => {
          try {
            if (req.method === "GET") {
              const data = await db.collection(collection).find().toArray();
              return res.end(JSON.stringify(data));
            }

            if (req.method === "POST") {
              const result = await db.collection(collection).insertOne(JSON.parse(body));
              return res.end(JSON.stringify(result));
            }

            if (req.method === "PUT") {
              const { _id, ...updateData } = JSON.parse(body);
              const result = await db.collection(collection).updateOne(
                { _id: new ObjectId(_id) },
                { $set: updateData }
              );
              return res.end(JSON.stringify(result));
            }

            if (req.method === "DELETE") {
              const result = await db.collection(collection).deleteOne({ _id: new ObjectId(id) });
              return res.end(JSON.stringify(result));
            }
          } catch (e) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: e.message }));
          }
        });
        return;
      }

      if (req.url === "/") {
        res.setHeader("Content-Type", "text/html");
        return res.end(fs.readFileSync("index.html", "utf8"));
      }

      res.statusCode = 404;
      res.end(JSON.stringify({ error: "Not Found" }));
    });

    server.listen(3000, () => console.log("🚀 Server running at http://localhost:3000"));

  } catch (err) {
    console.error("❌ MongoDB Connection Error:", err.message);
  }
}

startServer();
  
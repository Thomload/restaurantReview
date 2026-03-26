const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");
const cors = require("cors");
 
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));
 
const url = "mongodb://localhost:27017";
const client = new MongoClient(url);
let db;
 
async function connectDB() {
  await client.connect();
  db = client.db("restaurantDB");
  console.log("MongoDB verbunden");
}
connectDB();
 
 
// ✅ GET alle Restaurants
app.get("/restaurants", async (req, res) => {
  const data = await db.collection("restaurants").find().toArray();
  res.json(data);
});
 
 
// ✅ Restaurant hinzufügen
app.post("/restaurants", async (req, res) => {
  const restaurant = req.body;
  restaurant.reviews = [];
  await db.collection("restaurants").insertOne(restaurant);
  res.json({ message: "Restaurant erstellt" });
});
 
 
// ✅ Restaurant löschen
app.delete("/restaurants/:id", async (req, res) => {
  await db.collection("restaurants").deleteOne({
    _id: new ObjectId(req.params.id)
  });
  res.json({ message: "Gelöscht" });
});
 
 
// ✅ Review hinzufügen
app.post("/restaurants/:id/review", async (req, res) => {
  const { rating, comment } = req.body;
 
  await db.collection("restaurants").updateOne(
    { _id: new ObjectId(req.params.id) },
    {
      $push: {
        reviews: {
          rating,
          comment,
          date: new Date()
        }
      }
    }
  );
 
  res.json({ message: "Review hinzugefügt" });
});
 
 
app.listen(3000, () => {
  console.log("Server läuft auf http://localhost:3000");
});
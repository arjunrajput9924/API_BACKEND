require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Models
const Products = require("./models/Products");
const Users = require("./models/User");

// Encryption
const { encrypt, decrypt } = require("./utils/encryption");


// =======================
// 👤 REGISTER
// =======================
app.post("/register", async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const user = await Users.create({
      ...req.body,
      password: hashedPassword
    });

    res.json({ msg: "User Registered", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =======================
// 🔐 LOGIN
// =======================
app.post("/login", async (req, res) => {
  try {
    const user = await Users.findOne({ email: req.body.email });

    if (!user) return res.json({ msg: "User not found" });

    const isMatch = await bcrypt.compare(req.body.password, user.password);

    if (!isMatch) return res.json({ msg: "Wrong Password" });

    res.json({ msg: "Login Success", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =======================
// 📦 ADD PRODUCT
// =======================
app.post("/add-p-api", async (req, res) => {
  try {
    const product = await Products.create({
      product_name: encrypt(req.body.product_name),
      product_details: encrypt(req.body.product_details),
      product_price: req.body.product_price
    });

    res.json({ flag: 1, msg: "Product Added", product });
  } catch (err) {
    res.status(500).json({ flag: 0, error: err.message });
  }
});


// =======================
// 📦 GET PRODUCTS
// =======================
app.get("/display-p-api", async (req, res) => {
  try {
    const data = await Products.find();

    const finalData = data.map(item => ({
      ...item._doc,
      product_name: decrypt(item.product_name),
      product_details: decrypt(item.product_details)
    }));

    res.json(finalData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// =======================
app.get("/", (req, res) => {
  res.send("API Running with Encryption 🔐");
});


// =======================
// ✅ IMPORTANT FIX HERE
// =======================
mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log("MongoDB Connected ✅");

  app.listen(port, () => {
    console.log(`Server running on ${port} 🚀`);
  });

})
.catch(err => {
  console.log("MongoDB Error ❌", err);
});
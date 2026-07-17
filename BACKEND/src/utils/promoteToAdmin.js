const mongoose = require("mongoose");
require("dotenv").config({ path: "../../.env" });
const User = require("../models/user");

async function promote() {
  const url = process.env.URL || "mongodb+srv://CodeX:Sameer7081111@codex.8i7cac3.mongodb.net/Leetcode2";
  console.log("Connecting to:", url);
  try {
    await mongoose.connect(url);
    console.log("Connected to MongoDB.");
    
    // Update all users who have "admin" in email, or firstName "Sameer", or email admin@codex.com
    const result = await User.updateMany(
      { 
        $or: [
          { emailId: /admin/i }, 
          { firstName: /sameer/i },
          { emailId: "admin@codex.com" }
        ] 
      },
      { $set: { role: "admin" } }
    );
    
    console.log("Match count:", result.matchedCount);
    console.log("Modified count:", result.modifiedCount);
    
    // Verify by listing all admins
    const admins = await User.find({ role: "admin" }, "firstName emailId role");
    console.log("Current Admins in DB:", admins);
    
  } catch (err) {
    console.error("Error promoting users:", err);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
  }
}

promote();

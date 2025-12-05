import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI!;
if (!MONGO_URI) {
  throw new Error("MONGO_URI is not defined in .env");
}

export const connectMongo = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB Atlas connected ✅");
  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
};

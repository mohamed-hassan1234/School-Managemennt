import mongoose from "mongoose";

// ✅ Function to connect to MongoDB Atlas
export async function Connect() {
  try {
    await mongoose.connect(
      "mongodb+srv://hassan:Hh123456@cluster0.yckrqr5.mongodb.net/School?retryWrites=true&w=majority",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("Connected to MongoDB Atlas Successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
  }
}

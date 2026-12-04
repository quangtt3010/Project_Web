import mongoose from "mongoose";

// Bản tối thiểu để chạy thử. TV1 sẽ thay bằng bản đầy đủ (password hash, role...)
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);

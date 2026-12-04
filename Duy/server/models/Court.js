import mongoose from "mongoose";

const courtSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Tên sân là bắt buộc"], trim: true, unique: true },
    sportType: {
      type: String,
      required: [true, "Loại môn là bắt buộc"],
      enum: ["bóng đá", "cầu lông", "tennis", "bóng rổ", "pickleball"],
    },
    location: { type: String, required: [true, "Địa chỉ là bắt buộc"], trim: true },
    pricePerHour: { type: Number, required: [true, "Giá là bắt buộc"], min: [0, "Giá không được âm"] },
    status: { type: String, enum: ["active", "maintenance"], default: "active" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Court", courtSchema);

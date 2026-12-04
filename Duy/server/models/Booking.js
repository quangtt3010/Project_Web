import mongoose from "mongoose";

// Bản tối thiểu để chạy thử. TV3 sẽ thay bằng bản đầy đủ (chặn đặt trùng giờ...)
const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    court: { type: mongoose.Schema.Types.ObjectId, ref: "Court", required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true }, // "08:00"
    endTime: { type: String, required: true },   // "09:00"
    totalPrice: { type: Number, required: true },
    status: { type: String, enum: ["pending", "confirmed", "completed", "cancelled"], default: "pending" },
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);

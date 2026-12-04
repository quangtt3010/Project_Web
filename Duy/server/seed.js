// Tạo dữ liệu mẫu: node seed.js   (XÓA sạch courts, users, bookings!)
import mongoose from "mongoose";
import dotenv from "dotenv";
import Court from "./models/Court.js";
import User from "./models/User.js";
import Booking from "./models/Booking.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
await Promise.all([Court.deleteMany(), User.deleteMany(), Booking.deleteMany()]);

const users = await User.insertMany([
  { name: "Demo User", email: "demo@example.com" },
  { name: "Nguyễn Văn A", email: "a@example.com" },
  { name: "Trần Thị B", email: "b@example.com", role: "admin" },
]);
const user = users[0];

const courts = await Court.insertMany([
  { name: "Sân bóng A1", sportType: "bóng đá", location: "Cầu Giấy, Hà Nội", pricePerHour: 300000 },
  { name: "Sân cầu lông B2", sportType: "cầu lông", location: "Đống Đa, Hà Nội", pricePerHour: 80000 },
  { name: "Sân tennis C3", sportType: "tennis", location: "Tây Hồ, Hà Nội", pricePerHour: 150000 },
  { name: "Sân bóng rổ D4", sportType: "bóng rổ", location: "Hà Đông, Hà Nội", pricePerHour: 120000, status: "maintenance" },
]);

const bookings = [];
const pad = (n) => String(n).padStart(2, "0");
const make = (i, daysAgo, status) => {
  const court = courts[i % 3];
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const h = 6 + (i % 14);
  return {
    user: i % 2 ? user._id : users[1]._id,
    court: court._id,
    date,
    startTime: `${pad(h)}:00`,
    endTime: `${pad(h + 1)}:00`,
    totalPrice: court.pricePerHour,
    status,
  };
};

// 40 lượt đặt rải trong ~60 ngày qua
for (let i = 0; i < 40; i++) {
  bookings.push(make(i, Math.floor(i * 1.5), i % 5 === 0 ? "cancelled" : "completed"));
}
// 3 lượt hôm nay đang chờ xử lý
for (let i = 0; i < 3; i++) bookings.push(make(i, 0, "pending"));
// 2 lượt sắp tới ở sân A1 (để test chặn xóa sân → 409)
for (let i = 0; i < 2; i++) {
  const b = make(0, -(i + 1), "confirmed");
  b.court = courts[0]._id;
  b.totalPrice = courts[0].pricePerHour;
  bookings.push(b);
}
await Booking.insertMany(bookings);

console.log("Seed xong.");
console.log("USER ID để test lịch sử:", user._id.toString());
await mongoose.disconnect();

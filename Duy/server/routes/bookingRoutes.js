import { Router } from "express";
import { getBookingHistory } from "../controllers/bookingController.js";

const router = Router();
// /history phải đặt TRƯỚC mọi route dạng /:id của TV3
router.get("/history", getBookingHistory);

export default router;

import { Router } from "express";
import * as c from "../controllers/courtController.js";

const router = Router();
router.route("/").get(c.getCourts).post(c.createCourt);
router.route("/:id").get(c.getCourtById).put(c.updateCourt).delete(c.deleteCourt);

export default router;

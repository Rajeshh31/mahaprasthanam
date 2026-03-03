import { Router } from "express";
import { BookingController } from "../controllers/bookingController";
import { authenticate, authorize } from "../middleware/middleware";

const router = Router();

// Public route
router.post("/", BookingController.create);

// Protected routes
router.get("/", authenticate, authorize(["admin", "staff"]), BookingController.getAll);
router.get("/:id", authenticate, authorize(["admin", "staff"]), BookingController.getById);
router.put("/:id", authenticate, authorize(["admin", "staff"]), BookingController.update);
router.patch("/:id", authenticate, authorize(["admin", "staff"]), BookingController.partialUpdate);
router.delete("/:id", authenticate, authorize(["admin", "staff"]), BookingController.delete);

export default router;
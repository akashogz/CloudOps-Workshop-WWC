import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
    markAttendance,
    getAttendanceByDate
} from "../controllers/attendanceController.js";

const router = express.Router();

// Save attendance
router.post("/", authMiddleware, markAttendance);

// Get attendance by date
router.get("/", authMiddleware, getAttendanceByDate);

export default router;
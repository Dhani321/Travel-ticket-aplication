const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const pool = require("../config/database");
const { authMiddleware, isAdmin } = require("../middleware/auth");

// Get user bookings
router.get("/my-bookings", authMiddleware, async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, s.departure_time, s.price, s.duration, r.origin, r.destination
       FROM bookings b
       JOIN schedules s ON b.schedule_id = s.id
       JOIN routes r ON s.route_id = r.id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );

    res.json({ success: true, data: bookings });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Get all bookings (Admin only)
router.get("/", authMiddleware, isAdmin, async (req, res) => {
  try {
    const { status, schedule_id } = req.query;
    let query = `
      SELECT b.*, s.departure_time, s.price, s.duration, r.origin, r.destination, u.name as user_name, u.email as user_email
      FROM bookings b
      JOIN schedules s ON b.schedule_id = s.id
      JOIN routes r ON s.route_id = r.id
      JOIN users u ON b.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += " AND b.status = ?";
      params.push(status);
    }

    if (schedule_id) {
      query += " AND b.schedule_id = ?";
      params.push(schedule_id);
    }

    query += " ORDER BY b.created_at DESC";

    const [bookings] = await pool.query(query, params);
    res.json({ success: true, data: bookings });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Get booking by ID
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, s.departure_time, s.price, s.duration, r.origin, r.destination
       FROM bookings b
       JOIN schedules s ON b.schedule_id = s.id
       JOIN routes r ON s.route_id = r.id
       WHERE b.id = ? AND (b.user_id = ? OR ? = 'admin')`,
      [req.params.id, req.user.id, req.user.role]
    );

    if (bookings.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    res.json({ success: true, data: bookings[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Create booking
router.post(
  "/",
  authMiddleware,
  [
    body("schedule_id").isNumeric().withMessage("Schedule ID is required"),
    body("passenger_name").notEmpty().withMessage("Passenger name is required"),
    body("passenger_phone")
      .notEmpty()
      .withMessage("Passenger phone is required"),
    body("seats").isNumeric().withMessage("Number of seats is required"),
  ],
  async (req, res) => {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { schedule_id, passenger_name, passenger_phone, seats } = req.body;

      // Check schedule and availability
      const [schedules] = await connection.query(
        `SELECT s.* 
       FROM schedules s 
       WHERE s.id = ? FOR UPDATE`,
        [schedule_id]
      );

      if (schedules.length === 0) {
        await connection.rollback();
        return res
          .status(404)
          .json({ success: false, message: "Schedule not found" });
      }

      const schedule = schedules[0];

      if (schedule.available_seats < seats) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `Only ${schedule.available_seats} seats available`,
        });
      }

      // Calculate total price
      const total_price = schedule.price * seats;

      // Generate booking code
      const booking_code = "TB" + Date.now() + Math.floor(Math.random() * 1000);

      // Create booking
      const [result] = await connection.query(
        `INSERT INTO bookings (user_id, schedule_id, booking_code, passenger_name, passenger_phone, seats, total_price, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          schedule_id,
          booking_code,
          passenger_name,
          passenger_phone,
          seats,
          total_price,
          "pending",
        ]
      );

      // Update available seats
      await connection.query(
        "UPDATE schedules SET available_seats = available_seats - ? WHERE id = ?",
        [seats, schedule_id]
      );

      await connection.commit();

      res.status(201).json({
        success: true,
        message: "Booking created successfully",
        data: {
          id: result.insertId,
          booking_code,
          passenger_name,
          seats,
          total_price,
          status: "pending",
        },
      });
    } catch (error) {
      await connection.rollback();
      console.error(error);
      res.status(500).json({ success: false, message: "Server error" });
    } finally {
      connection.release();
    }
  }
);

// Update booking status
router.put(
  "/:id",
  authMiddleware,
  [
    body("status")
      .isIn(["pending", "confirmed", "cancelled"])
      .withMessage("Invalid status"),
  ],
  async (req, res) => {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { status } = req.body;

      // Get booking
      const [bookings] = await connection.query(
        'SELECT * FROM bookings WHERE id = ? AND (user_id = ? OR ? = "admin") FOR UPDATE',
        [req.params.id, req.user.id, req.user.role]
      );

      if (bookings.length === 0) {
        await connection.rollback();
        return res
          .status(404)
          .json({ success: false, message: "Booking not found" });
      }

      const booking = bookings[0];

      // If cancelling, return seats
      if (status === "cancelled" && booking.status !== "cancelled") {
        await connection.query(
          "UPDATE schedules SET available_seats = available_seats + ? WHERE id = ?",
          [booking.seats, booking.schedule_id]
        );
      }

      // Update booking status
      await connection.query("UPDATE bookings SET status = ? WHERE id = ?", [
        status,
        req.params.id,
      ]);

      await connection.commit();

      res.json({
        success: true,
        message: "Booking status updated successfully",
      });
    } catch (error) {
      await connection.rollback();
      console.error(error);
      res.status(500).json({ success: false, message: "Server error" });
    } finally {
      connection.release();
    }
  }
);

// Delete booking (Admin only)
router.delete("/:id", authMiddleware, isAdmin, async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Get booking
    const [bookings] = await connection.query(
      "SELECT * FROM bookings WHERE id = ? FOR UPDATE",
      [req.params.id]
    );

    if (bookings.length === 0) {
      await connection.rollback();
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    const booking = bookings[0];

    // Return seats if not cancelled
    if (booking.status !== "cancelled") {
      await connection.query(
        "UPDATE schedules SET available_seats = available_seats + ? WHERE id = ?",
        [booking.seats, booking.schedule_id]
      );
    }

    // Delete booking
    await connection.query("DELETE FROM bookings WHERE id = ?", [
      req.params.id,
    ]);

    await connection.commit();

    res.json({ success: true, message: "Booking deleted successfully" });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  } finally {
    connection.release();
  }
});

module.exports = router;

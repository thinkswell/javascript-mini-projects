const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Create new booking
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { vehicle_id, start_date, end_date } = req.body;
        const user_id = req.user.id;

        // Validate input
        if (!vehicle_id || !start_date || !end_date) {
            return res.status(400).json({
                success: false,
                message: 'Vehicle ID, start date, and end date are required'
            });
        }

        // Check if vehicle exists and is available
        const [vehicles] = await db.query(
            'SELECT * FROM vehicles WHERE id = ? AND availability_status = ?',
            [vehicle_id, 'available']
        );

        if (vehicles.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Vehicle not available for booking'
            });
        }

        const vehicle = vehicles[0];

        // Check for conflicting bookings
        const [conflicts] = await db.query(
            `SELECT * FROM bookings 
       WHERE vehicle_id = ? 
       AND status IN ('pending', 'confirmed')
       AND (
         (start_date <= ? AND end_date >= ?) OR
         (start_date <= ? AND end_date >= ?) OR
         (start_date >= ? AND end_date <= ?)
       )`,
            [vehicle_id, start_date, start_date, end_date, end_date, start_date, end_date]
        );

        if (conflicts.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Vehicle already booked for selected dates'
            });
        }

        // Calculate total price
        const start = new Date(start_date);
        const end = new Date(end_date);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        const total_price = days * vehicle.price_per_day;

        // Create booking
        const [result] = await db.query(
            `INSERT INTO bookings (user_id, vehicle_id, start_date, end_date, total_price, status) 
       VALUES (?, ?, ?, ?, ?, ?)`,
            [user_id, vehicle_id, start_date, end_date, total_price, 'pending']
        );

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            data: {
                booking_id: result.insertId,
                total_price,
                days
            }
        });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error creating booking'
        });
    }
});

// Get user's bookings
router.get('/user/:userId', authMiddleware, async (req, res) => {
    try {
        // Users can only view their own bookings unless admin
        if (req.user.id !== parseInt(req.params.userId) && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const [bookings] = await db.query(
            `SELECT b.*, v.name as vehicle_name, v.type, v.brand, v.model, v.image_url
       FROM bookings b
       JOIN vehicles v ON b.vehicle_id = v.id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`,
            [req.params.userId]
        );

        res.json({
            success: true,
            data: bookings
        });
    } catch (error) {
        console.error('Fetch bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching bookings'
        });
    }
});

// Get booking by ID
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const [bookings] = await db.query(
            `SELECT b.*, v.name as vehicle_name, v.type, v.brand, v.model, v.image_url,
              u.full_name, u.email, u.phone
       FROM bookings b
       JOIN vehicles v ON b.vehicle_id = v.id
       JOIN users u ON b.user_id = u.id
       WHERE b.id = ?`,
            [req.params.id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        const booking = bookings[0];

        // Users can only view their own bookings unless admin
        if (req.user.id !== booking.user_id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        res.json({
            success: true,
            data: booking
        });
    } catch (error) {
        console.error('Fetch booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching booking'
        });
    }
});

// Cancel booking
router.put('/:id/cancel', authMiddleware, async (req, res) => {
    try {
        // Get booking details
        const [bookings] = await db.query(
            'SELECT * FROM bookings WHERE id = ?',
            [req.params.id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        const booking = bookings[0];

        // Users can only cancel their own bookings unless admin
        if (req.user.id !== booking.user_id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Check if booking can be cancelled
        if (booking.status === 'cancelled' || booking.status === 'completed') {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel ${booking.status} booking`
            });
        }

        // Update booking status
        await db.query(
            'UPDATE bookings SET status = ? WHERE id = ?',
            ['cancelled', req.params.id]
        );

        res.json({
            success: true,
            message: 'Booking cancelled successfully'
        });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error cancelling booking'
        });
    }
});

// Get all bookings (admin only)
router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const [bookings] = await db.query(
            `SELECT b.*, v.name as vehicle_name, v.type, v.brand, v.model,
              u.full_name, u.email
       FROM bookings b
       JOIN vehicles v ON b.vehicle_id = v.id
       JOIN users u ON b.user_id = u.id
       ORDER BY b.created_at DESC`
        );

        res.json({
            success: true,
            data: bookings
        });
    } catch (error) {
        console.error('Fetch all bookings error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching bookings'
        });
    }
});

module.exports = router;

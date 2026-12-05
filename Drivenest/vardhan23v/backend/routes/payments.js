const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

// Process payment for booking
router.post('/process', authMiddleware, async (req, res) => {
    try {
        const { booking_id, payment_method } = req.body;

        // Validate input
        if (!booking_id || !payment_method) {
            return res.status(400).json({
                success: false,
                message: 'Booking ID and payment method are required'
            });
        }

        // Get booking details
        const [bookings] = await db.query(
            'SELECT * FROM bookings WHERE id = ?',
            [booking_id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        const booking = bookings[0];

        // Verify user owns this booking
        if (req.user.id !== booking.user_id) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Check if booking is in pending status
        if (booking.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Booking is not in pending status'
            });
        }

        // Generate transaction ID (in real app, this would come from payment gateway)
        const transaction_id = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        // Create payment record
        const [paymentResult] = await db.query(
            `INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_id) 
       VALUES (?, ?, ?, ?, ?)`,
            [booking_id, booking.total_price, payment_method, 'completed', transaction_id]
        );

        // Update booking status to confirmed
        await db.query(
            'UPDATE bookings SET status = ? WHERE id = ?',
            ['confirmed', booking_id]
        );

        // Update vehicle availability (optional - depends on business logic)
        // await db.query(
        //   'UPDATE vehicles SET availability_status = ? WHERE id = ?',
        //   ['booked', booking.vehicle_id]
        // );

        res.json({
            success: true,
            message: 'Payment processed successfully',
            data: {
                payment_id: paymentResult.insertId,
                transaction_id,
                amount: booking.total_price
            }
        });
    } catch (error) {
        console.error('Process payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error processing payment'
        });
    }
});

// Get payment details for a booking
router.get('/booking/:bookingId', authMiddleware, async (req, res) => {
    try {
        // Get booking to verify ownership
        const [bookings] = await db.query(
            'SELECT user_id FROM bookings WHERE id = ?',
            [req.params.bookingId]
        );

        if (bookings.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Verify user owns this booking or is admin
        if (req.user.id !== bookings[0].user_id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        // Get payment details
        const [payments] = await db.query(
            'SELECT * FROM payments WHERE booking_id = ?',
            [req.params.bookingId]
        );

        res.json({
            success: true,
            data: payments.length > 0 ? payments[0] : null
        });
    } catch (error) {
        console.error('Fetch payment error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching payment details'
        });
    }
});

module.exports = router;

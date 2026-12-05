const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Get dashboard overview statistics
router.get('/overview', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    // Get total counts
    const [userCount] = await db.query('SELECT COUNT(*) as count FROM users WHERE role = "customer"');
    const [vehicleCount] = await db.query('SELECT COUNT(*) as count FROM vehicles');
    const [bookingCount] = await db.query('SELECT COUNT(*) as count FROM bookings');
    const [activeBookings] = await db.query('SELECT COUNT(*) as count FROM bookings WHERE status IN ("pending", "confirmed")');
    
    // Get total revenue
    const [revenue] = await db.query('SELECT SUM(amount) as total FROM payments WHERE payment_status = "completed"');
    
    // Get revenue by vehicle type
    const [revenueByType] = await db.query(`
      SELECT v.type, SUM(p.amount) as revenue, COUNT(b.id) as bookings
      FROM bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      JOIN payments p ON b.id = p.booking_id
      WHERE p.payment_status = 'completed'
      GROUP BY v.type
    `);

    // Get recent bookings
    const [recentBookings] = await db.query(`
      SELECT b.*, v.name as vehicle_name, v.type, u.full_name, u.email
      FROM bookings b
      JOIN vehicles v ON b.vehicle_id = v.id
      JOIN users u ON b.user_id = u.id
      ORDER BY b.created_at DESC
      LIMIT 10
    `);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers: userCount[0].count,
          totalVehicles: vehicleCount[0].count,
          totalBookings: bookingCount[0].count,
          activeBookings: activeBookings[0].count,
          totalRevenue: revenue[0].total || 0
        },
        revenueByType: revenueByType,
        recentBookings: recentBookings
      }
    });
  } catch (error) {
    console.error('Analytics overview error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching analytics' 
    });
  }
});

// Get vehicles by category with stats
router.get('/vehicles-by-category', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [vehiclesByCategory] = await db.query(`
      SELECT 
        v.type,
        COUNT(v.id) as vehicle_count,
        COUNT(CASE WHEN v.availability_status = 'available' THEN 1 END) as available_count,
        COUNT(CASE WHEN v.availability_status = 'booked' THEN 1 END) as booked_count,
        AVG(v.price_per_day) as avg_price,
        MIN(v.price_per_day) as min_price,
        MAX(v.price_per_day) as max_price
      FROM vehicles v
      GROUP BY v.type
    `);

    res.json({
      success: true,
      data: vehiclesByCategory
    });
  } catch (error) {
    console.error('Vehicles by category error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching vehicle categories' 
    });
  }
});

// Get popular vehicles
router.get('/popular-vehicles', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [popularVehicles] = await db.query(`
      SELECT 
        v.id,
        v.name,
        v.type,
        v.brand,
        v.model,
        v.image_url,
        v.price_per_day,
        COUNT(b.id) as booking_count,
        SUM(CASE WHEN p.payment_status = 'completed' THEN p.amount ELSE 0 END) as total_revenue
      FROM vehicles v
      LEFT JOIN bookings b ON v.id = b.vehicle_id
      LEFT JOIN payments p ON b.id = p.booking_id
      GROUP BY v.id
      ORDER BY booking_count DESC, total_revenue DESC
      LIMIT 10
    `);

    res.json({
      success: true,
      data: popularVehicles
    });
  } catch (error) {
    console.error('Popular vehicles error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching popular vehicles' 
    });
  }
});

// Get all users
router.get('/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT 
        u.id,
        u.email,
        u.full_name,
        u.phone,
        u.role,
        u.created_at,
        COUNT(b.id) as booking_count,
        SUM(CASE WHEN p.payment_status = 'completed' THEN p.amount ELSE 0 END) as total_spent
      FROM users u
      LEFT JOIN bookings b ON u.id = b.user_id
      LEFT JOIN payments p ON b.id = p.booking_id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error fetching users' 
    });
  }
});

module.exports = router;

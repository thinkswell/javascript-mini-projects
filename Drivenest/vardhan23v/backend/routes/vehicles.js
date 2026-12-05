const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// Get all vehicles with optional filters
router.get('/', async (req, res) => {
    try {
        const { type, location, minPrice, maxPrice, availability } = req.query;

        let query = 'SELECT * FROM vehicles WHERE 1=1';
        const params = [];

        if (type) {
            query += ' AND type = ?';
            params.push(type);
        }

        if (location) {
            query += ' AND location LIKE ?';
            params.push(`%${location}%`);
        }

        if (minPrice) {
            query += ' AND price_per_day >= ?';
            params.push(parseFloat(minPrice));
        }

        if (maxPrice) {
            query += ' AND price_per_day <= ?';
            params.push(parseFloat(maxPrice));
        }

        if (availability) {
            query += ' AND availability_status = ?';
            params.push(availability);
        } else {
            // By default, only show available vehicles
            query += ' AND availability_status = ?';
            params.push('available');
        }

        query += ' ORDER BY created_at DESC';

        const [vehicles] = await db.query(query, params);

        res.json({
            success: true,
            data: vehicles
        });
    } catch (error) {
        console.error('Fetch vehicles error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching vehicles'
        });
    }
});

// Get vehicle by ID
router.get('/:id', async (req, res) => {
    try {
        const [vehicles] = await db.query(
            'SELECT * FROM vehicles WHERE id = ?',
            [req.params.id]
        );

        if (vehicles.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Vehicle not found'
            });
        }

        res.json({
            success: true,
            data: vehicles[0]
        });
    } catch (error) {
        console.error('Fetch vehicle error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error fetching vehicle'
        });
    }
});

// Add new vehicle (admin only)
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const {
            name, type, brand, model, year, price_per_day,
            image_url, features, location, seats, fuel_type, transmission
        } = req.body;

        // Validate required fields
        if (!name || !type || !brand || !model || !year || !price_per_day || !location) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        const [result] = await db.query(
            `INSERT INTO vehicles 
       (name, type, brand, model, year, price_per_day, image_url, features, 
        location, seats, fuel_type, transmission, availability_status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [name, type, brand, model, year, price_per_day, image_url || null,
                features || null, location, seats || null, fuel_type || null,
                transmission || null, 'available']
        );

        res.status(201).json({
            success: true,
            message: 'Vehicle added successfully',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Add vehicle error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error adding vehicle'
        });
    }
});

// Update vehicle (admin only)
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const {
            name, type, brand, model, year, price_per_day,
            image_url, features, availability_status, location,
            seats, fuel_type, transmission
        } = req.body;

        const [result] = await db.query(
            `UPDATE vehicles SET 
       name = ?, type = ?, brand = ?, model = ?, year = ?, 
       price_per_day = ?, image_url = ?, features = ?, 
       availability_status = ?, location = ?, seats = ?, 
       fuel_type = ?, transmission = ?
       WHERE id = ?`,
            [name, type, brand, model, year, price_per_day, image_url,
                features, availability_status, location, seats, fuel_type,
                transmission, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Vehicle not found'
            });
        }

        res.json({
            success: true,
            message: 'Vehicle updated successfully'
        });
    } catch (error) {
        console.error('Update vehicle error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error updating vehicle'
        });
    }
});

// Delete vehicle (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM vehicles WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Vehicle not found'
            });
        }

        res.json({
            success: true,
            message: 'Vehicle deleted successfully'
        });
    } catch (error) {
        console.error('Delete vehicle error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error deleting vehicle'
        });
    }
});

module.exports = router;

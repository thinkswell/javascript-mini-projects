#!/bin/bash

# Drive Nest - Database Setup Script for macOS
# This script sets up the MySQL database for Drive Nest

echo "🚗 Drive Nest - Database Setup"
echo "================================"
echo ""

# Check if MySQL is running
if ! pgrep -x mysqld > /dev/null; then
    echo "❌ MySQL server is not running!"
    echo "Please start MySQL using System Preferences or run:"
    echo "sudo /usr/local/mysql/support-files/mysql.server start"
    exit 1
fi

echo "✅ MySQL server is running"
echo ""

# MySQL binary path
MYSQL_BIN="/usr/local/mysql/bin/mysql"

echo "Setting up database..."
echo "You may be prompted for your MySQL root password."
echo ""

# Create database and tables
echo "Creating database and tables..."
$MYSQL_BIN -u root -p < database/schema.sql

if [ $? -eq 0 ]; then
    echo "✅ Database schema created successfully"
else
    echo "❌ Failed to create database schema"
    exit 1
fi

# Insert sample data
echo ""
echo "Inserting sample data..."
$MYSQL_BIN -u root -p drive_nest < database/seed.sql

if [ $? -eq 0 ]; then
    echo "✅ Sample data inserted successfully"
else
    echo "❌ Failed to insert sample data"
    exit 1
fi

echo ""
echo "================================"
echo "✅ Database setup complete!"
echo ""
echo "Sample accounts created:"
echo "  Admin: admin@drivenest.com / admin123"
echo "  User: john.doe@email.com / user123"
echo ""
echo "Next steps:"
echo "1. Update backend/.env with your MySQL password if needed"
echo "2. Run: cd backend && npm start"
echo "3. Open frontend/index.html in your browser"
echo ""

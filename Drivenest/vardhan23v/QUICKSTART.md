# Drive Nest - Quick Start Guide for macOS

## Current Status ✅

- ✅ **MySQL Server**: Running
- ✅ **Backend Dependencies**: Installed (126 packages)
- ⏳ **Database**: Needs setup
- ⏳ **Backend Server**: Not started yet

## Next Steps (3 Simple Commands)

### 1️⃣ Set Up Database

Run the setup script (you'll be asked for MySQL password twice):

```bash
cd "/Users/vardhan/Documents/Drive Nest"
./setup-database.sh
```

**If you don't have a MySQL password**, press Enter when prompted.

### 2️⃣ Start Backend Server

```bash
cd backend
npm start
```

You should see:
```
✅ Database connected successfully
🚀 Drive Nest server running on http://localhost:3000
```

**Keep this terminal open!**

### 3️⃣ Open Frontend

**Option A - Double-click to open:**
- Go to `frontend` folder
- Double-click `index.html`

**Option B - Use local server (recommended):**

Open a NEW terminal and run:
```bash
cd "/Users/vardhan/Documents/Drive Nest/frontend"
python3 -m http.server 8000
```

Then visit: **http://localhost:8000**

## 🎯 Test the App

1. **Browse vehicles** - Click "Browse Vehicles"
2. **Register account** - Click "Login" → "Register here"
3. **Book a vehicle** - Select dates and complete payment
4. **View dashboard** - See your bookings
5. **Try admin panel** - Login as `admin@drivenest.com` / `admin123`

## 🔧 Troubleshooting

**If database setup fails:**
```bash
# Check MySQL password
/usr/local/mysql/bin/mysql -u root -p -e "SELECT 1;"

# If no password, update backend/.env:
# Change: DB_PASSWORD=
# To: DB_PASSWORD=your_password_here
```

**If backend won't start:**
- Make sure database is set up first
- Check that port 3000 is not in use
- Verify MySQL is running: `ps aux | grep mysqld`

## 📱 Features to Try

- Modern animated UI with glassmorphism
- Vehicle filtering by type, location, price
- Real-time price calculation
- Booking management
- Admin panel for vehicle management
- 16 sample vehicles across 5 categories

---

**Need help?** Check the full [README.md](README.md) for detailed documentation.

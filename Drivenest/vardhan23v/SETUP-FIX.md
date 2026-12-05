# 🔧 Quick Fix - Database Password Setup

## What Happened?

✅ Database schema created successfully  
✅ Sample data already exists (that's why you got "duplicate entry" - it's fine!)  
❌ Backend can't connect because it needs your MySQL password

## Fix (30 seconds)

**Step 1:** Stop the backend server
- Press `Ctrl+C` in the terminal running `npm start`

**Step 2:** Edit the `.env` file

```bash
nano backend/.env
```

**Step 3:** Update line 4 with your MySQL password

Change this:
```
DB_PASSWORD=YOUR_MYSQL_PASSWORD_HERE
```

To this (replace with your actual MySQL password):
```
DB_PASSWORD=your_actual_password
```

**If you don't have a MySQL password**, leave it empty:
```
DB_PASSWORD=
```

**Step 4:** Save and exit
- Press `Ctrl+X`
- Press `Y` to confirm
- Press `Enter` to save

**Step 5:** Start the backend again

```bash
cd "/Users/vardhan/Documents/Drive Nest/backend"
npm start
```

You should now see:
```
✅ Database connected successfully
🚀 Drive Nest server running on http://localhost:3000
```

## Open the Frontend

Once the backend is running, open the frontend:

**Option 1 - Simple (double-click):**
- Open Finder → Navigate to `Drive Nest/frontend`
- Double-click `index.html`

**Option 2 - Local server (recommended):**
Open a NEW terminal:
```bash
cd "/Users/vardhan/Documents/Drive Nest/frontend"
python3 -m http.server 8000
```
Then visit: http://localhost:8000

## Test Login

Try logging in with:
- Email: `admin@drivenest.com`
- Password: `admin123`

---

**Still having issues?** The database is already set up, you just need the correct password in the `.env` file!

<div align="center">

# 🚗 Drive Nest

**A modern, full-stack vehicle rental platform.**  
Users can browse vehicles, make bookings, and process payments, while admins manage the fleet and monitor reservations through a dedicated panel. Features an animated glassmorphism frontend and a robust backend.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)

</div>

<hr />

## 🌟 Overview

**Drive Nest** is a comprehensive vehicle rental solution built with a Node.js/Express backend and a Vanilla JavaScript frontend. It utilizes a MySQL relational database for robust data management, handling everything from user authentication to vehicle inventory and booking workflows.

## ✨ Key Features

- **Secure Authentication**: Robust JWT-based registration and login system featuring bcrypt password hashing.
- **Vehicle Discovery**: Advanced browsing functionality allowing users to filter vehicles by type, location, and price range.
- **Booking Engine**: Complete end-to-end booking flow including date selection, real-time availability checks, and dynamic price calculation.
- **Payment Processing**: A simulated payment gateway supporting multiple transaction methods.
- **User Dashboard**: A personalized portal for customers to view and manage active bookings, history, and profile details.
- **Admin Panel**: A comprehensive administrative interface for full vehicle lifecycle management and reservation oversight.
- **Modern UI/UX**: Striking visual design featuring glassmorphism effects, vibrant gradients, micro-interactions, and fluid CSS animations.
- **Responsive Architecture**: Fully optimized layouts ensuring a seamless experience across desktop and mobile devices.

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend API**: Node.js, Express.js
- **Database**: MySQL
- **Security**: JWT (JSON Web Tokens) for session management, bcrypt for hashing
- **Design Paradigm**: Glassmorphism, CSS micro-animations

## 🗂️ Project Structure

```text
Drivenest/
├── backend/
│   ├── config/
│   │   └── database.js          # MySQL connection pooling
│   ├── middleware/
│   │   └── auth.js              # JWT authorization guards
│   ├── routes/
│   │   ├── auth.js              # Identity endpoints
│   │   ├── vehicles.js          # Inventory CRUD
│   │   ├── bookings.js          # Reservation logic
│   │   └── payments.js          # Transaction processing
│   ├── server.js                # Express application entry point
│   └── .env                     # Environment configuration
├── frontend/
│   ├── css/style.css            # Global design system & animations
│   ├── js/                      # API clients and UI utilities
│   ├── index.html               # Public landing page
│   ├── login.html               # Identity portal
│   ├── vehicles.html            # Fleet catalog
│   ├── vehicle-details.html     # Specific vehicle & booking form
│   ├── payment.html             # Checkout flow
│   ├── dashboard.html           # Customer portal
│   └── admin.html               # Administrative backend
└── database/
    ├── schema.sql               # Relational schema definition
    └── seed.sql                 # Initial mock data
```

## 🚦 Getting Started

### Prerequisites

- **Node.js** (v14+)
- **MySQL** Database Server
- A modern web browser

### Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/vardhan23v/Drivenest.git
   cd Drivenest
   ```

2. **Initialize the Database:**
   ```bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p drive_nest < database/seed.sql
   ```

3. **Configure the Backend:**
   ```bash
   cd backend
   npm install
   ```
   Create/update the `.env` file in the `backend` directory:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=drive_nest
   JWT_SECRET=your_super_secret_jwt_key
   ```
   Start the API server:
   ```bash
   npm start
   ```

4. **Launch the Frontend:**
   ```bash
   cd ../frontend
   python3 -m http.server 8000
   ```
   Navigate to `http://localhost:8000` to access the platform.

## 🔑 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@drivenest.com` | `admin123` |
| **Customer** | `john.doe@email.com` | `user123` |
| **Customer** | `jane.smith@email.com` | `user123` |

## 🔌 API Endpoints Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register new user |
| `POST` | `/api/auth/login` | Authenticate user & receive JWT |
| `GET`  | `/api/auth/profile` | Retrieve authenticated profile |
| `GET`  | `/api/vehicles` | List fleet (supports query filters) |
| `GET`  | `/api/vehicles/:id` | Retrieve specific vehicle details |
| `POST` | `/api/vehicles` | Add new vehicle (Admin only) |
| `DELETE`| `/api/vehicles/:id` | Remove vehicle (Admin only) |
| `POST` | `/api/bookings` | Create a new reservation |
| `GET`  | `/api/bookings/user/:userId`| Fetch user reservation history |
| `PUT`  | `/api/bookings/:id/cancel` | Cancel an active reservation |
| `POST` | `/api/payments/process` | Mock payment processing |

---

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/vardhan23v">Sree Vardhan V</a></sub>
</div>

<div align="center">

# 🌱 Greenzy 

**A farm-to-table green product marketplace.**  
Connects farmers directly with customers, allowing farmers to list fresh organic products and customers to purchase them directly through a responsive web interface.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)

</div>

<hr />

## 🌟 Overview

**Greenzy** is a fully functional e-commerce prototype built entirely with pure HTML, CSS, and vanilla JavaScript. It demonstrates complete user flows including authentication, role-based access control, cart management, and inventory management—without relying on heavy frontend frameworks.

## ✨ Key Features

- **Dual User Roles**: Separate registration and login flows tailored for Customers and Farmers.
- **Farmer Dashboard**: A dedicated portal where farmers can add, manage, and remove their product listings, complete with pricing and descriptions.
- **Product Storefront**: Customers can seamlessly browse available products, view details, and add items to their cart.
- **Shopping Cart**: Fully functional cart management with persistent purchase history tracking.
- **Client-Side Authentication**: Secure, role-based login/logout mechanics simulated via `localStorage`.
- **Session Auditing**: Logs login times, logout times, and session durations for auditing purposes.
- **Server Event Logging**: An included Node.js server logs all critical events (registrations, logins, purchases) to a CSV file for analytical tracking.
- **Premium Aesthetics**: Smooth CSS micro-animations and a modern, green-themed UI design.
- **Offline Capable**: The core frontend is fully functional after the initial load, utilizing local storage for data persistence.

## 🛠️ Technology Stack

- **Structure**: Semantic HTML5
- **Styling**: Modern CSS3 (Animations, responsive design)
- **Logic & Storage**: ES6 Vanilla JavaScript, Browser `localStorage`
- **Backend (Optional)**: Node.js (Static file serving and CSV event logging)

## 🗂️ Project Structure

```text
Greenzy-main/
├── index.html          # Authentication entry point (Login)
├── register.html       # User registration page
├── home.html           # Customer storefront
├── farmer.html         # Farmer administration dashboard
├── cart.html           # Shopping cart interface
├── add-product.html    # Product creation form
├── thanks.html         # Post-purchase confirmation
├── style.css           # Global stylesheets and animations
├── app.js              # Core application logic and state management
├── server.js           # Node.js backend (Static server & CSV logger)
└── README.md
```

## 🚦 Getting Started

### Prerequisites

- A modern web browser
- **Node.js** (optional, recommended for the full event-logging experience)

### Installation & Execution

1. **Clone the repository:**
   ```bash
   git clone https://github.com/vardhan23v/Greenzy-main.git
   cd Greenzy-main
   ```

2. **Run with the Node.js server (Recommended):**
   ```bash
   node server.js
   ```
   Navigate to `http://localhost:8000/index.html` in your browser.
   > *Note: The server will automatically log events to `logs/all_events.csv`.*

3. **Run purely client-side:**
   Simply double-click `index.html` to open it in your browser. No server setup is required!

---

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/vardhan23v">Sree Vardhan V</a></sub>
</div>

// Greenzy App - Pure JavaScript with localStorage + optional Node.js logging backend

// ===== DATA STORAGE FUNCTIONS =====

// Initialize data storage
function initStorage() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
    if (!localStorage.getItem('farmers')) {
        localStorage.setItem('farmers', JSON.stringify([]));
    }
    if (!localStorage.getItem('products')) {
        localStorage.setItem('products', JSON.stringify([]));
    }
    if (!localStorage.getItem('purchases')) {
        localStorage.setItem('purchases', JSON.stringify([]));
    }
    if (!localStorage.getItem('cartItems')) {
        localStorage.setItem('cartItems', JSON.stringify([]));
    }
    if (!localStorage.getItem('loginLogs')) {
        localStorage.setItem('loginLogs', JSON.stringify([]));
    }
}

const categoryDefaultImages = {
    'Vegetables': 'https://images.pexels.com/photos/8390/food-wood-tomatoes.jpg?auto=compress&cs=tinysrgb&w=600',
    'Fruits': 'https://images.pexels.com/photos/6157050/pexels-photo-6157050.jpeg?auto=compress&cs=tinysrgb&w=600',
    'Grains': 'https://images.pexels.com/photos/4110258/pexels-photo-4110258.jpeg?auto=compress&cs=tinysrgb&w=600',
    'Pulses': 'https://images.pexels.com/photos/4110259/pexels-photo-4110259.jpeg?auto=compress&cs=tinysrgb&w=600',
    'Dairy': 'https://images.pexels.com/photos/8275166/pexels-photo-8275166.jpeg?auto=compress&cs=tinysrgb&w=600',
    'Herbs': 'https://images.pexels.com/photos/143911/pexels-photo-143911.jpeg?auto=compress&cs=tinysrgb&w=600',
    'Spices': 'https://images.pexels.com/photos/4110251/pexels-photo-4110251.jpeg?auto=compress&cs=tinysrgb&w=600',
    'Other': 'https://images.pexels.com/photos/4397830/pexels-photo-4397830.jpeg?auto=compress&cs=tinysrgb&w=600'
};

function getDefaultImageForCategory(category) {
    return categoryDefaultImages[category] || categoryDefaultImages['Other'];
}

// Initialize on load
initStorage();

// Load products from server on startup
loadProductsFromServer();

// ===== HELPER: BACKEND LOGGING =====

const BACKEND_BASE = ''; // same origin

function safeFetch(url, options) {
    try {
        fetch(url, options).catch(() => {
            // ignore logging errors
        });
    } catch (e) {
        // ignore
    }
}

// ===== USER MANAGEMENT =====

function registerUser(username, password, email, userType, farmName = '') {
    const users = JSON.parse(localStorage.getItem('users'));
    const farmers = JSON.parse(localStorage.getItem('farmers'));
    const createdAt = new Date().toISOString();
    
    // Check if username exists
    if (userType === 'farmer') {
        if (farmers.some(f => f.username === username)) {
            return false;
        }
        farmers.push({
            username,
            password,
            email,
            farm_name: farmName,
            created_at: createdAt
        });
        localStorage.setItem('farmers', JSON.stringify(farmers));
        logRegistration({
            username,
            email,
            user_type: 'farmer',
            farm_name: farmName,
            registered_at: createdAt
        });
    } else {
        if (users.some(u => u.username === username)) {
            return false;
        }
        users.push({
            username,
            password,
            email,
            created_at: createdAt
        });
        localStorage.setItem('users', JSON.stringify(users));
        logRegistration({
            username,
            email,
            user_type: 'customer',
            registered_at: createdAt
        });
    }
    return true;
}

function loginUser(username, password, userType) {
    if (userType === 'farmer') {
        const farmers = JSON.parse(localStorage.getItem('farmers'));
        const farmer = farmers.find(f => f.username === username && f.password === password);
        if (farmer) {
            localStorage.setItem('currentUser', username);
            localStorage.setItem('userType', 'farmer');
            return true;
        }
    } else {
        const users = JSON.parse(localStorage.getItem('users'));
        const user = users.find(u => u.username === username && u.password === password);
        if (user) {
            localStorage.setItem('currentUser', username);
            localStorage.setItem('userType', 'user');
            return true;
        }
    }
    return false;
}

function logout() {
    const currentUser = localStorage.getItem('currentUser');
    const userType = localStorage.getItem('userType');
    
    if (currentUser) {
        logLogout(currentUser, userType);
        localStorage.removeItem('currentUser');
        localStorage.removeItem('userType');
    }
    window.location.href = 'index.html';
}

// ===== PRODUCT MANAGEMENT =====

function getProducts() {
    return JSON.parse(localStorage.getItem('products') || '[]');
}

// Load products from server
async function loadProductsFromServer() {
    try {
        const response = await fetch(`${BACKEND_BASE}/api/products`);
        if (response.ok) {
            const products = await response.json();
            if (Array.isArray(products)) {
                // Always update localStorage with server data (even if empty)
                localStorage.setItem('products', JSON.stringify(products));
                return true;
            }
        }
    } catch (e) {
        // Server not available or error - use localStorage
        console.log('Could not load products from server, using localStorage');
    }
    return false;
}

// Sync products to server
async function syncProductsToServer(products) {
    try {
        await fetch(`${BACKEND_BASE}/api/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(products)
        });
    } catch (e) {
        // Server not available - continue with localStorage only
        console.log('Could not sync products to server');
    }
}

function addProduct(name, description, price, farmer, category, stock, unit = 'kg', image = '') {
    const products = getProducts();
    const productId = Date.now().toString();
    const finalImage = image && image.trim() !== '' ? image : getDefaultImageForCategory(category);
    const finalUnit = unit || 'kg';
    
    products.push({
        id: productId,
        name,
        description,
        price: parseFloat(price),
        farmer,
        category,
        stock: parseInt(stock),
        unit: finalUnit,
        image: finalImage
    });
    
    localStorage.setItem('products', JSON.stringify(products));
    // Sync to server
    syncProductsToServer(products);
    return true;
}

function removeProduct(productId) {
    const products = getProducts();
    const filtered = products.filter(p => p.id !== productId);
    localStorage.setItem('products', JSON.stringify(filtered));
    // Sync to server
    syncProductsToServer(filtered);
    // Also notify server about deletion
    safeFetch(`${BACKEND_BASE}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', productId })
    });
    return true;
}

function updateProduct(productId, updates) {
    const products = getProducts();
    const idx = products.findIndex(p => p.id === productId);
    if (idx === -1) return false;
    products[idx] = { ...products[idx], ...updates };
    localStorage.setItem('products', JSON.stringify(products));
    // Sync to server
    syncProductsToServer(products);
    return true;
}

function updateProductStock(productId, quantity) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    
    if (product && product.stock >= quantity) {
        product.stock -= quantity;
        localStorage.setItem('products', JSON.stringify(products));
        // Sync to server
        syncProductsToServer(products);
        return true;
    }
    return false;
}

// ===== PURCHASE MANAGEMENT =====

function getPurchases() {
    return JSON.parse(localStorage.getItem('purchases'));
}

function purchaseProductItem(productId, quantity, username) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        return false;
    }
    
    if (product.stock < quantity) {
        return false;
    }
    
    // Update stock
    if (!updateProductStock(productId, quantity)) {
        return false;
    }
    
    // Record purchase
    const purchases = getPurchases();
    const purchaseId = Date.now().toString();
    const total = product.price * quantity;
    
    const purchaseRecord = {
        id: purchaseId,
        user: username,
        product_id: productId,
        product_name: product.name,
        price: product.price,
        quantity,
        total,
        farmer: product.farmer,
        unit: product.unit || 'kg',
        purchase_date: new Date().toISOString()
    };
    
    purchases.push(purchaseRecord);
    localStorage.setItem('purchases', JSON.stringify(purchases));

    // Log to backend if available
    safeFetch(`${BACKEND_BASE}/api/log-purchase`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(purchaseRecord)
    });

    return true;
}

// ===== CART MANAGEMENT (separate from purchases until checkout) =====

function getCartItems() {
    return JSON.parse(localStorage.getItem('cartItems') || '[]');
}

function saveCartItems(items) {
    localStorage.setItem('cartItems', JSON.stringify(items));
}

function addToCart(productId, quantity, username) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    if (!product || quantity <= 0) return false;

    const items = getCartItems();
    const existing = items.find(i => i.product_id === productId && i.user === username);
    if (existing) {
        existing.quantity += quantity;
        existing.total = existing.quantity * product.price;
    } else {
        items.push({
            id: Date.now().toString() + Math.random().toString(16).slice(2),
            user: username,
            product_id: productId,
            product_name: product.name,
            price: product.price,
            quantity,
            total: product.price * quantity,
            farmer: product.farmer,
            unit: product.unit || 'kg',
            added_at: new Date().toISOString()
        });
    }
    saveCartItems(items);
    return true;
}

function removeFromCart(cartItemId) {
    const items = getCartItems();
    const filtered = items.filter(i => i.id !== cartItemId);
    saveCartItems(filtered);
    return true;
}

function clearCartForUser(username) {
    const items = getCartItems();
    const remaining = items.filter(i => i.user !== username);
    saveCartItems(remaining);
}

function checkoutCart(username) {
    const items = getCartItems().filter(i => i.user === username);
    if (items.length === 0) return false;
    let allOk = true;
    const purchasedProductIds = [];
    items.forEach(item => {
        const ok = purchaseProductItem(item.product_id, item.quantity, username);
        if (!ok) {
            allOk = false;
        } else {
            if (!purchasedProductIds.includes(item.product_id)) {
                purchasedProductIds.push(item.product_id);
            }
        }
    });
    if (allOk) {
        clearCartForUser(username);
        // store products for which user can leave reviews on thanks page
        localStorage.setItem('pendingReviewProductIds', JSON.stringify(purchasedProductIds));
    }
    return allOk;
}

// ===== LOGIN/LOGOUT LOGGING =====

function logLogin(username, userType) {
    const logs = JSON.parse(localStorage.getItem('loginLogs'));
    const entry = {
        user: username,
        user_type: userType,
        login_time: new Date().toISOString(),
        logout_time: '',
        session_duration: ''
    };
    logs.push(entry);
    localStorage.setItem('loginLogs', JSON.stringify(logs));

    // Backend logging
    safeFetch(`${BACKEND_BASE}/api/log-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
    });
}

function logLogout(username, userType) {
    const logs = JSON.parse(localStorage.getItem('loginLogs'));
    
    // Find the last login entry without logout time
    for (let i = logs.length - 1; i >= 0; i--) {
        if (logs[i].user === username && logs[i].logout_time === '') {
            const logoutTime = new Date();
            const loginTime = new Date(logs[i].login_time);
            const duration = (logoutTime - loginTime) / 1000; // in seconds
            
            logs[i].logout_time = logoutTime.toISOString();
            logs[i].session_duration = formatDuration(duration);
            break;
        }
    }
    
    localStorage.setItem('loginLogs', JSON.stringify(logs));

    const lastLog = logs[logs.length - 1];
    safeFetch(`${BACKEND_BASE}/api/log-logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lastLog)
    });
}

function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
        return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
    } else {
        return `${secs}s`;
    }
}

function logRegistration(entry) {
    safeFetch(`${BACKEND_BASE}/api/log-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
    });
}

// ===== REVIEWS MANAGEMENT =====

function getReviews() {
    return JSON.parse(localStorage.getItem('reviews') || '[]');
}

function addReview(productId, username, rating, comment) {
    const reviews = getReviews();
    reviews.push({
        id: Date.now().toString(),
        product_id: productId,
        user: username,
        rating: rating,
        comment: comment,
        created_at: new Date().toISOString()
    });
    localStorage.setItem('reviews', JSON.stringify(reviews));
    return true;
}

function getProductReviews(productId) {
    return getReviews().filter(r => r.product_id === productId);
}

// ===== UTILITY FUNCTIONS =====

function showNotification(message, type) {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.textContent = '';
            notification.className = 'notification';
        }, 300);
    }, 3000);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString();
}


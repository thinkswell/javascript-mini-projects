// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// API Client
class APIClient {
    constructor() {
        this.token = localStorage.getItem('token');
    }

    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('token');
    }

    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    async request(endpoint, options = {}) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                ...options,
                headers: this.getHeaders()
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth endpoints
    async register(userData) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });

        if (data.success && data.data.token) {
            this.setToken(data.data.token);
            localStorage.setItem('user', JSON.stringify(data.data.user));
        }

        return data;
    }

    async login(credentials) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });

        if (data.success && data.data.token) {
            this.setToken(data.data.token);
            localStorage.setItem('user', JSON.stringify(data.data.user));
        }

        return data;
    }

    async getProfile() {
        return await this.request('/auth/profile');
    }

    async updateProfile(profileData) {
        return await this.request('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    }

    // Vehicle endpoints
    async getVehicles(filters = {}) {
        const queryParams = new URLSearchParams(filters).toString();
        const endpoint = queryParams ? `/vehicles?${queryParams}` : '/vehicles';
        return await this.request(endpoint);
    }

    async getVehicle(id) {
        return await this.request(`/vehicles/${id}`);
    }

    async addVehicle(vehicleData) {
        return await this.request('/vehicles', {
            method: 'POST',
            body: JSON.stringify(vehicleData)
        });
    }

    async updateVehicle(id, vehicleData) {
        return await this.request(`/vehicles/${id}`, {
            method: 'PUT',
            body: JSON.stringify(vehicleData)
        });
    }

    async deleteVehicle(id) {
        return await this.request(`/vehicles/${id}`, {
            method: 'DELETE'
        });
    }

    // Booking endpoints
    async createBooking(bookingData) {
        return await this.request('/bookings', {
            method: 'POST',
            body: JSON.stringify(bookingData)
        });
    }

    async getUserBookings(userId) {
        return await this.request(`/bookings/user/${userId}`);
    }

    async getBooking(id) {
        return await this.request(`/bookings/${id}`);
    }

    async cancelBooking(id) {
        return await this.request(`/bookings/${id}/cancel`, {
            method: 'PUT'
        });
    }

    async getAllBookings() {
        return await this.request('/bookings');
    }

    // Payment endpoints
    async processPayment(paymentData) {
        return await this.request('/payments/process', {
            method: 'POST',
            body: JSON.stringify(paymentData)
        });
    }

    async getPaymentByBooking(bookingId) {
        return await this.request(`/payments/booking/${bookingId}`);
    }
}

// Export API client instance
const api = new APIClient();

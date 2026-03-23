const express = require('express');
const mongoose = require('mongoose');
const Razorpay = require('razorpay'); // 1. Import Razorpay
const cors = require('cors');
const path = require('path');

// Import Models
const Booking = require('./models/Booking');
const Professional = require('./models/Professional');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- CONFIGURATION ---

// 2. MongoDB Connection (Paste your string here)
// Replace <password> with your actual database user password.
const mongoString = "mongodb+srv://PranavDB:Finalproject25-26@dialforhelp.c41ukdk.mongodb.net/dialforhelp?retryWrites=true&w=majority";

console.log("Attempting to connect to database...");
mongoose.connect(mongoString)
    .then(() => console.log('✅ MongoDB Connected Successfully!'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// 3. Razorpay Configuration
// Replace these with your actual Test Key ID and Secret from Razorpay Dashboard
const razorpay = new Razorpay({
    key_id: 'rzp_test_YourKeyIdHere',
    key_secret: 'YourKeySecretHere'
});


// --- PUBLIC ROUTES (Used by Frontend) ---

// Create Order (For Booking & Worker Signup Payments)
app.post('/api/create-order', async (req, res) => {
    const { amount } = req.body; // Amount in INR

    try {
        const order = await razorpay.orders.create({
            amount: amount * 100, // Convert to paise
            currency: 'INR',
            payment_capture: 1
        });
        res.json({ success: true, order_id: order.id, amount: order.amount });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error creating order' });
    }
});

// Verify Payment (Optional but recommended)
app.post('/api/verify-payment', (req, res) => {
    // In a real production app, you would verify the signature here using crypto
    // For this demo, we assume success if this endpoint is hit
    res.json({ success: true });
});

// Public Booking Submission
app.post('/api/bookings', async (req, res) => {
    try {
        const newBooking = new Booking(req.body);
        await newBooking.save();
        res.json({ success: true, message: 'Booking saved!' });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Public Worker Application Submission
app.post('/api/professionals', async (req, res) => {
    try {
        const newPro = new Professional(req.body);
        await newPro.save();
        res.json({ success: true, message: 'Application saved!' });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});


// --- ADMIN ROUTES (Used by Admin Panel) ---

// Dashboard Stats
app.get('/api/admin/stats', async (req, res) => {
    try {
        const totalBookings = await Booking.countDocuments();
        const activePros = await Professional.countDocuments({ approvalStatus: 'approved' });
        const pendingPros = await Professional.countDocuments({ approvalStatus: 'pending' });
        res.json({ totalBookings, activePros, pendingPros, todayJobs: 12 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get All Professionals
app.get('/api/admin/professionals', async (req, res) => {
    try {
        const pros = await Professional.find();
        res.json(pros);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Approve Professional
app.put('/api/admin/professionals/:id/approve', async (req, res) => {
    try {
        const pro = await Professional.findByIdAndUpdate(
            req.params.id,
            { approvalStatus: 'approved', subscription: 'active' },
            { new: true }
        );
        res.json({ success: true, pro });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Reject Professional
app.put('/api/admin/professionals/:id/reject', async (req, res) => {
    try {
        const pro = await Professional.findByIdAndUpdate(
            req.params.id,
            { approvalStatus: 'rejected' },
            { new: true }
        );
        res.json({ success: true, pro });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Manage Subscription (Activate/Expire)
app.put('/api/admin/professionals/:id/subscription', async (req, res) => {
    try {
        const { status } = req.body;
        const pro = await Professional.findByIdAndUpdate(
            req.params.id,
            { subscription: status },
            { new: true }
        );
        res.json({ success: true, pro });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Get All Bookings
app.get('/api/admin/bookings', async (req, res) => {
    try {
        const bookings = await Booking.find().populate('professional');
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Assign Worker to Booking
app.put('/api/admin/bookings/:id/assign', async (req, res) => {
    try {
        const { professionalId } = req.body;
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { professional: professionalId, status: 'scheduled' },
            { new: true }
        );
        res.json({ success: true, booking });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});


// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
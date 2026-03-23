const mongoose = require('mongoose');
const bookingSchema = new mongoose.Schema({
    name: String,
    service: String,
    date: Date,
    status: { type: String, default: 'pending' },
    professional: { type: mongoose.Schema.Types.ObjectId, ref: 'Professional' }
});
module.exports = mongoose.model('Booking', bookingSchema);
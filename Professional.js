const mongoose = require('mongoose');
const professionalSchema = new mongoose.Schema({
    name: String,
    email: String,
    service: String,
    approvalStatus: { type: String, default: 'pending' },
    subscription: { type: String, default: 'inactive' }
});
module.exports = mongoose.model('Professional', professionalSchema);
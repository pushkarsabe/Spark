const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
    name:
    {
        type: String
    },
    isGroup:
    {
        type: Boolean,
        default: false
    },
    participants: [
        {
            type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true
        }
    ], 
    groupNumber:
    {
        type: Number,
        default: 0
    },

    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Group', groupSchema);

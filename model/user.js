const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    phoneNumber: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    userName: {
        type: String,
        default: '',
        trim: true,
        unique: true
    },
    fullName: {
        type: String,
        default: '',
        trim: true,
    },
    profileImage: {
        type: String,
        default: '',
    },
    followers: {
        type: Number,
        default: 0,
    },
    following: {
        type: Number,
        default: 0,
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        default: 'Other',
    },
    bio: {
        type: String,
        default: '',
        maxlength: 160,
    },
    website: {
        type: String,
        default: '',
        trim: true,
    },
    posts: {
        type: Number,
        default: 0
    },
    isDeleted: {
        type: Boolean, default: false
    }
}, {
    timestamps: true,
});

module.exports = mongoose.model('User', userSchema);

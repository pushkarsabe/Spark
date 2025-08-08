const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    image: {
        type: String,
        required: true,
    },
    comment: {
        type: String,
        default: '',
    },
    location: {
        type: String,
        default: '',
    },
    date: {
        type: Date,
        default: Date.now,
    },
    likes: {
        type: Number,
        default: 0,
    },
    //to store the id of the users who likes the post
    likedBy: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: []
        }
    ],
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // This should match the name of your user model
        required: true,
    },

    commentsByUser: [
        {
            userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true,
            },
            comment: {
                type: String,
                required: true,
            },
            date: {
                type: Date,
                default: Date.now,
            }
        }
    ]
});

module.exports = mongoose.model('Post', postSchema);

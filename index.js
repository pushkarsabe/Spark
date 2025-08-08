const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./util/db');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());

const userRoute = require('./routes/user');
const postRoute = require('./routes/post');
const groupRoute = require('./routes/group');
const chatRoute = require('./routes/chat');

app.use('/user', userRoute);

app.use('/post', postRoute);

app.use('/group', groupRoute);

app.use('/chat', chatRoute);

const startServer = async () => {
    try {
        await connectDB();
        app.listen(process.env.PORT, () => {
            console.log(`Server is running on port ${process.env.PORT}`);
        });
    } catch (err) {
        console.error('Failed to connect to MongoDB', err);
    }
};

startServer();
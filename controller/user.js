const Signup = require('../model/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const mongoose = require('mongoose');
const cloudinary = require('../services/cloudinary');

exports.postAddSignup = async (req, res, next) => {
    try {
        console.log('postAddSignup called');
        const { name, email, password, phoneNumber } = req.body;
        console.log('name = ', name);
        console.log('email = ', email);
        console.log('phoneNumber = ', phoneNumber);
        console.log('password = ', password);

        //to see if the user already exists
        const dataOfoneUser = await Signup.findOne({ email });
        console.log('dataOfoneUser = ', dataOfoneUser);

        if (dataOfoneUser) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        const saltOrRounds = 10;
        bcrypt.hash(password, saltOrRounds, async (err, hash) => {
            if (err) {
                console.log('hashing error = ', err);
                return res.status(501).json({ message: 'Error hashing password' });
            }

            const newUser = new Signup({
                fullName: name,
                email,
                phoneNumber,
                password: hash,
                userName: email.split('@')[0] + Date.now()
            });

            await newUser.save();
            res.status(201).json({ newUserData: newUser, message: "New user successfully signed in" });
        })

    } catch (err) {
        console.log("post sign up error user ", err);
        res.status(500).json({
            error: err,
        })
    }
}

exports.postLogin = async (req, res) => {
    try {
        console.log('postLogin called');
        const { email, password } = req.body;
        console.log('email = ', email);
        console.log('password = ', password);

        const user = await Signup.findOne({ email });
        console.log('user = ', user);
        if (!user) { // Check if the user exists
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        if (user.isDeleted) {
            return res.status(402).json({ message: "Account is deleted" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Password does not match' });
        }
        const token = generateWebToken(user._id, user.name);
        console.log('token = ', token);

        res.status(201).json({ userDetails: user, message: 'Successfully Logged In', token });

    } catch (err) {
        console.log("error = ", err);
        res.status(500).json({ message: 'Failed to login' })
    }
}

function generateWebToken(id, name) {
    return jwt.sign({ userid: id, username: name }, 'secretkey');
}

exports.getUserData = async (req, res) => {
    try {
        let userid = req.user._id;
        console.log('getUserData called userid', userid);

        let singleUserData = await Signup.findOne({ _id: userid });

        if (!singleUserData) return res.status(404).json({ message: 'User not found' });
        console.log('singleUserData = ', singleUserData);

        res.status(200).json({ message: 'success', singleUserData: singleUserData });
    }
    catch (err) {
        console.error('Error fetching user data:', err);
        res.status(500).json({ message: 'Failed to get user data' })
    }
}

exports.getSingleUserData = async (req, res) => {
    try {
        let userId = req.params.userId;
        console.log('getSingleUserData called userId', userId);

         // Validate ObjectId
         if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: 'Invalid user ID' });
        }

        let singleUserData = await Signup.findOne({ _id: userId });

        if (!singleUserData) return res.status(404).json({ message: 'User not found' });
        console.log('singleUserData = ', singleUserData);

        res.status(200).json({ message: 'success', singleUserData });
    }
    catch (err) {
        console.error('Error fetching Single user data:', err);
        res.status(500).json({ message: 'Failed to get Single user data' })
    }
}

exports.getAllUserData = async (req, res) => {
    try {
        console.log('user getAllUserData called');

        let allUserData = await Signup.find({ isDeleted: false });
        console.log('allUserData = ', allUserData);

        if (!allUserData) {
            return res.status(400).json({ message: 'Failed to fetch all user data' });
        }
        res.status(200).json({ message: 'success', allUserData: allUserData });
    }
    catch (err) {
        console.error('Error fetching all user data:', err);
        res.status(500).json({ message: 'Failed to get all user data' })
    }
}

exports.updateUser = async (req, res) => {
    try {
        const userid = req.user._id;
        console.log('updateUser userid = ', userid);

        const { bio, fullName, gender, website, setUserName } = req.body;
        console.log('bio =', bio);
        console.log('fullName =', fullName);
        console.log('gender =', gender);
        console.log('website =', website);
        console.log('setUserName =', setUserName);

        if (!bio & !fullName & !gender & !website) {
            return res.status(400).json({
                message: "At least one field must be provided."
            });
        }

        let existingUsername = await Signup.findOne({ userName: setUserName });
        if (existingUsername) return res.status(404).json({ message: 'User with this usernsmr arelady exists' });
        console.log('existingUsername = ', existingUsername);

        const updatedData = {};
        if (fullName) updatedData.fullName = fullName.trim();
        if (bio) updatedData.bio = bio.trim();
        if (gender) updatedData.gender = gender;
        if (website) updatedData.website = website.trim();
        if (setUserName) updatedData.userName = setUserName.trim();

        console.log('updatedData =', updatedData);

        // Handle image upload (from multer middleware)
        if (req.file) {
            // Upload to Cloudinary
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: 'user_profiles',
                use_filename: true,
                unique_filename: false,
            });

            // Save the Cloudinary secure URL
            updatedData.profileImage = result.secure_url;

            // Remove temp file after upload
            fs.unlinkSync(req.file.path);
        }

        const updatedUser = await Signup.findByIdAndUpdate(userid, updatedData, {
            new: true,
        });
        console.log('updatedUser = ', updatedUser);

        res.status(200).json({
            message: 'User updated successfully',
            updatedUser,
        });

    }
    catch (err) {
        console.error('Error fetching user data:', err);
        res.status(500).json({ message: 'An error occurred while updating user data', error: err })
    }
}

exports.deleteUser = async (req, res) => {
    try {
        console.log('user deleteUser called');
        const userid = req.user._id;
        console.log('userid = ', userid);

        let deletedUser = await Signup.findByIdAndUpdate(
            { _id: userid },
            { isDeleted: true },
            { new: true }
        );
        console.log('deletedUser = ', deletedUser);

        // Check if user was found and updated
        if (!deletedUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ message: 'success', deletedUser });
    }
    catch (err) {
        console.error('Error delete User data:', err);
        res.status(500).json({ message: 'Failed to delete User data' })
    }
}

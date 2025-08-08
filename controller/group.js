const { mongo, default: mongoose } = require('mongoose');
const Group = require('../model/group');

// Create a new group (private chat or group chat)
exports.createGroup = async (req, res) => {
    try {
        let { participantIds, name, isGroup } = req.body;

        console.log('Creating group with data:', { participantIds, name, isGroup });
        let userId = req.user._id;
        console.log('Logged-in userId:', userId);

        if (!participantIds || participantIds.length < 2) {
            console.warn('Group creation failed: Less than 2 participants');
            return res.status(400).json({ message: 'At least two participants are required.' });
        }

        if (!Array.isArray(participantIds)) {
            participantIds = [participantIds];
        }
        let allParticipants = [
            ...participantIds.map(id => new mongoose.Types.ObjectId(id)),
            new mongoose.Types.ObjectId(userId)
        ];
        console.log('All participant IDs:', allParticipants);

        // Make a sorted array for comparison to check wheather the group exists or not
        const sortedParticipants = allParticipants.map(id => id.toString()).sort();
        console.log('sortedParticipants:', sortedParticipants);

        // Try to find an existing group with same participants
        const existingGroup = await Group.findOne({
            isGroup: true,
            participants: { $size: sortedParticipants.length, $all: sortedParticipants }
        });

        if (existingGroup) {
            console.log('Group already exists with ID:', existingGroup._id);
            return res.status(401).json({
                message: 'Group already exists',
                group: existingGroup
            });
        }

        let lastGroup = await Group.find()
            .sort({ createdAt: -1 })
            .limit(1);
        console.log('lastGroup:', lastGroup);

        let newGroupNumber = 1;

        if (lastGroup.length > 0) {
            newGroupNumber = lastGroup[0].groupNumber + 1;
        }

        name = `Group ${newGroupNumber}`;
        console.log('Group name will be:', name);

        const group = new Group({
            participants: allParticipants,
            name: name,
            isGroup: isGroup || false,
            groupNumber: newGroupNumber
        });

        await group.save();

        console.log('Group created successfully with ID:', group._id);

        res.status(201).json({
            message: 'Group created successfully',
            group
        });
    } catch (error) {
        console.error('Error in createGroup:', error.message);
        res.status(500).json({ message: 'Server Error: Unable to create group.' });
    }
};

// Get a specific group by ID
exports.getGroupById = async (req, res) => {
    try {
        const groupId = req.params.id;
        console.log('Fetching group with ID:', groupId);

        const group = await Group.findById({ _id: groupId })
            .populate('participants', 'username email');

        if (!group) {
            console.warn('Group not found for ID:', groupId);
            return res.status(404).json({ message: 'Group not found' });
        }

        console.log('Group fetched successfully:', groupId);

        res.status(200).json({ group });
    } catch (error) {
        console.error('Error in getGroupById:', error.message);
        res.status(500).json({ message: 'Server Error: Unable to fetch group.' });
    }
};

// Get all groups for the authenticated user
exports.getAllGroups = async (req, res) => {
    try {
        console.log('Fetching all groups for user ID:', req.user._id);

        const groups = await Group.find({ participants: req.user._id })
            .populate('participants', 'email');

        console.log(`Found ${groups.length} groups for user.`);

        res.status(200).json({ groups });
    } catch (error) {
        console.error('Error in getAllGroups:', error.message);
        res.status(500).json({ message: 'Server Error: Unable to fetch groups.' });
    }
};
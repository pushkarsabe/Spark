const Message = require('../model/message');
const Group = require('../model/group');


exports.sendMessage = async (req, res) => {
    try {
        const { groupId, content } = req.body;
        const senderId = req.user._id;

        console.log('--- Sending Message ---');
        console.log('Sender ID:', senderId);
        console.log('Group ID:', groupId);
        console.log('Content:', content);

        if (!groupId || !content) {
            console.warn('Missing groupId or content.');
            return res.status(400).json({ message: "Group ID and message content are required." });
        }

        const newMessage = new Message({
            groupId,
            sender: senderId,
            text: content
        });

        await newMessage.save();

        console.log('Message saved to DB:', newMessage);

        res.status(201).json({
            message: "Message sent successfully",
            newMessage
        });

    } catch (error) {
        console.error("Error in sendMessage:", error);
        res.status(500).json({ message: "Server error while sending message." });
    }
};

exports.getChatMessages = async (req, res) => {
    try {
        const { groupId } = req.params;

        console.log('--- Fetching Group Messages ---');
        console.log('Group ID:', groupId);

        if (!groupId) {
            console.warn('No groupId provided in params.');
            return res.status(400).json({ message: "Group ID is required." });
        }

        const messages = await Message.find({ groupId })
            .populate('sender', 'fullName') 
            .sort({ createdAt: 1 });

        console.log(`Fetched ${messages.length} messages for group ${groupId}`);

        res.status(200).json({ messages });

    } catch (error) {
        console.error("Error in getChatMessages:", error);
        res.status(500).json({ message: "Server error while fetching messages." });
    }
};


let express = require('express');
let router = express.Router();
let messageModel = require('../schemas/messages');
let { CheckLogin } = require('../utils/authHandler');
let { uploadImage } = require('../utils/uploadHandler');
let mongoose = require('mongoose');

// GET / - Get last message of each conversation
router.get('/', CheckLogin, async (req, res) => {
    try {
        const currentUserID = req.user._id;

        const lastMessages = await messageModel.aggregate([
            {
                $match: {
                    $or: [{ from: currentUserID }, { to: currentUserID }]
                }
            },
            { $sort: { createdAt: -1 } },
            {
                $group: {
                    _id: {
                        $cond: [
                            { $eq: ["$from", currentUserID] },
                            "$to",
                            "$from"
                        ]
                    },
                    lastMessage: { $first: "$$ROOT" }
                }
            }
        ]);

        res.status(200).send(lastMessages);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// GET /:userID - Get all messages between current user and userID
router.get('/:userID', CheckLogin, async (req, res) => {
    try {
        const userID = new mongoose.Types.ObjectId(req.params.userID);
        const currentUserID = req.user._id;

        const messages = await messageModel.find({
            $or: [
                { from: currentUserID, to: userID },
                { from: userID, to: currentUserID }
            ]
        }).sort({ createdAt: 1 });

        res.status(200).send(messages);
    } catch (error) {
        res.status(500).send(error.message);
    }
});


// POST / - Send a message
router.post('/', CheckLogin, uploadImage.single('file'), async (req, res) => {
    try {
        const { to, text } = req.body;
        const from = req.user._id;

        let messageContent = {};
        if (req.file) {
            messageContent = {
                type: 'file',
                text: req.file.path
            };
        } else {
            messageContent = {
                type: 'text',
                text: text
            };
        }

        const newMessage = new messageModel({
            from,
            to: new mongoose.Types.ObjectId(to),
            messageContent
        });

        const savedMessage = await newMessage.save();
        res.status(201).send(savedMessage);
    } catch (error) {
        res.status(500).send(error.message);
    }
});



module.exports = router;

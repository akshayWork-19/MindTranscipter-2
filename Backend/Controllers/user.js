const User = require('../models/User');
const jwt = require('jsonwebtoken');
const config = require('../config/env');

const generateToken = (id) => {
    return jwt.sign({ id }, config.JWT_SECRET, {
        expiresIn: '30d'
    });
};

const registerUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ error: 'User already exists' });
        }
        const user = await User.create({
            email,
            password
        });

        if (user) {
            return res.status(200).json({
                _id: user.id,
                email: user.email,
                token: generateToken(user._id),
            });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: 'Server Error'
        });
    };
};


const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (user && (await user.matchPassword(password))) {
            return res.status(200).json({
                _id: user._id,
                email: user.email,
                token: generateToken(user._id),
            })
        } else {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Server error'
        })
    }
}

const getUserProfile = async (req, res) => {
    return res.status(200).json(req.user);
}

module.exports = {
    getUserProfile,
    loginUser,
    registerUser
}
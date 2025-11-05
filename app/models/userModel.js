import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    myReferralCode: {
        type: String,
        required: true,
        unique: true,
    },
    referredBy: {
        type: String,
        required: true,
    },
    deviceToken: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true,
        unique: true,
    },
    profileUrl: {
        type: String,
    },
    balance: {
        type: String,
        default: "0",
    },
    currentId: {
        type: String,
        default: "red",
    },
    currentLevel: {
        type: Number,
        default: 0
    },
    planValidity: {
        type: Date,
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

const User = mongoose.model('User', userSchema);

export default User;

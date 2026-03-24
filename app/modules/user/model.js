import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    myReferralCode: {
        type: String,
        unique: true,
    },
    referredBy: {
        type: String,
        default: null,
    },
    deviceToken: {
        type: String,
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
        default: null,
    },
    profileUrl: {
        type: String,
    },
    balance: {
        type: Number,
        default: 0,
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
    directReferrals: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    totalTeamCount: {
        type: Number,
        default: 0
    },
    totalActiveTeamCount: {
        type: Number,
        default: 0
    },
    myTeamCount: {
        type: Number,
        default: 0
    },
    adCoins: {
        type: Number,
        default: 0
    },
    totalEarnings: {
        type: Number,
        default: 0
    }
});

const User = mongoose.model('User', userSchema);

export default User;

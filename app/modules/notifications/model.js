import mongoose from "mongoose";

const notificationModel = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    read: {
        type: Boolean,
        default: false
    },
    type: {
        type: String,
        enum: [0,1,2,3,4,5],
        default: "INFO"
    }
});

export default mongoose.model("notifications", notificationModel);

//0. "KYCPENDING",
// 1. "REFERRALBONUS",
// 2. "SUBSCRIPTIONActive",
// 3. "REMINDER Validity expire",
// 4. "daily bonus",
// 5. transactional alert",
// 5. "OTHER",
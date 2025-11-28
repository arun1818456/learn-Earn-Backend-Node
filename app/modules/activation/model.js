import mongoose from "mongoose";

const activationModel = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    transactionId: {
        type: String,
        required: true,
        unique: true
    },
    amount: {
        type: Number,
        required: true
    },
    activatedAt: {
        type: Date,
        default: null
    },
    expiresAt: {
        type: Date,
        default: null
    }, // 30 days

});

export default mongoose.model("Activation", activationModel);
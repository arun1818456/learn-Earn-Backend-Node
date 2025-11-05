import mongoose from "mongoose";

const teamSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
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
});

export default mongoose.model("Team", teamSchema);
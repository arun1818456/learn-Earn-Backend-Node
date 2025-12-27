import User from "../user/model.js";
export const getTeamDetails = async (req, res) => {
  try {
    const { id } = req.params;
    // 🔍 Validate ID
    if (!id || id === "undefined" || id === "null" || id.trim() === "") {
      return res.status(400).json({ success: false, message: "UserId not found" });
    }
    console.log(`Fetching team details for user ID: ${id}`);

    const team = await User.findOne({ _id: id })
      .populate({
        path: "directReferrals",
        select: "name email userId currentId totalTeamCount totalActiveTeamCount", // fields to show
      });
    if (!team) {
      return res.status(404).json({ success: false, message: "Team not found" });
    }
    const data = {
      myReferralCode: team.myReferralCode,
      totalTeamCount: team.totalTeamCount,
      totalActiveTeamCount: team.totalActiveTeamCount,
      myTeamCount: team.myTeamCount,
      directReferrals: team.directReferrals
    }

    res.json({ success: true, data, message: "Team details fetched successfully" });
  } catch (error) {
    console.error("Error fetching team details:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

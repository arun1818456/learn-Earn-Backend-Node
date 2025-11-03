import Team from "../models/teamModel.js";  

export const getTeamDetails = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Fetching team details for user ID: ${id}`);

    const team = await Team.findOne({ userId: id })
      .populate("directReferrals", "name email phone createdAt currentId myReferralCode profileUrl balance");

    if (!team) {
      return res.status(404).json({ success: false, message: "Team not found" });
    }

    res.json({ success: true, team });
  } catch (error) {
    console.error("Error fetching team details:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

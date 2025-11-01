import User from "../models/userModel.js";
import Team from "../models/teamModel.js";

// Recursive function to add new user to all uplines
export const updateUplineTeams = async (parentId) => {
  const parentUser = await User.findById(parentId);
  if (!parentUser || !parentUser.referredBy) return;

  // Find grandparent
  const grandParent = await User.findOne({ myReferralCode: parentUser.referredBy });
  if (!grandParent) return;

  await Team.findOneAndUpdate(
    { userId: grandParent._id },
    {
      $inc: { totalTeamCount : 1 },
    },
    { new: true }
  );

  // Recursive step
  await updateUplineTeams(grandParent._id);
};

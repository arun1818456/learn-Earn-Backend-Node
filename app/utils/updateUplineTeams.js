import User from "../modules/user/model.js";

// Recursive function to add new user to all uplines
export const updateUplineTeams = async (uplineId) => {
  const uplineUser = await User.findById(uplineId);
  if (!uplineUser || !uplineUser.referredBy) return;

  // Find grandparent
  const grandUpline = await User.findOne({ myReferralCode: uplineUser.referredBy });
  if (!grandUpline) return;

  await User.findOneAndUpdate(
    { _id: grandUpline._id },
    {
      $inc: { totalTeamCount : 1 },
    },
    { new: true }
  );

  // Recursive step
  await updateUplineTeams(grandUpline._id);
};

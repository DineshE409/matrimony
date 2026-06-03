const Profile = require("../model/profileModel.js");
const Interest = require("../model/interest.js");

const getRecommendation = async (currentProfile, currentUserId, limit = 6) => {
    // Find all users the current user has already interacted with (sent or received interest)
    const alreadyInteracted = await Interest.find({
        $or: [
            { fromUserId: currentUserId },
            { toUserId: currentUserId }
        ]
    }).select('fromUserId toUserId');

    const excludeId = new Set([currentUserId.toString()]);
    alreadyInteracted.forEach(i => {
        if (i.fromUserId) excludeId.add(i.fromUserId.toString());
        if (i.toUserId) excludeId.add(i.toUserId.toString());
    });

    const { agemin = 18, agemax = 40, religion } = currentProfile.partner_preferences || {};
    const now = new Date();

    const dobMin = new Date(now.getFullYear() - agemax, now.getMonth(), now.getDate());
    const dobMax = new Date(now.getFullYear() - agemin, now.getMonth(), now.getDate());

    // Match gender (handle potential case variations)
    const oppositeGender = currentProfile.gender && currentProfile.gender.toLowerCase() === 'male' ? 'Female' : 'Male';

    const query = {
        userId: { $nin: Array.from(excludeId) },
        gender: oppositeGender,
        dob: { $gte: dobMin, $lte: dobMax },
    };

    if (religion) {
        query.religion = religion;
    }

    const candidates = await Profile.find(query)
        .populate('userId', 'username')
        .limit(limit * 3)
        .select('userId profile_holder dob gender religion caste mother_tongue education profession city state profileImage gallery isProfileCompleted');

    const scored = candidates.map(p => {
        let score = 0;
        if (p.religion && currentProfile.partner_preferences?.religion && p.religion.toLowerCase() === currentProfile.partner_preferences.religion.toLowerCase()) {
            score += 3;
        }
        if (p.city && currentProfile.city && p.city.toLowerCase() === currentProfile.city.toLowerCase()) {
            score += 2;
        }
        if (p.state && currentProfile.state && p.state.toLowerCase() === currentProfile.state.toLowerCase()) {
            score += 1;
        }
        if (p.profileImage) {
            score += 2;
        }
        return { profile: p, score };
    });

    // Sort by score descending
    scored.sort((a, b) => b.score - a.score);

    // Return the profiles sliced to the requested limit
    return scored.slice(0, limit).map(s => s.profile);
};

module.exports = getRecommendation;

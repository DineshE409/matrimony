const mongoose = require("mongoose");
const Interest = require("../model/interest");
const Profile = require("../model/profileModel");
const ProfileView = require("../model/profileView");
const Shortlist = require("../model/shortlisted");
const User = require("../model/user");
const Message = require("../model/message");
const getRecommendation = require("../utils/getRecommendation");
const { getFriendlyErrorMessage } = require("../utils/errorHandler");
const express = require("express");
const route = express.Router();


const createProfile = async (req, res) => {
    try {
        const existingProfile = await Profile.findOne({ userId: req.user.id });
        if (existingProfile) {
            return res.status(400).json({ message: "Profile already exists" });
        }
        const { profile_holder, gender, dob, religion, caste, mother_tongue, education, profession, city, state, bio, profileImage, gallery, partner_preferences } = req.body;

        const profileId = `KM${String(req.user.id).slice(-5).toUpperCase()}`;

        const profile = new Profile({
            userId: req.user.id,
            profileId,
            profile_holder,
            gender,
            dob,
            religion,
            caste,
            mother_tongue,
            education,
            profession,
            city,
            state,
            bio,
            profileImage,
            gallery,
            partner_preferences: {
                agemin: partner_preferences.agemin,
                agemax: partner_preferences.agemax,
                religion: partner_preferences.religion,
                caste: partner_preferences.caste
            },
            isProfileCompleted: true
        })

        const newProfile = await profile.save();
        res.status(201).json(newProfile);
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
}

const getProfile = async (req, res) => {
    try {
        const profile = await Profile.findOne({ userId: req.user.id });
        if (!profile) {
            return res.status(200).json({ profileExist: false, message: "Profile not found" });
        }
        res.status(200).json({ profileExist: true, profile });
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
}

const updateProfile = async (req, res) => {
    try {
        const profile = await Profile.findOne({ userId: req.user.id });
        if (!profile) {
            return res.status(404).json({ message: "Profile not found" });
        }

        const allowedUpdates = [
            "profile_holder", "gender", "dob", "religion", "caste",
            "mother_tongue", "education", "profession", "city",
            "state", "bio", "profileImage", "gallery"
        ];

        // Update top-level fields only if they are present in req.body (!== undefined)
        allowedUpdates.forEach(field => {
            if (req.body[field] !== undefined) {
                profile[field] = req.body[field];
            }
        });

        // Handle nested partner_preferences object specifically to prevent overwriting other preferences
        if (req.body.partner_preferences !== undefined && typeof req.body.partner_preferences === 'object') {
            const allowedPreferences = ["agemin", "agemax", "religion", "caste"];
            allowedPreferences.forEach(pref => {
                if (req.body.partner_preferences[pref] !== undefined) {
                    profile.partner_preferences[pref] = req.body.partner_preferences[pref];
                }
            });
        }

        const updatedProfile = await profile.save();
        res.json(updatedProfile);
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
}

const deleteProfile = async (req, res) => {
    try {
        const profile = await Profile.findByIdAndDelete(req.params.id);
        if (!profile) {
            res.status(404).json({ message: "Profile not found" });
            return;
        }
        res.json({ message: "Profile deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
}

const dashboard = async (req, res) => {
    try {
        const user_id = req.user.id;
        
        // Find the profile of the current logged-in user
        const myProfile = await Profile.findOne({ userId: user_id });
        if (!myProfile) {
            return res.status(200).json({ profileExist: false, message: 'Profile not found. please create a profile first.' });
        }

        const myUser = await User.findById(user_id).select("username subscriptionPlan");
        if (!myUser) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const now = new Date();
        const lastweek = new Date(now - 7 * 24 * 60 * 60 * 1000);

        const [
            totalViews, 
            viewsLastWeek, 
            totalInterest, 
            interestLastWeek, 
            totalShortList,
            recentViews,
            recentInterests,
            recentShortlists
        ] = await Promise.all([
            ProfileView.countDocuments({ viewedUserID: user_id }),
            ProfileView.countDocuments({ viewedUserID: user_id, createdAt: { $gte: lastweek } }),
            Interest.countDocuments({ toUserId: user_id }),
            Interest.countDocuments({ toUserId: user_id, createdAt: { $gte: lastweek } }),
            Shortlist.countDocuments({ forUserId: user_id }),
            ProfileView.find({ viewedUserID: user_id })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('viewerUserId', 'username'),
            Interest.find({ toUserId: user_id })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('fromUserId', 'username'),
            Shortlist.find({ forUserId: user_id })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('byUserId', 'username')
        ]);

        const combinedNotifications = [];

        recentViews.forEach(v => {
            if (v.viewerUserId) {
                combinedNotifications.push({
                    id: `view-${v._id}`,
                    text: `${v.viewerUserId.username || 'A member'} viewed your profile`,
                    time: v.createdAt,
                    type: 'view'
                });
            }
        });

        recentInterests.forEach(i => {
            if (i.fromUserId) {
                combinedNotifications.push({
                    id: `interest-${i._id}`,
                    text: `${i.fromUserId.username || 'A member'} sent you a match interest`,
                    time: i.createdAt,
                    type: 'interest'
                });
            }
        });

        recentShortlists.forEach(s => {
            if (s.byUserId) {
                combinedNotifications.push({
                    id: `shortlist-${s._id}`,
                    text: `${s.byUserId.username || 'A member'} shortlisted your profile`,
                    time: s.createdAt,
                    type: 'shortlist'
                });
            }
        });

        // Sort by time descending and take top 10
        combinedNotifications.sort((a, b) => new Date(b.time) - new Date(a.time));
        const notificationsList = combinedNotifications.slice(0, 10);

        const recommendation = await getRecommendation(myProfile, user_id, 6);

        const recommendationCards = recommendation.map(p => {
            const age = p.dob ? now.getFullYear() - new Date(p.dob).getFullYear() : null;
            return {
                userId: p.userId?._id || p.userId,
                fullName: p.userId?.username || p.profile_holder || 'Premium Member',
                age,
                occupation: p.profession,
                city: p.city,
                religion: p.religion,
                caste: p.caste,
                motherTongue: p.mother_tongue,
                photo: p.profileImage || null,
            };
        });

        // Fetch recent messages aggregated by conversation partner
        const recentMessages = await Message.aggregate([
            {
                $match: {
                    $or: [
                        { senderId: new mongoose.Types.ObjectId(user_id) },
                        { receiverId: new mongoose.Types.ObjectId(user_id) }
                    ]
                }
            },
            { $sort: { createdAt: -1 } },
            {
                $group: {
                    _id: {
                        $cond: [
                            { $eq: ['$senderId', new mongoose.Types.ObjectId(user_id)] },
                            '$receiverId',
                            '$senderId'
                        ]
                    },
                    lastMessage: { $first: '$$ROOT' }
                }
            },
            { $limit: 5 },
            {
                $lookup: {
                    from: 'profiles',
                    localField: '_id',
                    foreignField: 'userId',
                    as: 'partnerProfile'
                }
            },
            { $unwind: { path: '$partnerProfile', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'partnerUser'
                }
            },
            { $unwind: { path: '$partnerUser', preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 0,
                    partnerId: '$_id',
                    partnerName: { $ifNull: ['$partnerUser.username', '$partnerProfile.profile_holder', 'Premium Member'] },
                    partnerPhoto: { $ifNull: ['$partnerProfile.profileImage', null] },
                    lastMessage: { $ifNull: ['$lastMessage.text', ''] },
                    time: '$lastMessage.createdAt',
                    seen: '$lastMessage.seen',
                }
            }
        ]);

        // Calculate profile completeness score
        const fields = ['profile_holder', 'gender', 'dob', 'religion', 'caste', 'mother_tongue', 'education', 'profession', 'city', 'state', 'bio'];
        let filledCount = 0;
        fields.forEach(f => {
            if (myProfile[f]) filledCount++;
        });
        if (myProfile.profileImage) filledCount++;
        
        const percent = Math.round((filledCount / (fields.length + 1)) * 100);
        let hint = "Add a profile photo to receive 3x more match interests!";
        if (myProfile.profileImage) {
            if (percent < 100) {
                hint = "Add a bio about yourself to improve your visibility!";
            } else {
                hint = "Great job! Your profile is 100% complete.";
            }
        }

        res.status(200).json({
            profileExist: true,
            greeting: {
                firstName: myUser.username ? myUser.username.split(' ')[0] : 'User',
            },
            stats: {
                profileViews: {
                    total: totalViews,
                    weeklyChange: viewsLastWeek,
                },
                interestsReceived: {
                    total: totalInterest,
                    weeklyChange: interestLastWeek,
                },
                shortlisted: {
                    total: totalShortList,
                },
            },
            profile: {
                fullName: myUser.username || myProfile.profile_holder,
                profileId: myProfile.profileId || `KM${String(user_id).slice(-5).toUpperCase()}`,
                photo: myProfile.profileImage || null,
                completeness: { percent, hint },
                subscriptionPlan: myUser.subscriptionPlan || 'free',
                partner_preferences: myProfile.partner_preferences || {},
            },
            recommendations: recommendationCards,
            recentMessages,
            notifications: notificationsList,
        });

    } catch (err) {
        console.error('Dashboard error:', err);
        res.status(500).json({ message: getFriendlyErrorMessage(err) });
    }
}

const discoverProfiles = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { gender, religion, caste, city, ageMin, ageMax, search } = req.query;

        // Exclude users with active interest requests (Pending or Accepted) involving the current user
        const activeInterests = await Interest.find({
            $or: [
                { fromUserId: user_id },
                { toUserId: user_id }
            ],
            status: { $in: ['Pending', 'Accepted'] }
        });
        const activeUserIds = activeInterests.map(i => 
            i.fromUserId.toString() === user_id ? i.toUserId.toString() : i.fromUserId.toString()
        );

        const query = { 
            userId: { 
                $ne: user_id,
                $nin: activeUserIds
            } 
        };

        if (gender) {
            query.gender = { $regex: new RegExp(`^${gender}$`, "i") };
        }
        if (religion) {
            query.religion = { $regex: new RegExp(`^${religion}$`, "i") };
        }
        if (caste) {
            query.caste = { $regex: new RegExp(`^${caste}$`, "i") };
        }
        if (city) {
            query.city = { $regex: new RegExp(`^${city}$`, "i") };
        }
        
        if (ageMin || ageMax) {
            const now = new Date();
            const minAge = parseInt(ageMin) || 18;
            const maxAge = parseInt(ageMax) || 100;
            
            const dobMin = new Date(now.getFullYear() - maxAge - 1, now.getMonth(), now.getDate());
            const dobMax = new Date(now.getFullYear() - minAge, now.getMonth(), now.getDate());
            query.dob = { $gte: dobMin, $lte: dobMax };
        }

        if (search) {
            query.$or = [
                { profile_holder: { $regex: search, $options: "i" } },
                { profession: { $regex: search, $options: "i" } },
                { education: { $regex: search, $options: "i" } },
                { city: { $regex: search, $options: "i" } }
            ];
        }

        const profiles = await Profile.find(query)
            .populate("userId", "username")
            .sort({ createdAt: -1 });

        const [shortlists, interests] = await Promise.all([
            Shortlist.find({ byUserId: user_id }),
            Interest.find({ $or: [{ fromUserId: user_id }, { toUserId: user_id }] })
        ]);

        const shortlistedSet = new Set(shortlists.map(s => s.forUserId.toString()));
        const interestMap = {};
        interests.forEach(i => {
            if (!i.fromUserId || !i.toUserId) return;
            const otherUser = i.fromUserId.toString() === user_id ? i.toUserId.toString() : i.fromUserId.toString();
            interestMap[otherUser] = {
                id: i._id,
                status: i.status,
                sender: i.fromUserId.toString()
            };
        });

        const formattedProfiles = profiles.map(p => {
            const age = p.dob ? new Date().getFullYear() - new Date(p.dob).getFullYear() : null;
            return {
                _id: p._id,
                userId: p.userId?._id || p.userId,
                fullName: p.userId?.username || p.profile_holder || 'Premium Member',
                profileId: p.profileId,
                gender: p.gender,
                age,
                religion: p.religion,
                caste: p.caste,
                motherTongue: p.mother_tongue,
                education: p.education,
                profession: p.profession,
                city: p.city,
                state: p.state,
                photo: p.profileImage || null,
                bio: p.bio,
                shortlisted: shortlistedSet.has((p.userId?._id || p.userId).toString()),
                interest: interestMap[(p.userId?._id || p.userId).toString()] || null
            };
        });

        res.status(200).json(formattedProfiles);
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
};

const getProfileById = async (req, res) => {
    try {
        const viewer_id = req.user.id;
        const targetUserId = req.params.userId;

        const profile = await Profile.findOne({ userId: targetUserId }).populate("userId", "username mail mobile");
        if (!profile) {
            return res.status(404).json({ message: "Profile not found" });
        }

        // Auto-log ProfileView if viewed by another user
        if (viewer_id !== targetUserId) {
            await ProfileView.create({
                viewedUserID: targetUserId,
                viewerUserId: viewer_id
            });
        }

        // Check shortlist and interest status
        const [isShortlisted, interest] = await Promise.all([
            Shortlist.findOne({ byUserId: viewer_id, forUserId: targetUserId }),
            Interest.findOne({
                $or: [
                    { fromUserId: viewer_id, toUserId: targetUserId },
                    { fromUserId: targetUserId, toUserId: viewer_id }
                ]
            })
        ]);

        const age = profile.dob ? new Date().getFullYear() - new Date(profile.dob).getFullYear() : null;

        const isConnected = (viewer_id === targetUserId) || (interest && interest.status === 'Accepted');

        res.status(200).json({
            profile: {
                _id: profile._id,
                userId: profile.userId?._id || profile.userId,
                fullName: profile.userId?.username || profile.profile_holder || 'Premium Member',
                profileId: profile.profileId,
                gender: profile.gender,
                dob: profile.dob,
                age,
                religion: profile.religion,
                caste: profile.caste,
                motherTongue: profile.mother_tongue,
                education: profile.education,
                profession: profile.profession,
                city: profile.city,
                state: profile.state,
                bio: profile.bio,
                photo: profile.profileImage || null,
                gallery: profile.gallery || [],
                partner_preferences: profile.partner_preferences,
                mail: isConnected ? profile.userId?.mail : undefined,
                mobile: isConnected ? profile.userId?.mobile : undefined
            },
            shortlisted: !!isShortlisted,
            interest: interest ? {
                id: interest._id,
                status: interest.status,
                sender: interest.fromUserId.toString()
            } : null
        });
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
};

const toggleShortlist = async (req, res) => {
    try {
        const byUserId = req.user.id;
        const forUserId = req.params.userId;

        if (byUserId === forUserId) {
            return res.status(400).json({ message: "You cannot shortlist your own profile" });
        }

        const existing = await Shortlist.findOne({ byUserId, forUserId });
        if (existing) {
            await Shortlist.deleteOne({ _id: existing._id });
            return res.status(200).json({ shortlisted: false, message: "Removed from shortlist" });
        } else {
            await Shortlist.create({ byUserId, forUserId });
            return res.status(200).json({ shortlisted: true, message: "Added to shortlist" });
        }
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
};

const getShortlistedProfiles = async (req, res) => {
    try {
        const user_id = req.user.id;
        const shortlists = await Shortlist.find({ byUserId: user_id });
        const forUserIds = shortlists.map(s => s.forUserId);

        const profiles = await Profile.find({ userId: { $in: forUserIds } }).populate("userId", "username");

        const formattedProfiles = profiles.map(p => {
            const age = p.dob ? new Date().getFullYear() - new Date(p.dob).getFullYear() : null;
            return {
                _id: p._id,
                userId: p.userId?._id || p.userId,
                fullName: p.userId?.username || p.profile_holder || 'Premium Member',
                profileId: p.profileId,
                gender: p.gender,
                age,
                religion: p.religion,
                caste: p.caste,
                motherTongue: p.mother_tongue,
                education: p.education,
                profession: p.profession,
                city: p.city,
                state: p.state,
                photo: p.profileImage || null,
                bio: p.bio,
                shortlisted: true
            };
        });

        res.status(200).json(formattedProfiles);
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
};

const sendInterest = async (req, res) => {
    try {
        const fromUserId = req.user.id;
        const toUserId = req.params.userId;

        if (fromUserId === toUserId) {
            return res.status(400).json({ message: "You cannot send interest to yourself" });
        }

        const existing = await Interest.findOne({
            $or: [
                { fromUserId, toUserId },
                { fromUserId: toUserId, toUserId: fromUserId }
            ]
        });

        if (existing) {
            if (existing.status === 'Pending' && existing.fromUserId.toString() === fromUserId) {
                await Interest.deleteOne({ _id: existing._id });
                return res.status(200).json({ status: null, message: "Interest cancelled successfully" });
            }
            return res.status(400).json({ 
                message: `Interest already exists with status: ${existing.status}`,
                interest: { id: existing._id, status: existing.status, sender: existing.fromUserId.toString() }
            });
        }

        const newInterest = await Interest.create({ fromUserId, toUserId, status: 'Pending' });
        res.status(201).json({
            message: "Interest request sent successfully",
            interest: { id: newInterest._id, status: newInterest.status, sender: fromUserId }
        });
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
};

const respondInterest = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { interestId } = req.params;
        const { status } = req.body;

        if (!['Accepted', 'Rejected'].includes(status)) {
            return res.status(400).json({ message: "Invalid status. Must be Accepted or Rejected." });
        }

        const interest = await Interest.findById(interestId);
        if (!interest) {
            return res.status(404).json({ message: "Interest not found" });
        }

        // Authorize if user is either the sender or receiver (especially for disconnecting accepted interests)
        if (interest.toUserId.toString() !== user_id && interest.fromUserId.toString() !== user_id) {
            return res.status(403).json({ message: "You are not authorized to respond to this interest" });
        }

        if (status === 'Rejected') {
            await Interest.deleteOne({ _id: interest._id });
            return res.status(200).json({
                message: "Interest request declined/disconnected successfully",
                interest: null
            });
        }

        interest.status = status;
        await interest.save();

        res.status(200).json({
            message: `Interest ${status.toLowerCase()} successfully`,
            interest: { id: interest._id, status: interest.status, sender: interest.fromUserId.toString() }
        });
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
};

const getInterests = async (req, res) => {
    try {
        const user_id = req.user.id;

        const interests = await Interest.find({
            $or: [{ fromUserId: user_id }, { toUserId: user_id }]
        }).populate("fromUserId", "username").populate("toUserId", "username");

        const userIds = interests.reduce((acc, current) => {
            if (current.fromUserId) acc.add(current.fromUserId._id.toString());
            if (current.toUserId) acc.add(current.toUserId._id.toString());
            return acc;
        }, new Set());

        const profiles = await Profile.find({ userId: { $in: Array.from(userIds) } });
        const profileMap = {};
        profiles.forEach(p => {
            profileMap[p.userId.toString()] = p;
        });

        const incoming = [];
        const outgoing = [];

        interests.forEach(i => {
            if (!i.fromUserId || !i.toUserId) return;
            const isIncoming = i.toUserId._id.toString() === user_id;
            const targetUser = isIncoming ? i.fromUserId : i.toUserId;
            const targetProfile = profileMap[targetUser._id.toString()];
            const age = targetProfile?.dob ? new Date().getFullYear() - new Date(targetProfile.dob).getFullYear() : null;

            const entry = {
                interestId: i._id,
                status: i.status,
                createdAt: i.createdAt,
                user: {
                    userId: targetUser._id,
                    fullName: targetUser.username || targetProfile?.profile_holder || 'Premium Member',
                    profileId: targetProfile?.profileId,
                    gender: targetProfile?.gender,
                    age,
                    religion: targetProfile?.religion,
                    caste: targetProfile?.caste,
                    city: targetProfile?.city,
                    profession: targetProfile?.profession,
                    photo: targetProfile?.profileImage || null
                }
            };

            if (isIncoming) {
                incoming.push(entry);
            } else {
                outgoing.push(entry);
            }
        });

        res.status(200).json({ incoming, outgoing });
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
};
const getNotifications = async (req, res) => {
    try {
        const user_id = req.user.id;

        const [recentViews, recentInterests, recentShortlists] = await Promise.all([
            ProfileView.find({ viewedUserID: user_id })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('viewerUserId', 'username'),
            Interest.find({ toUserId: user_id })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('fromUserId', 'username'),
            Shortlist.find({ forUserId: user_id })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('byUserId', 'username')
        ]);

        const combinedNotifications = [];

        recentViews.forEach(v => {
            if (v.viewerUserId) {
                combinedNotifications.push({
                    id: `view-${v._id}`,
                    text: `${v.viewerUserId.username || 'A member'} viewed your profile`,
                    time: v.createdAt,
                    type: 'view'
                });
            }
        });

        recentInterests.forEach(i => {
            if (i.fromUserId) {
                combinedNotifications.push({
                    id: `interest-${i._id}`,
                    text: `${i.fromUserId.username || 'A member'} sent you a match interest`,
                    time: i.createdAt,
                    type: 'interest'
                });
            }
        });

        recentShortlists.forEach(s => {
            if (s.byUserId) {
                combinedNotifications.push({
                    id: `shortlist-${s._id}`,
                    text: `${s.byUserId.username || 'A member'} shortlisted your profile`,
                    time: s.createdAt,
                    type: 'shortlist'
                });
            }
        });

        // Sort by time descending and take top 10
        combinedNotifications.sort((a, b) => new Date(b.time) - new Date(a.time));
        const notificationsList = combinedNotifications.slice(0, 10);

        res.status(200).json(notificationsList);
    } catch (error) {
        res.status(500).json({ message: getFriendlyErrorMessage(error) });
    }
};

module.exports = { 
    createProfile, 
    getProfile, 
    updateProfile, 
    deleteProfile, 
    dashboard,
    discoverProfiles,
    getProfileById,
    toggleShortlist,
    getShortlistedProfiles,
    sendInterest,
    respondInterest,
    getInterests,
    getNotifications
};

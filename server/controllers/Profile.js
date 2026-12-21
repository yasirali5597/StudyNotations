const Profile = require("../models/Profile");
const User = require("../models/UserSchema");
const CourseProgress = require("../models/courseKiProgress");
// const convertSecondsToDuration = require("../utils/sectionToDuration");



exports.updateProfile = async (req, res) => {
  try {
    // get data (❌ removed userDetails)
    const { dateOfBirth = "", about = "", contactNumber, gender } = req.body || {};

    const id = req.user.id;

    // validation
    // if (!contactNumber || !gender) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "All fields are required",
    //   });
    // }
if (!contactNumber) {
  return res.status(400).json({ message: "Contact number is required" });
}

if (!gender) {
  return res.status(400).json({ message: "Gender is required" });
}

    // ✅ fetch userDetails from DB
    const userDetails = await User.findById(id);

    // if (!userDetails || !userDetails.additionalDetails) {
    //   return res.status(404).json({
    //     success: false,
    //     message: "Profile not found",
    //   });
    // }

    const profilesId = userDetails.additionalDetails;
    const profileDetails = await Profile.findById(profilesId);

    // update
    profileDetails.dateOfBirth = dateOfBirth;
    profileDetails.about = about;
    profileDetails.gender = gender;
    profileDetails.contactNumber = contactNumber;

    await profileDetails.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      profileDetails,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
// explore how can be schedule this deletetion opearations
// delete account
exports.deleteAccount  = async (req, res) => {
  try {
    // get id
    const id = req.user.id;

    //validation
    const userDetails = await User.findById(id);
    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "user not found ",
      });
    }

    // profile delete
    await Profile.findByIdAndDelete({ _id: userDetails.additionalDetails });
    // todo hw unenroll user  from all enroll course
    // Account deletes
    await User.findByIdAndDelete({ _id: id });

    // return response
    return res.status(200).json({
      success: true,
      message: "user deleted Successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "user cannot be deleted successfully ",
    });
  }
};

exports.getAllUserDetails = async (req, res) => {
  try {
    const id = req.user.id;
    const userDetails = await User.findById(id)
        .populate("additionalDetails")
        .exec();
        console.log(userDetails);


    return res.status(200).json({
      success: true,
      message: "user data fetched successfully",
      data:userDetails
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "User Data fetched successfully",
      message: error.message,
    });
  }
};

exports.getEnrolledCourses = async (req, res) => {
    try {
        const userId = req.user.id;

        let userDetails = await User.findById(userId)
            .populate({
                path: "course",
                populate: {
                    path: "courseContent",
                    populate: {
                        path: "subSection",
                    },
                },
            })
            .exec()
    userDetails = userDetails.toObject()
    var SubsectionLength = 0
    for (var i = 0; i < userDetails.course.length; i++) {
      let totalDurationInSeconds = 0
      SubsectionLength = 0
      for (var j = 0; j < userDetails.course[i].courseContent.length; j++) {
        totalDurationInSeconds += userDetails.course[i].courseContent[
          j
        ].subSection.reduce((acc, curr) => acc + parseInt(curr.timeDuration), 0)
        userDetails.course[i].totalDuration = convertSecondsToDuration(
          totalDurationInSeconds
        )
        SubsectionLength +=
          userDetails.course[i].courseContent[j].subSection.length
      }
      let courseProgressCount = await CourseProgress.findOne({
        courseID: userDetails.course[i]._id,
        userId: userId,
      })
      courseProgressCount = courseProgressCount?.completedVideos.length
      if (SubsectionLength === 0) {
        userDetails.course[i].progressPercentage = 100
      } else {
        // To make it up to 2 decimal point
        const multiplier = Math.pow(10, 2)
        userDetails.course[i].progressPercentage =
          Math.round(
            (courseProgressCount / SubsectionLength) * 100 * multiplier
          ) / multiplier
      }
    }



        if (!userDetails) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Enrolled courses fetched successfully",
            data: userDetails.course,
        });

    } catch (error) { 
        console.log("GET ENROLLED COURSES ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

function convertSecondsToDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor((totalSeconds % 3600) % 60);

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}
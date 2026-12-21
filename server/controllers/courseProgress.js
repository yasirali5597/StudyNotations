// const SubSection = require("../models/SubSection")
const CourseProgress = require("../models/courseKiProgress");

exports.updateCourseProgress = async (req, res) => {
  const { courseId, subsectionId } = req.body;
  const userId = req.user.id;

  try {
    const subsection = await subSection.findById(subsectionId);
    if (!subsection) {
      return res.status(404).json({ error: "Invalid SubSection" });
    }
    // check for old curses progress
    const courseProgress = await CourseProgress.findOne({
      courseID: courseId,
      userId: userId,
    });
    if (!courseProgress) {
      return res
        .status(404)
        .json({ success: false, message: "Course progress does not exist" });
    }

    // check for already completed lectures
    if (courseProgress.completedVideos.includes(subsectionId)) {
      return res.status(400).json({
        error: "Lecture already completed",
      });
    }
    // push to the completed
    courseProgress.completedVideos.push(subsectionId);
    await courseProgress.save();
     return res.status(200).json({
       message: "Course progress updated"
       });
       
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

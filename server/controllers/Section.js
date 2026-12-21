const Section = require("../models/Section");
const Course = require("../models/course");
const subSection = require("../models/subSection");

const populateCourse = (courseId) =>
  Course.findById(courseId)
    .populate({ path: "courseContent", populate: { path: "subSection" } })
    .exec();

exports.createSection = async (req, res) => {
  try {
    const { sectionName, courseId } = req.body;
    if (!sectionName || !courseId) {
      return res.status(400).json({ success: false, message: "data missing" });
    }

    const newSection = await Section.create({ sectionName });

    await Course.findByIdAndUpdate(courseId, {
      $push: { courseContent: newSection._id },
    });

    const updatedCourseDetails = await populateCourse(courseId);

    return res.status(200).json({
      success: true,
      message: "section created successfully",
      updatedCourseDetails,
    });
  } catch (error) {
    console.log("CREATE SECTION ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "section is not created, please try again",
    });
  }
};

exports.updateSection = async (req, res) => {
  try {
    const { sectionName, sectionId, courseId } = req.body;
    if (!sectionName || !sectionId || !courseId) {
      return res.status(400).json({ success: false, message: "data missing" });
    }

    await Section.findByIdAndUpdate(sectionId, { sectionName }, { new: true });
    const course = await populateCourse(courseId);

    return res.status(200).json({
      success: true,
      message: "section updated successfully",
      data: course,
    });
  } catch (error) {
    console.log("UPDATE SECTION ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "unable to update section, please try again",
    });
  }
};

exports.deleteSection = async (req, res) => {
  try {
    const { sectionId, courseId } = req.body;
    if (!sectionId || !courseId) {
      return res.status(400).json({
        success: false,
        message: "Section ID and Course ID are required",
      });
    }

    const section = await Section.findById(sectionId);
    if (!section) {
      return res.status(404).json({ success: false, message: "Section not found" });
    }

    await subSection.deleteMany({ _id: { $in: section.subSection } });
    await Section.findByIdAndDelete(sectionId);
    await Course.findByIdAndUpdate(courseId, { $pull: { courseContent: sectionId } });

    const course = await populateCourse(courseId);

    return res.status(200).json({
      success: true,
      message: "Section deleted successfully",
      data: course,
    });
  } catch (error) {
    console.log("DELETE SECTION ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete section",
      error: error.message,
    });
  }
};
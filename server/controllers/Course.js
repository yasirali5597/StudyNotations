const Course = require("../models/course");
// const Category = require("../models/Category");
const User = require("../models/UserSchema");
const Category = require("../models/Category");
const { uploadImageToCloudinary } = require("../utils/imageUpload");
const Section = require("../models/Section")
const SubSection = require("../models/subSection")
const CourseProgress = require("../models/courseKiProgress")
const { convertSecondsToDuration } = require("../utils/sectionToDuration")

// // crate Course handler function
// exports.createCourse = async (req, res) => {
//   try {
//     // fetch data
//     const {
//       courseName,
//       courseDescription,
//       whatYouWillLearn,
//       price,
//       tag,
//       category,
//       status,
//       // /instructor,
//     } = req.body;
//     // get thumbnail
//     // const thumbnail = req.files.thumbnailImage;
//     const thumbnail = req.files?.thumbnailImage;
//     // validations
//     console.log({
//       courseName,
//       courseDescription,
//       whatYouWillLearn,
//       price,
//       tag,
//       category,
//       status,
//       // instructor,
//     });
//     // if (
//     //   !courseName ||
//     //   !courseDescription ||
//     //   !whatYouWillLearn ||
//     //   !price ||
//     //   !tag ||
//     //   !category ||
//     //   !status ||
//     //   !instructor
//     // ) {
//     //   return res.status(400).json({
//     //     success: false,
//     //     message: "All fields are required ",
//     //   });
//     // }

//     if (!courseName) {
//       return res.status(400).json({
//         success: false,
//         message: "courseName is missing",
//       });
//     }

//     if (!courseDescription) {
//       return res.status(400).json({
//         success: false,
//         message: "courseDescription is missing",
//       });
//     }

//     if (!whatYouWillLearn) {
//       return res.status(400).json({
//         success: false,
//         message: "whatYouWillLearn is missing",
//       });
//     }

//     if (!price) {
//       return res.status(400).json({
//         success: false,
//         message: "price is missing",
//       });
//     }

//     if (!tag) {
//       return res.status(400).json({
//         success: false,
//         message: "tag is missing",
//       });
//     }

//     if (!category) {
//       return res.status(400).json({
//         success: false,
//         message: "category is missing",
//       });
//     }

//     if (!status) {
//       return res.status(400).json({
//         success: false,
//         message: "status is missing",
//       });
//     }

//     // if (!instructor) {
//     //   return res.status(400).json({
//     //     success: false,
//     //     message: "instructor is missing",
//     //   });
//     // }

//     // check for instructure
//     const userid = req.user.id;
//     const instructorDetails = await User.findById(userid);
//     console.log("instructor details ", instructorDetails);
//     console.log("api secret ", process.env.api_secret);

//     if (!instructorDetails) {
//       return res.status(404).json({
//         success: false,
//         message: "instructor details not found ",
//       });
//     }

//     // check given tag is valid or not
//     console.log("CATEGORY VALUE: Before", category);

//     const CategoryDetails = await Category.findById(category);
//     console.log("CATEGORY VALUE: After", CategoryDetails);
//     if (!CategoryDetails) {
//       return res.status(404).json({
//         success: false,
//         message: "Category details not found ",
//       });
//     }
//     // upload image to  cloudinary
//     const thumbnailImage = await uploadImageToCloudinary(
//       thumbnail,
//       process.env.FOLDER_NAME,
//     );
//     if (!thumbnailImage) {
//       return res.status(500).json({
//         success: false,
//         message: "Thumbnail upload failed",
//       });
//     }

//     //  create an entry new entery

//     const newCourse = await Course.create({
//       courseName,
//       courseDescription,
//       instructor: instructorDetails._id,
//       whatYouWillLearn: whatYouWillLearn,
//       price,
//       tag: tag,
//       category, // added
//       status, // added
//       thumbnail: thumbnailImage.secure_url,
//     });

//     // add the new course to the user schema of instructor
//     await User.findByIdAndUpdate(
//       { _id: instructorDetails._id },
//       {
//         $push: {
//           courses: newCourse._id,
//         },
//       },
//       { new: true },
//     );

//     // update the tag ka schema
//     // todo : HW

//     return res.status(200).json({
//       success: true,
//       message: "Course Created Successfully ",
//       data: newCourse,
//     });
//   } catch (error) {
//     console.error(error.data);
//     return res.status(500).json({
//       success: false,
//       message: "failed to create course ",
//       error: error.message,
//       toast: "error in course creation ",
//       process: process.env.api_secret,
//     });
//   }
// };
exports.createCourse = async (req, res) => {
  try {
    // 1. Fetch data
    const {
      courseName,
      courseDescription,
      whatYouWillLearn,
      price,
      tag,
      category,
      status,
    } = req.body;
 
    const thumbnail = req.files?.thumbnailImage;
 
    console.log({
      courseName,
      courseDescription,
      whatYouWillLearn,
      price,
      tag,
      category,
      status,
    });
 
    // 2. Validations
    const requiredFields = {
      courseName,
      courseDescription,
      whatYouWillLearn,
      price,
      tag,
      category,
      status,
    };
 
    for (const [field, value] of Object.entries(requiredFields)) {
      if (value === undefined || value === null || value === "") {
        return res.status(400).json({
          success: false,
          message: `${field} is missing`,
        });
      }
    }
 
    if (!thumbnail) {
      return res.status(400).json({
        success: false,
        message: "thumbnailImage is missing",
      });
    }
 
    // 3. Check instructor
    const userId = req.user.id;
    const instructorDetails = await User.findById(userId);
 
    if (!instructorDetails) {
      return res.status(404).json({
        success: false,
        message: "Instructor details not found",
      });
    }
 
    // 4. Check category is valid
    const categoryDetails = await Category.findById(category);
 
    if (!categoryDetails) {
      return res.status(404).json({
        success: false,
        message: "Category details not found",
      });
    }
 
    // 5. Upload thumbnail to Cloudinary
    const thumbnailImage = await uploadImageToCloudinary(
      thumbnail,
      process.env.FOLDER_NAME
    );
 
    if (!thumbnailImage) {
      return res.status(500).json({
        success: false,
        message: "Thumbnail upload failed",
      });
    }
 
    // 6. Create the course
    const newCourse = await Course.create({
      courseName,
      courseDescription,
      instructor: instructorDetails._id,
      whatYouWillLearn,
      price,
      tag,
      category,
      status,
      thumbnail: thumbnailImage.secure_url,
    });
 
    // 7. Add the course to the instructor's courses
    await User.findByIdAndUpdate(
      instructorDetails._id,
      { $push: { courses: newCourse._id } },
      { new: true }
    );
 
    // 8. Add the course to its category (this is what makes it show on the catalog page)
    await Category.findByIdAndUpdate(
      category,
      { $push: { courses: newCourse._id } },
      { new: true }
    );
 
    // 9. Success response
    return res.status(200).json({
      success: true,
      message: "Course created successfully",
      data: newCourse,
    });
  } catch (error) {
    console.error("CREATE COURSE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create course",
      error: error.message,
    });
  }
};

// Edit course Details
exports.editCourses = async (req, res) => {
  try {
    const { courseId } = req.body;
    const updates = req.body;
    const course = await Course.findById(courseId);

    // validation
    if (!course) {
      return res.status(400).json({
        error: "course not found with this Id",
      });
    }
    // if thumbnail image is found update its
    if (req.files) {
      console.log("thumnail updates ");
      const thumnail = req.files.thumbnailImage;
      const thumbnailImage = await uploadImageToCloudinary(
        thumnail,
        process.env.FOLDER_NAME,
      );
      course.thumbnail = thumbnailImage.secure_url;
    }

    // update only those fields that are present in the request body
    // for(const key in updates){
    //   if(updates.hasOwnProperty(key)) {
    //     if(key === "tag"  || key=== "instructor" || key === "category"){
    //       course[key] = JSON.parse(updates[key]);
    //     } else {
    //       course[key] = updates[key];
    //     }
    //   }
    // }

    for (const key of Object.keys(updates)) {
      if (key === "tag" || key === "instructor" || key === "category") {
        course[key] = JSON.parse(updates[key]);
      } else {
        course[key] = updates[key];
      }
    }
    
    await course.save();

    const updatedCourse = await Course.findOne({
      _id: courseId,
    })
      .populate({
        path: "instructor",
        populate: {
          path: "additionalDetails",
        },
      })

      .populate("category")
      .populate("ratingAndreviews")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })
      .exec();

    res.json({
      success: true,
      message: "course updated successfully",
      data: updatedCourse,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "failed to update course details",
      error: error.message,
    });
  }
};

// getAllCourse handler functions

exports.getAllCourses = async (req, res) => {
  try {
    const allCourse = await Course.find(
      {},
      {
        courseName: true,
        price: true,
        thumbnail: true,
        instructor: true,
        ratingAndReviews: true,
        studentsenrolled: true,
      },
    )
      .populate("instructor")
      .exec();

    return res.status(200).josn({
      success: true,
      message: " data for all course fetch successfully ",
      data: allCourse,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "cannot fetch course data ",
    });
  }
};


exports.getCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.body;

    let courseDetails = await Course.findById(courseId)
      .populate({
        path: "instructor",
        populate: {
          path: "additionalDetails",
        },
      })
      .populate("category")
      // .populate("ratingAndreviews")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })
      .exec();

    // Validation
    if (!courseDetails) {
      return res.status(404).json({
        success: false,
        message: `Could not find the Course with ${courseId}`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course details fetched successfully",
      data: courseDetails,
    });

  } catch (error) {
    console.log("GET COURSE DETAILS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};


exports.getFullCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user.id;
    const courseDetails = await Course.findOne({
      _id: courseId,
    })
      .populate({
        path: "instructor",
        populate: {
          path: "additionalDetails",
        },
      })
      .populate("category")
      .populate("ratingAndreviews")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })
      .exec();

    let courseProgressCount = await CourseProgress.findOne({
      courseId: courseId,
      userId: userId,
    });

    if (!courseDetails) {
      return res.status(404).json({
        success: false,
        message: "course not found with this id",
      });
    }

    let totalDurationInSeconds = 0;
    courseDetails.courseContent.forEach((content) => {
      content.subSection.forEach((subSection) => {
        const timeDurationInSeconds = parseInt(subSection.timeDuration);
        totalDurationInSeconds += timeDurationInSeconds;
      });
    });

    const totalDuration = convertSecondsToDuration(totalDurationInSeconds);

    return res.status(200).json({
      success: true,
      data: {
        courseDetails,
        totalDuration,
        completedVideos: courseProgressCount?.completedVideos
          ? courseProgressCount?.completedVideos
          : [],
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// exports.getInstructorCourses = async (req, res) => {
//   try {
//     // get the isntructor id from the authentication user or requrest body
//     const instructorId = req.user.id;

//     // find all courses belonging to the instructor
//     const instructorCourse = await Course.find({
//       instructor: instructorId,
//     }).sort({ createdAt: -1 });

//     // return the instructors course
//     res.status(200).json({
//       success: true,
//       data: instructorCourse,
//     });
//   } catch (error) {
//     console.log(error);
//     res.status(500).json({
//       success: false,
//       message: "failed to retrived instructor course ",
//       error: error.message,
//     });
//   }
// };



exports.getInstructorCourses = async (req, res) => {
  try {
    const instructorId = req.user.id;

    const instructorCourse = await Course.find({
      instructor: instructorId,
    })
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: instructorCourse,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "failed to retrieve instructor course",
      error: error.message,
    });
  }
};


//dfdf


exports.deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "course not found",
      });
    }

    // only the instructor who created the course can delete it
    // Check whether the user is authenticated
if (!req.user) {
  return res.status(401).json({
    success: false,
    message: "User is not authenticated",
  });
}

// Get user ID safely
const userId = req.user.id || req.user._id;

if (!userId) {
  return res.status(401).json({
    success: false,
    message: "User ID not found in token",
  });
}

// Check course ownership
if (course.instructor.toString() !== userId.toString()) {
  return res.status(403).json({
    success: false,
    message: "You can delete only your own course",
  });
}
    // unenroll students
    for (const studentId of course.studentsEnrolled) {
      await User.findByIdAndUpdate(studentId, {
        $pull: { courses: courseId },
      });
    }

    // delete sections and subsections
    for (const sectionId of course.courseContent) {
      const section = await Section.findById(sectionId);
      if (section) {
        for (const subSectionId of section.subSection) {
          await SubSection.findByIdAndDelete(subSectionId);
        }
      }
      await Section.findByIdAndDelete(sectionId);
    }

    // remove course from the instructor's list
    await User.findByIdAndUpdate(course.instructor, {
      $pull: { courses: courseId },
    });

    // remove course from its category
    await Category.findByIdAndUpdate(course.category, {
      $pull: { courses: courseId },
    });

    await Course.findByIdAndDelete(courseId);

    return res.status(200).json({
      success: true,
      message: "course deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "server error",
      error: error.message,
    });
  }
};



// exports.getCategoryPageDetails = async (req, res) => {
//   try {
//     const { categoryId } = req.body;

//     const selectedCategory = await Category.findById(categoryId)
//       .populate("courses")
//       .exec();

//     res.status(200).json({
//       success: true,
//       data: selectedCategory,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };



// exports.getCategoryPageDetails = async (req, res) => {
//   try {
//     const { categoryId } = req.body;

//     // must match the field name in models/course.js (ratingAndReviews vs ratingAndreviews)
//     const RATING_PATH = "ratingAndReviews";

//     const selectedCategory = await Category.findById(categoryId)
//       .populate({
//         path: "courses",
//         match: { status: "Published" },
//         populate: [{ path: "instructor" }, { path: RATING_PATH }],
//       })
//       .exec();

//     if (!selectedCategory) {
//       return res.status(404).json({
//         success: false,
//         message: "Category not found",
//       });
//     }

//     // a different (random) category
//     const others = await Category.find({ _id: { $ne: categoryId } });
//     let differentCategory = null;
//     if (others.length > 0) {
//       const randomId = others[Math.floor(Math.random() * others.length)]._id;
//       differentCategory = await Category.findById(randomId)
//         .populate({
//           path: "courses",
//           match: { status: "Published" },
//           populate: [{ path: "instructor" }, { path: RATING_PATH }],
//         })
//         .exec();
//     }

//     // top-selling courses across all categories
//     const allCategories = await Category.find()
//       .populate({
//         path: "courses",
//         match: { status: "Published" },
//         populate: [{ path: "instructor" }, { path: RATING_PATH }],
//       })
//       .exec();

//     const mostSellingCourses = allCategories
//       .flatMap((c) => c.courses)
//       .sort(
//         (a, b) =>
//           (b.studentsEnrolled?.length || 0) - (a.studentsEnrolled?.length || 0)
//       )
//       .slice(0, 10);

//     return res.status(200).json({
//       success: true,
//       data: { selectedCategory, differentCategory, mostSellingCourses },
//     });
//   } catch (error) {
//     console.log(error);
//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };


exports.getCategoryPageDetails = async (req, res) => {
  try {
    const { categoryId } = req.body;
 
    // Field name must match your Course model. Your DB shows "ratingAndreviews" (small r).
    const RATING_PATH = "ratingAndreviews";
 
    // 1. Selected category with its published courses
    const selectedCategory = await Category.findById(categoryId)
      .populate({
        path: "courses",
        match: { status: "Published" },
        populate: [{ path: "instructor" }, { path: RATING_PATH }],
      })
      .exec();
 
    if (!selectedCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }
    
    console.log("COURSES Arrray " , selectedCategory.courses);

 
    // 2. A different (random) category
    const others = await Category.find({ _id: { $ne: categoryId } });
    let differentCategory = null;
    if (others.length > 0) {
      const randomId = others[Math.floor(Math.random() * others.length)]._id;
      differentCategory = await Category.findById(randomId)
        .populate({
          path: "courses",
          match: { status: "Published" },
          populate: [{ path: "instructor" }, { path: RATING_PATH }],
        })
        .exec();
    }
 
    // 3. Top-selling courses across all categories
    const allCategories = await Category.find()
      .populate({
        path: "courses",
        match: { status: "Published" },
        populate: [{ path: "instructor" }, { path: RATING_PATH }],
      })
      .exec();
 
    const mostSellingCourses = allCategories
      .flatMap((c) => c.courses)
      .sort(
        (a, b) =>
          (b.studentsEnrolled?.length || 0) - (a.studentsEnrolled?.length || 0)
      )
      .slice(0, 10);
 
    return res.status(200).json({
      success: true,
      data: { selectedCategory, differentCategory, mostSellingCourses },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getUserEnrolledCourses } from "../../../services/operation/profileAPI";
import ProgressBar from "@ramonak/react-progress-bar";
import { FaBookOpen, FaClock, FaGraduationCap } from "react-icons/fa";
import { MdPlayCircleFilled } from "react-icons/md";
import { useNavigate } from "react-router-dom";

const EnrolledCourses = () => {
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth);

  const [enrolledCourses, setEnrolledCourses] = useState(null);

  const getEnrolledCourses = async () => {
    try {
      const response = await getUserEnrolledCourses(token);
      setEnrolledCourses(response);
      console.log("Enrolled Courses => ", response);
    } catch (error) {
      console.log("Unable to Fetch Enrolled Courses", error);
      setEnrolledCourses([]);
    }
  };

  useEffect(() => {
    if (token) {
      getEnrolledCourses();
    }
  }, [token]);

  return (
    <div className=" w-full bg-gray-900 px-4 py-[80px] text-white sm:px-8">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-yellow-500 p-3 text-gray-900">
            <FaGraduationCap size={25} />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white">My Learning</h1>
            <p className="mt-1 text-sm text-gray-300">
              Continue your learning journey and track your progress.
            </p>
          </div>
        </div>
      </div>

      {/* Loading */}
      {!enrolledCourses ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-600 border-t-yellow-50"></div>
            <p className="text-gray-200">Loading your courses...</p>
          </div>
        </div>
      ) : !enrolledCourses.length ? (
        /* Empty State */
        <div className="flex  flex-col items-center justify-center rounded-2xl border border-gray-700 bg-gray-800 px-5 text-center">
          <FaBookOpen size={55} className="mb-5 text-gray-400" />

          <h2 className="mb-2 text-2xl font-semibold">No Courses Yet!</h2>

          <p className="max-w-md text-gray-300">
            You haven't enrolled in any course yet. Explore our courses and
            start learning today.
          </p>
        </div>
      ) : (
        <>
          {/* Course Stats */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-700 bg-richblack-800 p-5">
              <div className="flex items-center gap-3">
                <FaBookOpen className="text-2xl text-yellow-50" />
                <div>
                  <p className="text-sm text-richblack-300">
                    Total Enrolled Courses
                  </p>
                  <h2 className="text-2xl font-bold">
                    {enrolledCourses.length}
                  </h2>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-richblack-700 bg-richblack-800 p-5">
              <div className="flex items-center gap-3">
                <FaGraduationCap className="text-2xl text-yellow-50" />
                <div>
                  <p className="text-sm text-richblack-300">Learning Status</p>
                  <h2 className="text-2xl font-bold">In Progress</h2>
                </div>
              </div>
            </div>
          </div>

          {/* Section Heading */}
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Your Courses</h2>
            <span className="rounded-full bg-richblack-700 px-3 py-1 text-sm text-yellow-50">
              {enrolledCourses.length} Courses
            </span>
          </div>

          {/* Course Cards */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {enrolledCourses.map((course, index) => {
              const progress = Math.min(
                100,
                Math.max(0, Number(course.progressPercentage) || 0),
              );

              return (
                <div
                  key={course._id || index}
                  className="group overflow-hidden rounded-2xl border border-gray-700 bg-gray-800 transition-all duration-300 hover:-translate-y-1 hover:border-yellow-50/50 hover:shadow-xl "
                >
                  {/* Thumbnail */}
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={course.thumbnail}
                      alt={course.courseName}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent"></div>

                    <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-gray-900/80 px-3 py-1.5 text-xs font-medium text-yellow-50">
                      <FaBookOpen />
                      Enrolled
                    </div>
                  </div>

                  {/* Course Details */}
                  <div className="p-5">
                    <h3 className="mb-2 text-xl font-bold transition-colors group-hover:text-yellow-50">
                      {course.courseName}
                    </h3>

                    <p className="mb-5 line-clamp-2 text-sm leading-6 text-gray-300">
                      {course.courseDescription}
                    </p>

                    {/* Duration */}
                    <div className="mb-5 flex items-center gap-2 text-sm text-gray-200">
                      <FaClock className="text-yellow-50" />
                      <span>Duration:</span>
                      <span className="font-medium text-white">
                        {course.totalDuration || "Not available"}
                      </span>
                    </div>

                    {/* Progress */}
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-200">
                        Course Progress
                      </span>

                      <span className="font-semibold text-yellow-50">
                        {progress}%
                      </span>
                    </div>

                    <ProgressBar
                      completed={progress}
                      height="9px"
                      bgColor="#FFD60A"
                      baseBgColor="#424854"
                      isLabelVisible={false}
                      borderRadius="10px"
                      animateOnRender
                    />

                    {/* Footer */}
                    <div className="mt-5 flex items-center justify-between border-t border-gray-700 pt-4">
                      <span className="text-xs text-gray-300 font-bold">
                        {progress === 100
                          ? "Course Completed"
                          : "Keep Learning"}
                      </span>

                      <button
                        className="flex items-center gap-2 rounded-lg bg-gray-600 px-4 py-2 text-sm font-semibold text-gray-900 transition-all hover:bg-yellow-100"
                        // onClick={() => console.log("Continue Course:", course._id)}
                        // onClick={() => {
                        //   const courseId = course?._id;
                        //   const sectionId = course?.courseContent?.[0]?._id;
                        //   const subSectionId =
                        //     course?.courseContent?.[0]?.subSection?.[0]?._id;

                        //   console.log("Course ID:", courseId);
                        //   console.log("Section ID:", sectionId);
                        //   console.log("SubSection ID:", subSectionId);

                        //   if (!courseId || !sectionId || !subSectionId) {
                        //     console.log("Course or lecture IDs are missing");
                        //     return;
                        //   }

                        //   navigate(
                        //     `/view-course/${course?._id}/section/${course.courseContent?.[0]?._id}/sub-section/${course.courseContent?.[0]?.subSection?.[0]?._id}`,
                        //   );
                        // }}

                        onClick={() => {
                          const courseId = course?._id;

                          // Find the first section containing at least one lecture
                          const section = course?.courseContent?.find(
                            (item) => item?.subSection?.length > 0,
                          );

                          const sectionId = section?._id;

                          const subSectionId = section?.subSection?.[0]?._id;

                          console.log("Course Name:", course?.courseName);
                          console.log("Course ID:", courseId);
                          console.log("Section ID:", sectionId);
                          console.log("SubSection ID:", subSectionId);

                          if (!courseId || !sectionId || !subSectionId) {
                            console.error(
                              "No valid lecture found for this course",
                            );

                            console.log(
                              "Full Course Content:",
                              JSON.stringify(course?.courseContent, null, 2),
                            );

                            return;
                          }

                          // navigate(
                          //   `/view-course/${courseId}/section/${sectionId}/sub-section/${subSectionId}`,
                          // );
                           navigate(
                          `/view-course/${course?._id}/section/${course.courseContent?.[0]?._id}/sub-section/${course.courseContent?.[0]?.subSection?.[0]?._id}`
                        )
                        console.log("Generated URL:", 
                        `/view-course/${course?._id}/section/${course.courseContent?.[0]?._id}/sub-section/${course.courseContent?.[0]?.subSection?.[0]?._id}`
                        );
                        }}
                      >
                        <MdPlayCircleFilled size={19} color="red" />
                        Continue
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default EnrolledCourses;

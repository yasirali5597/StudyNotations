import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Outlet, useParams } from "react-router-dom"

import CourseReviewModal from "../components/core/ViewCourse/CourseReviewModal"
import VideoDetailsSidebar from "../components/core/ViewCourse/VideoDetailsSideBar"
import { getFullDetailsOfCourse } from "../services/operation/courseDetailsAPI"
import {
  setCompletedLectures,
  setCourseSectionData,
  setEntireCourseData,
  setTotalNoOfLectures,
} from "../slice/viewCourseSlice"

export default function ViewCourse() {
  const { courseId } = useParams()
  const { token } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const [reviewModal, setReviewModal] = useState(false)

  useEffect(() => {
    ;(async () => {
      const courseData = await getFullDetailsOfCourse(courseId, token)
      // console.log("Course Data here... ", courseData.courseDetails)
      dispatch(setCourseSectionData(courseData.courseDetails.courseContent))
      dispatch(setEntireCourseData(courseData.courseDetails))
      dispatch(setCompletedLectures(courseData.completedVideos))
      let lectures = 0
      courseData?.courseDetails?.courseContent?.forEach((sec) => {
        lectures += sec.subSection.length
      })
      dispatch(setTotalNoOfLectures(lectures))
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <div className="relative flex min-h-[calc(100vh-3.5rem)]">
        <VideoDetailsSidebar setReviewModal={setReviewModal} />
        <div className="h-[calc(100vh-3.5rem)] flex-1 overflow-auto">
          <div className="mx-6">
            <Outlet />
          </div>
        </div>
      </div>
      {reviewModal && <CourseReviewModal setReviewModal={setReviewModal} />}
    </>
  )
}






// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { Outlet, useParams } from "react-router-dom";

// import CourseReviewModal from "../components/core/ViewCourse/CourseReviewModal";
// import VideoDetailsSidebar from "../components/core/ViewCourse/VideoDetailsSideBar";

// import { getFullDetailsOfCourse } from "../services/operation/courseDetailsAPI";

// import {
//   setCompletedLectures,
//   setCourseSectionData,
//   setEntireCourseData,
//   setTotalNoOfLectures,
// } from "../slice/viewCourseSlice";

// export default function ViewCourse() {
//   const { courseId } = useParams();

//   const { token } = useSelector((state) => state.auth);

//   const dispatch = useDispatch();

//   const [reviewModal, setReviewModal] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     let isMounted = true;

//     const fetchCourseDetails = async () => {
//       if (!courseId || !token) {
//         setLoading(false);
//         setError("Course ID or authentication token is missing.");
//         return;
//       }

//       try {
//         setLoading(true);
//         setError("");

//         console.log("Fetching Course ID:", courseId);

//         const courseData = await getFullDetailsOfCourse(
//           courseId,
//           token
//         );

//         console.log("Full Course Data:", courseData);

//         if (!courseData?.courseDetails) {
//           throw new Error("Course details not found in API response.");
//         }

//         if (!isMounted) return;

//         const courseContent =
//           courseData.courseDetails.courseContent || [];

//         let totalLectures = 0;

//         courseContent.forEach((section) => {
//           totalLectures += section.subSection?.length || 0;
//         });

//         dispatch(setCourseSectionData(courseContent));

//         dispatch(setEntireCourseData(courseData.courseDetails));

//         dispatch(
//           setCompletedLectures(courseData.completedVideos || [])
//         );

//         dispatch(setTotalNoOfLectures(totalLectures));

//       } catch (err) {
//         console.error("Course Fetch Error:", err);

//         if (isMounted) {
//           setError(
//             err.response?.data?.message ||
//             err.message ||
//             "Unable to fetch course details."
//           );
//         }
//       } finally {
//         if (isMounted) {
//           setLoading(false);
//         }
//       }
//     };

//     fetchCourseDetails();

//     return () => {
//       isMounted = false;
//     };
//   }, [courseId, token, dispatch]);

//   if (loading) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-richblack-900 text-white">
//         Loading Course Details...
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-richblack-900 text-white">
//         <h2 className="text-2xl font-bold text-red-400">
//           Unable to Load Course
//         </h2>
//         <p>{error}</p>
//         <p className="text-sm text-gray-400">
//           Check the browser console and Network tab for details.
//         </p>
//       </div>
//     );
//   }

//   return (
//     <>
//       <div className="relative flex min-h-[calc(100vh-3.5rem)]">
//         <VideoDetailsSidebar
//           setReviewModal={setReviewModal}
//         />

//         <div className="h-[calc(100vh-3.5rem)] flex-1 overflow-auto">
//           <div className="mx-6">
//             <Outlet />
//           </div>
//         </div>
//       </div>

//       {reviewModal && (
//         <CourseReviewModal
//           setReviewModal={setReviewModal}
//         />
//       )}
//     </>
//   );
// }

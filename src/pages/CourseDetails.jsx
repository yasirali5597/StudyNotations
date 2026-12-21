
import React, { useEffect, useState } from "react";
import { BiInfoCircle } from "react-icons/bi";
import { HiOutlineGlobeAlt } from "react-icons/hi";
import ReactMarkdown from "react-markdown";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

// Components
import ConfirmationModal from "../components/comman/ConfirmationModal";
import Footer from "../components/comman/Footer";
import RatingStars from "../components/comman/RatingStars";
import CourseDetailsCard from "../components/core/Course/CourseDetailsCard";

// Services
import { formatDate } from "../services/formatData";
import { fetchCourseDetails } from "../services/operation/courseDetailsAPI";
import { buyCourse } from "../services/operation/studentFeatureAPI.";

// Utilities
import GetAvgRating from "../utils/avgRating";
import Error from "./Error";


function CourseDetails() {

  // Redux State
  const { user } = useSelector((state) => state.profile);
  const { token } = useSelector((state) => state.auth);
  const { paymentLoading } = useSelector((state) => state.course);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Get Course ID from URL
  const { courseId } = useParams();


  // Local States
  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmationModal, setConfirmationModal] = useState(false);
  const [isActive, setIsActive] = useState([]);


  // Fetch Course Details
  useEffect(() => {

    let isMounted = true;

    const getCourseDetails = async () => {

      try {
        setIsLoading(true);

        if (!courseId) {
          throw new Error("Course ID is missing from URL");
        }

        const res = await fetchCourseDetails(courseId);

        console.log("FULL COURSE API RESPONSE:", res);
        console.log("COURSE DATA:", res?.data);

        if (isMounted) {
          setResponse(res);
        }

      } catch (error) {

        console.log("COURSE DETAILS ERROR:", error);

        if (isMounted) {
          setResponse({
            success: false,
            message: error.message,
          });
        }

      } finally {

        if (isMounted) {
          setIsLoading(false);
        }

      }
    };

    getCourseDetails();

    return () => {
      isMounted = false;
    };

  }, [courseId]);


  // Loading Condition
  if (isLoading) {
    return (
      <div className="grid min-h-[calc(100vh-3.5rem)] place-items-center">
        <div className="spinner"></div>
      </div>
    );
  }


  // API Error Condition
  if (!response || !response.success || !response.data) {
    console.log("COURSE FETCH FAILED:", response);
    return <Error />;
  }


  // Course Information
  const course = response.data;

  const {
    _id: course_id,
    courseName,
    courseDescription,
    thumbnail,
    price,
    whatYouWillLearn,
    courseContent = [],
    instructor,
    studentsEnrolled = [],
    createdAt,
    totalDuration,
  } = course;


  // Optional Fields
  const ratingAndReviews =
    course.ratingAndReviews ||
    course.ratingAndreviews ||
    [];

  const instructorDetails = instructor || {};

  const {
    firstName = "Instructor",
    lastName = "",
    image,
    additionalDetails,
  } = instructorDetails;


  // Calculate Average Rating
  const avgReviewCount = GetAvgRating(ratingAndReviews);


  // Calculate Total Lectures
  const totalNoOfLectures = courseContent.reduce(
    (total, section) => {
      return total + (section.subSection?.length || 0);
    },
    0
  );


  // Buy Course Function
  const handleBuyCourse = () => {

    if (token) {
      buyCourse(
        token,
        [course_id],
        user,
        navigate,
        dispatch
      );

      return;
    }

    setConfirmationModal({
      text1: "You are not logged in!",
      text2: "Please login to Purchase Course.",
      btn1Text: "Login",
      btn2Text: "Cancel",

      btn1Handler: () => navigate("/login"),
      btn2Handler: () => setConfirmationModal(null),
    });

  };


  // Payment Loading
  if (paymentLoading) {
    return (
      <div className="grid min-h-[calc(100vh-3.5rem)] place-items-center">
        <div className="spinner"></div>
      </div>
    );
  }


  return (
    <>

      {/* ================= Hero Section ================= */}

      <div className="relative w-full bg-gray-800 ">

        <div className="mx-auto box-content px-4 lg:w-[1360px] 2xl:relative">

          <div className="mx-auto grid min-h-[450px] max-w-maxContentTab justify-items-center py-8 lg:mx-0 lg:justify-items-start lg:py-0 xl:max-w-[810px]">


            {/* Mobile Thumbnail */}

            <div className="relative block max-h-[30rem] lg:hidden">

              <div className="absolute bottom-0 left-0 h-full w-full shadow-[#161D29_0px_-64px_36px_-28px_inset]"></div>

              <img
                src={thumbnail}
                alt="Course thumbnail"
                className="aspect-auto w-full"
              />

            </div>


            {/* Course Information */}

            <div className="z-30 my-5 flex flex-col justify-center gap-4 py-5 text-lg text-gray-100">

              <div>
                <p className="text-4xl font-bold text-gray-100 sm:text-[42px]">
                  {courseName}
                </p>
              </div>

              <p className="text-gray-200">
                {courseDescription}
              </p>


              {/* Ratings */}

              <div className="text-md flex flex-wrap items-center gap-2">

                <span className="text-yellow-400">
                  {avgReviewCount}
                </span>

                <RatingStars
                  Review_Count={avgReviewCount}
                  Star_Size={24}
                  color="text-yellow-400"
                />

                <span>
                  ({ratingAndReviews.length} reviews)
                </span>

                <span>
                  {studentsEnrolled.length} students enrolled
                </span>

              </div>


              {/* Instructor Name */}

              <div>
                <p>
                  Created By {firstName} {lastName}
                </p>
              </div>


              {/* Course Date and Language */}

              <div className="flex flex-wrap gap-5 text-lg">

                <p className="flex items-center gap-2">
                  <BiInfoCircle />
                  Created at {createdAt ? formatDate(createdAt) : "N/A"}
                </p>

                <p className="flex items-center gap-2">
                  <HiOutlineGlobeAlt />
                  English
                </p>

              </div>

            </div>


            {/* Mobile Purchase Card */}
1
            {/* <div className="flex  flex-col gap-4 border-y border-y-gray-500 py-4 ">

              <p className="space-x-3 pb-4  text-3xl font-semibold text-emerald-500">
                Rs. {price}
              </p>

              <button
                className="border border-gray-400 bg-yellow-400 py-2 px-12 text-lg font-semibold text-gray-900 hover:bg-yellow-500"
                onClick={handleBuyCourse}
              >
                Buy Now
              </button>

              <button className="border border-gray-400 bg-yellow-400 py-2 px-12 text-lg font-semibold text-gray-900 hover:bg-yellow-700">
                Add to Cart
              </button>

            </div> */}

          </div>


          {/* Desktop Course Card */}

          <div className="right-[1rem] top-[60px] mx-auto hidden min-h-[600px] w-1/3 max-w-[410px] translate-y-24 md:translate-y-0 lg:absolute lg:block">

            <CourseDetailsCard
              course={course}
              setConfirmationModal={setConfirmationModal}
              handleBuyCourse={handleBuyCourse}
            />

          </div>

        </div>

      </div>


      {/* ================= Course Details Body ================= */}

      <div className=" sm:ml-24  flex w-full justify-between gap-8 px-4 text-start">

  {/* Left Side - Course Details */}
  <div className="w-2/3">

    {/* What You Will Learn */}
    <div className="my-8  border-gray-500 p-8 text-white">

      <h1 className="mb-3 text-3xl font-semibold">
        What you'll learn
      </h1>

      <ol className="list-decimal space-y-2 pl-5">
        <li>Introduction in Python and Python 3</li>
        <li>Understand data types, loops and functions</li>
        <li>Learn object-oriented programming in Python</li>
        <li>Know how to read and parse JSON and XML files</li>
      </ol>

    </div>

    {/* Course Content */}
    <div className="text-white">

      <div className="flex flex-col gap-3">

        <p className="text-[28px] font-semibold">
          Course Content
        </p>

        <div className="flex flex-wrap justify-between gap-2">

          <div className="flex gap-2">
            <span>{courseContent.length} section(s)</span>
            <span>{totalNoOfLectures} lecture(s)</span>
            <span>{totalDuration || "Duration not available"}</span>
          </div>

          <button
            className="text-yellow-400"
            onClick={() => setIsActive([])}
          >
            Collapse all sections
          </button>

        </div>

      </div>

      {/* Author Details */}
      <div className="mb-12 py-4">

        <p className="text-[28px] font-semibold">
          Author
        </p>

        <div className="flex items-center gap-4 py-4">
          <img
            src={image || `https://api.dicebear.com/5.x/initials/svg?seed=${firstName} ${lastName}`}
            alt="Author"
            className="h-14 w-14 rounded-full object-cover"
          />

          <p className="text-lg">
            {firstName} {lastName}
          </p>
        </div>

        <p className="text-gray-500 line-clamp-2">
          {additionalDetails?.about || "I will be your lead trainer in this course within no time I will help you to understandthe subject in an easy manner. I have a huge experience in online training and recording video let get started"}
        </p>

      </div>

    </div>

  </div>

  {/* Right Side */}
  <div className="w-1/3"> 
    {/* Add your right-side content here */}
  </div>

</div>


      {/* ================= Footer ================= */}

      <Footer />


      {/* ================= Confirmation Modal ================= */}

      {confirmationModal && (
        <ConfirmationModal
          modalData={confirmationModal}
        />
      )}


    </>










  );
}

export default CourseDetails;

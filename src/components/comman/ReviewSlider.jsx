
import React, { useEffect, useState } from "react";
import ReactStars from "react-rating-stars-component";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/pagination";
// import "../../App.css";

import { FaStar } from "react-icons/fa";
import { Autoplay, FreeMode, Pagination } from "swiper/modules";

import { apiConnector } from "../../services/apiconnector";
import { ratingsEndpoints } from "../../services/apis";

function ReviewSlider() {
  const [reviews, setReviews] = useState([]);
  const truncateWords = 15;

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const { data } = await apiConnector(
          "GET",
          ratingsEndpoints.REVIEWS_DETAILS_API
        );

        if (data?.success) {
          setReviews(data?.data || []);
        }
      } catch (error) {
        console.error("Error fetching reviews:", error);
      }
    };

    fetchReviews();
  }, []);

  return (
      <div className="w-full text-white overflow-hidden">
      <div className="my-[50px] w-full max-w-maxContentTab lg:max-w-maxContent mx-auto px-4">

        <Swiper
          slidesPerView={1}
          spaceBetween={20}
          loop={reviews.length > 4}
          freeMode={true}
          autoplay={{
            delay: 2500,
            disableOnInteraction: false,
          }}
          breakpoints={{
            640: {
              slidesPerView: 2,
            },
            1024: {
              slidesPerView: 3,
            },
            1280: {
              slidesPerView: 4,
            },
          }}
          modules={[FreeMode, Pagination, Autoplay]}
          className="w-full"
        >
          {reviews.map((review, i) => (
            <SwiperSlide key={review?._id || i}>
              <div className="flex flex-col gap-3 bg-gray-800 p-3 text-[14px] text-gray-200 h-full">

                <div className="flex items-center gap-4">
                  <img
                    src={
                      review?.user?.image ||
                      `https://api.dicebear.com/5.x/initials/svg?seed=${review?.user?.firstName || "User"}`
                    }
                    alt="User"
                    className="h-9 w-9 rounded-full object-cover"
                  />

                  <div className="flex flex-col min-w-0">
                    <h1 className="font-semibold text-gray-100">
                      {review?.user?.firstName} {review?.user?.lastName}
                    </h1>

                    <h2 className="text-[12px] font-medium text-gray-500">
                      {review?.course?.courseName}
                    </h2>
                  </div>
                </div>

                <p className="font-medium text-gray-200">
                  {review?.review?.split(" ").length > truncateWords
                    ? `${review.review.split(" ").slice(0, truncateWords).join(" ")}...`
                    : review?.review}
                </p>

                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-yellow-100">
                    {Number(review?.rating || 0).toFixed(1)}
                  </h3>

                  <ReactStars 
                    count={5}
                    value={Number(review?.rating || 0)}
                    size={20}
                    edit={false}
                    activeColor="#ffd700"
                    emptyIcon={<FaStar />}
                    fullIcon={<FaStar />}
                  />
                </div>

              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
    
  );
}

export default ReviewSlider;

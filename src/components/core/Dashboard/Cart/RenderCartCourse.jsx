import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {GiNinjaStar} from "react-icons/gi"
import {RiDeleteBin6Line} from "react-icons/ri"
import { removeFromCart } from '../../../../slice/cartSlice'
import ReactStars from "react-rating-stars-component";
import IconBtn from '../../../comman/IconsBtn';



const RenderCartCourses = () => {

    const {cart} = useSelector((state) => state.cart);
    const dispatch = useDispatch();


  return (
    <div>
    {
        cart.map((course, index) => (
            <div key={index} className=" bg-gray-700 rounded-lg p-3 text-white mb-5 ">
                {/* <div className="flex items-center gap-4"> */}
                <div>
                    <img src={course?.thumbnail} />
                    <div className="flex flex-col gap-2 p-4">
                        <p>{course?.courseName}</p>
                        <p>{course?.category?.name}</p>
                        <div>
                            <span>4.8</span>
                            <ReactStars
                                count={5}
                                size={20}
                                edit={false}
                                activeColor="#ffd700"
                                emtpyIcon={<GiNinjaStar />}
                                fullIcon={<GiNinjaStar />}
                            /> 

                            <span>{course?.ratingAndReviews?.length} Ratings</span>

                        </div>
                    </div>
                </div>

                <div className="flex items-start justify-between gap-4 p-4 rounded-lg hover:bg-gray-500">
                    <button
                    onClick={() => dispatch(removeFromCart(course._id))}
                    className="flex items-center gap-2 text-red-500 hover:text-red-700 font-bold "
                    >
                        <RiDeleteBin6Line/>
                        <span>Remove</span>
                    </button>

                    <p className="text-xl font-bold text-gray-900 ">Rs {course?.price} </p>
                </div>
            </div>
        ))
    }
      
    </div>
  )
}

export default RenderCartCourses

import React from "react";
import { useSelector, useDispatch } from "react-redux";
import IconBtn from "../../../comman/IconsBtn";
import { buyCourse } from "../../../../services/operation/studentFeatureAPI.";
import { useNavigate } from "react-router-dom";

const RenderTotalAmount = () => {
  const { total, cart } = useSelector((state) => state.cart);
  const { token } = useSelector((state) => state.auth);
  const { user } = useSelector((state) => state.profile);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleBuyCourse = () => {
    const courses = cart.map((course) => course._id);
    console.log("Bought these course:", courses);
    //TODO: API integrate -> payment gateway tak leke jaegi
    buyCourse(token, courses, user, navigate, dispatch);
  };
  return (
    <div className="min-w-[280px] p-6 rounded-md border-[1px] border-gray-400  bg-gray-800">
      <p className="p-6 rounded-md border-[1px] bg-white text-gray-900 font-semibold mb-3">
        Total:
      </p>
      <p className="p-6 rounded-md border-[1px] border-gray-400  bg-gray-800 bg-white text-gray-900 font-semibold mb-4">
        Rs {total}
      </p>

      <IconBtn
        text="Buy Now"
        onclick={handleBuyCourse}
        customClasses={"w-full justify-center"}
      />
    </div>
  );
};

export default RenderTotalAmount;

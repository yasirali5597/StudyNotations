import React from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Navbar from "./components/comman/Navbar";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import OpenRoute from "./components/core/Auth/OpenRoute";
import ForgotPassword from "./pages/ForgotPassword";
import UpdatePassword from "./pages/UpdatePassword";
import VerifyEmail from "./pages/VerifyEmail";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Dashboard from "./pages/Dashboard";
import MyProfile from "./components/core/Dashboard/MyProfile";
import PrivateRoute from "./components/core/Auth/PrivateRoute";
import Error from "./pages/Error";
import { Toaster } from "react-hot-toast";
import Settings from "./components/core/Dashboard/Settings";
import { useSelector } from "react-redux";
import { ACCOUNT_TYPE } from "./utils/constants";
import Cart from "./components/core/Dashboard/Cart";
import EnrolledCourses from "./components/core/Dashboard/EnrolledCourses";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
// import { Link } from "react-router-dom";
import AddCourse from "../src/components/core/Dashboard/AddCourse/index";
import Catalog from "./pages/Catalog";
import Instructor from "./components/core/Dashboard/AddCourse/InstructorDashboard/Instructor";
import MyCourses from "./components/core/Dashboard/MyCourses";
import EditCourse from "./components/core/Dashboard/EditCourse";
import CourseDetails from "./pages/CourseDetails";
import ViewCourse from "../src/pages/ViewCourse";
import VideoDetails from "../src/components/core/ViewCourse/VideoDetails"

const App = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { User } = useSelector((state) => state.profile);

  return (
    <div className="w-screen min-h-screen bg-black    flex flex-col font-inter">
      <Navbar />
      <Toaster position="top-center" />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="catalog/:catalogName" element={<Catalog />} />

        <Route path="courses/:courseId" element={<CourseDetails />} />

        <Route
          path="signup"
          element={
            <OpenRoute>
              <Signup />
            </OpenRoute>
          }
        />

        <Route
          path="login"
          element={
            <OpenRoute>
              <Login />
            </OpenRoute>
          }
        />

        <Route
          path="forgot-password"
          element={
            <OpenRoute>
              <ForgotPassword />
            </OpenRoute>
          }
        />
        <Route
          path="verify-email"
          element={
            <OpenRoute>
              <VerifyEmail />
            </OpenRoute>
          }
        />

        <Route
          path="update-password/:id"
          element={
            <OpenRoute>
              <UpdatePassword />
            </OpenRoute>
          }
        />

        <Route
          path="about"
          element={
            // <OpenRoute>
              <About />
            // </OpenRoute>
          }
        />

        <Route
          path="contact"
          element={
            // <OpenRoute>
            <Contact />
            // </OpenRoute>
          }
        />

        <Route
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        >
          <Route path="dashboard/my-profile" element={<MyProfile />} />
          <Route path="dashboard/settings" element={<Settings />} />
          {/* <Route path="dashboard/enrolled-courses" element={<EnrolledCourses/>}/> */}
          <Route path="dashboard/cart" element={<Cart />} />
          {/* <Route path="dashboard/add-course" element={<AddCourse/>}/> */}

          {User?.accountType === ACCOUNT_TYPE.Student && (
            <>
              <Route path="dashboard/cart" element={<Cart />} />

              <Route
                path="dashboard/enrolled-courses"
                element={<EnrolledCourses />}
              />
            </>
          )}

          {/* {
            User?.ACCOUNT_TYPE === ACCOUNT_TYPE.Instructor && (
              <>
                <Route path="dashboard/add-course" element={<AddCourse/> }/>
              </>

            )
          } */}

          {User?.accountType === ACCOUNT_TYPE.Instructor && (
            <>
              <Route path="dashboard/instructor" element={<Instructor />} />
              <Route path="dashboard/add-course" element={<AddCourse />} />
              <Route path="dashboard/my-courses" element={<MyCourses />} />
              <Route
                path="dashboard/edit-course/:courseId"
                element={<EditCourse />}
              />
            </>
          )}
        </Route>

        {/* <Route
          element={
            <PrivateRoute>
              <ViewCourse />
            </PrivateRoute>
          }
        ></Route>

        
        {
          User?.accountType === ACCOUNT_TYPE.STUDENT && (
            <>
              <Route
                path="view-course/:courseId/section/:sectionId/sub-section/:subSectionId"
                element={
                  <PrivateRoute>
                    <VideoDetails />
                  </PrivateRoute>
                }
              />
            </>
          )
        } */}

        <Route
          path="/view-course/:courseId/section/:sectionId/sub-section/:subSectionId"
          element={
            <PrivateRoute>
              <ViewCourse>
                <VideoDetails />
              </ViewCourse>
            </PrivateRoute>
          }
        />






        <Route path="*" element={<Error />} />
      </Routes>
    </div>
  );
};

export default App;

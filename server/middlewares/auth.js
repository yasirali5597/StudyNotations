const jwt = require("jsonwebtoken");
require("dotenv").config();

// auth
exports.auth = async (req, res, next) => {
  try {
    const token =
      req.cookies?.token ||
      req.body?.token ||
      req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "token is missing",
      });
    }

    try {
      const decode = jwt.verify(token, process.env.JWT_SECRET);
      console.log("DECODED TOKEN:", decode);
      req.user = decode;
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "token is invalid",
      });
    }
    next();
  } catch (error) {
    console.log("AUTH ERROR:", error);
    return res.status(401).json({
      success: false,
      message: "something went wrong while validating the token",
    });
  }
};

// is Student
exports.isStudent = async (req, res, next) => {
  try {
    if (req.user.accountType?.toLowerCase() !== "student") {
      return res.status(401).json({
        success: false,
        message: "this is a protected route for student only",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "User role cannot be verified, please try again",
    });
  }
};

// is Instructor
exports.isInstructor = async (req, res, next) => {
  try {
    if (req.user.accountType?.toLowerCase() !== "instructor") {
      return res.status(401).json({
        success: false,
        message: "this is a protected route for instructor only",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "User role cannot be verified, please try again",
    });
  }
};

// is Admin
exports.isAdmin = async (req, res, next) => {
  try {
    if (req.user.accountType?.toLowerCase() !== "admin") {
      return res.status(401).json({
        success: false,
        message: "this is a protected route for admin only",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "User role cannot be verified, please try again",
    });
  }
};
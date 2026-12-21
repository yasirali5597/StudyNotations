const { instance } = require("../config/razorpay")
const Course = require("../models/course")
const User = require("../models/UserSchema")
const {mailSender} = require("../utils/mailSender")
const  {courseEnrollmentEmail}  = require("../mail/templates/courseEnrollmentEmail")
const  paymentSuccessEmail  = require("../mail/templates/paymentSuccessEmail")
const courseProgress = require("../models/courseKiProgress")
const crypto = require("crypto")
const nodemailer = require("nodemailer")
const mongoose = require("mongoose")

// ---------------------------------------------------------------
// 1. Create Razorpay order
// ---------------------------------------------------------------
exports.capturePayment = async (req, res) => {
  const { courses } = req.body
  const userId = req.user.id

  if (!Array.isArray(courses) || courses.length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "Please provide Course ID" })
  }

  let total_amount = 0

  for (const course_id of courses) {
    try {
      const course = await Course.findById(course_id)

      if (!course) {
        return res
          .status(200)
          .json({ success: false, message: "Could not find the Course" })
      }

      // Safe ObjectId comparison
      // const alreadyEnrolled = course.studentsEnrolled.some(
      //   (id) => id.toString() === userId.toString()
      // )

      // if (alreadyEnrolled) {
      //   return res
      //     .status(200)
      //     .json({ success: false, message: "Student is already Enrolled" })
      // }

      total_amount += course.price
    } catch (error) {
      console.log(error)
      return res.status(500).json({ success: false, message: error.message })
    }
  }

  const options = {
    amount: total_amount * 100,
    currency: "INR",
    receipt: `receipt_${Date.now()}`, // fixed: Math.random() takes no arguments
  }

  try {
    const paymentResponse = await instance.orders.create(options)
    return res.status(200).json({ success: true, data: paymentResponse })
  } catch (error) {
    console.log(error)
    return res
      .status(500)
      .json({ success: false, message: "Could not initiate order." })
  }
}

// ---------------------------------------------------------------
// 2. Verify payment and enroll
// ---------------------------------------------------------------
exports.verifyPayment = async (req, res) => {
  const razorpay_order_id = req.body?.razorpay_order_id
  const razorpay_payment_id = req.body?.razorpay_payment_id
  const razorpay_signature = req.body?.razorpay_signature
  const courses = req.body?.courses
  const userId = req.user.id

  if (
    !razorpay_order_id ||
    !razorpay_payment_id ||
    !razorpay_signature ||
    !courses ||
    !userId
  ) {
    return res.status(200).json({ success: false, message: "Payment Failed" })
  }

  const body = razorpay_order_id + "|" + razorpay_payment_id

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_SECRET)
    .update(body.toString())
    .digest("hex")

  if (expectedSignature !== razorpay_signature) {
    return res.status(200).json({ success: false, message: "Payment Failed" })
  }

  try {
    await enrollStudents(courses, userId) // fixed: wrapped in try/catch, removed stray `res` arg
    return res.status(200).json({ success: true, message: "Payment Verified" })
  } catch (error) {
    console.error("Enrollment error:", error)
    return res
      .status(500)
      .json({ success: false, message: "Payment verified but enrollment failed" })
  }
}

// ---------------------------------------------------------------
// 3. Payment success email
// ---------------------------------------------------------------
exports.sendPaymentSuccessEmail = async (req, res) => {
  const { orderId, paymentId, amount } = req.body
  const userId = req.user.id

  if (!orderId || !paymentId || !amount || !userId) {
    return res
      .status(400)
      .json({ success: false, message: "Please provide all the details" })
  }

  try {
    const enrolledStudent = await User.findById(userId)

    if (!enrolledStudent) {
      return res
        .status(404)
        .json({ success: false, message: "Student not found" })
    }

    // await mailSender(
    //   enrolledStudent.email,
    //   "Payment Received",
    //   paymentSuccessEmail(
    //     `${enrolledStudent.firstName} ${enrolledStudent.lastName}`,
    //     amount / 100,
    //     orderId,
    //     paymentId
    //   )
    // )

    // return res
    //   .status(200)
    //   .json({ success: true, message: "Payment success email sent successfully" })

    const mailSender = async (email, title, body) => {
  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  })

  return await transporter.sendMail({
    from: "StudyNotation <no-reply@studynotation.com>",
    to: email,
    subject: title,
    html: body,
  })
}



  } catch (error) {
    console.log("Error in sending mail:", error)
    return res
      .status(500)
      .json({ success: false, message: "Could not send email" })
  }
}


// Payment verified but enrollment failed

// ---------------------------------------------------------------
// Helper: enroll student in courses
// ---------------------------------------------------------------
const enrollStudents = async (courses, userId) => {
  if (!Array.isArray(courses) || courses.length === 0 || !userId) {
    throw new Error("Please provide Course IDs and User ID")
  }

  const user = await User.findById(userId)
  if (!user) throw new Error("Student not found")

  for (const courseId of [...new Set(courses.map(String))]) {
    const course = await Course.findById(courseId)
    if (!course) throw new Error(`Course not found: ${courseId}`)

    // const alreadyEnrolled = course.studentsEnrolled.some(
    //   (id) => id.toString() === userId.toString()
    // )
    // if (alreadyEnrolled) {
    //   console.log("Student already enrolled:", courseId)
    //   continue
    // }

    // Create or reuse progress document
    // const progress = await courseProgress.findOneAndUpdate(
    //   { courseId, userId },
    //   { $setOnInsert: { courseId, userId, completedVideos: [] } },
    //   { upsert: true, new: true }
    // )

    const courseProgress = await CourseProgress.create({
      courseID : courseId,
      userId : userId,
      completedVideos: [],
    })

    const courseProgressSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  completedVideos: [
    { type: mongoose.Schema.Types.ObjectId, ref: "SubSection" },
  ],
})

    // Add student to course
    const enrolledCourse = await Course.findByIdAndUpdate(
      courseId,
      { $addToSet: { studentsEnrolled: userId } },
      { new: true }
    )

    // Add course + progress to student
    // IMPORTANT: field name must match your User schema (see note below)
    const enrolledStudent = await User.findByIdAndUpdate(
      userId,
      { $addToSet: { course: courseId, courseProgress: courseProgressSchema._id } },
      { new: true }
    )

    if (!enrolledStudent) throw new Error("Student update failed")

    // Email failure must not break enrollment
    try {
      await mailSender(
        enrolledStudent.email,
        `Successfully Enrolled into ${enrolledCourse.courseName}`,
        courseEnrollmentEmail(
          enrolledCourse.courseName,
          `${enrolledStudent.firstName} ${enrolledStudent.lastName}`
        )
      )
    } catch (mailError) {
      console.error("Email failed:", mailError.message)
    }
  }
}


// module.exports = mongoose.model("CourseProgress", courseProgressSchema)
// mail/templates/paymentSuccessEmail.js
const paymentSuccessEmail = (name, amount, orderId, paymentId) => {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Payment Received</title>
  <style>
    body { background:#fff; font-family:Arial,sans-serif; font-size:16px; line-height:1.4; color:#333; margin:0; padding:0; }
    .container { max-width:600px; margin:0 auto; padding:20px; text-align:center; }
    .title { font-size:20px; font-weight:bold; margin-bottom:16px; }
    .body { font-size:16px; margin-bottom:20px; text-align:left; }
    .details { background:#f6f6f6; border-radius:6px; padding:12px 16px; text-align:left; }
    .support { font-size:14px; color:#999; margin-top:20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="title">Payment Received</div>
    <div class="body">
      <p>Hi ${name},</p>
      <p>We have received your payment of <b>₹${amount}</b>. You are now enrolled in your course(s).</p>
      <div class="details">
        <p><b>Order ID:</b> ${orderId}</p>
        <p><b>Payment ID:</b> ${paymentId}</p>
      </div>
    </div>
    <div class="support">Questions? Contact us at support@yourdomain.com</div>
  </div>
</body>
</html>`
}

module.exports = paymentSuccessEmail
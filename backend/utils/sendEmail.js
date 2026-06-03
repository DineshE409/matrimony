const nodemailer = require('nodemailer');

const sendEmail = async (toEmail, resetURL) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        const error = new Error("Email service is not configured. Please set EMAIL_USER and EMAIL_PASS in backend/.env.");
        error.code = "EMAIL_CONFIG_MISSING";
        throw error;
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: toEmail,
        subject: 'Password Reset Request',
        html: `
      <h3>Forgot Your Password?</h3>
      <p>Click the link below to reset your password. This link expires in <b>15 minutes</b>.</p>
      <a href="${resetURL}" style="
        background:#4F46E5;
        color:white;
        padding:10px 20px;
        border-radius:5px;
        text-decoration:none;
      ">Reset Password</a>
      <p>If you didn't request this, please ignore this email.</p>
    `,
    };

    await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;

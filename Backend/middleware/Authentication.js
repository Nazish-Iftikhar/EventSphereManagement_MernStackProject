const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
require("dotenv").config();

const Key = process.env.KEY;
let blacklist = [];

class Authentication {
  // ✅ Middleware to verify token (User only)
  verifyToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    if (!authHeader)
      return res.status(403).json({ message: "No Token Provided" });

    const token = authHeader.split(" ")[1];
    if (!token) return res.status(403).json({ message: "No Token Provided" });

    if (blacklist.includes(token)) {
      return res
        .status(401)
        .json({ message: "Token revoked, please login again" });
    }

    jwt.verify(token, Key, (err, decoded) => {
      if (err)
        return res
          .status(401)
          .json({ message: "Failed to authenticate token" });

      req.user = decoded; // user info available in controllers
      next();
    });
  }

  // ✅ User Registration
  async register(req, res) {
    try {
      const { name, email, password, role, phone } = req.body;

      // Only allow "exhibitor" or "attendee"
      if (!["exhibitor", "attendee"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      // Check if email already exists
      const existingUser = await User.findOne({ email });
      if (existingUser)
        return res.status(400).json({ message: "Email already registered" });

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role,
        phone,
      });

      res.status(201).json({
        message: "User registered successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }

  // ✅ Login User
  async login(req, res) {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ message: "User not found" });

      // Compare password
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword)
        return res.status(401).json({ message: "Invalid password" });

      // Create JWT
      const token = jwt.sign(
        {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        Key,
        { expiresIn: "2h" },
      );

      res.status(200).json({
        message: "Login successful",
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }

  // ✅ Logout User
  logout(req, res) {
    const authHeader = req.headers["authorization"];
    if (!authHeader)
      return res.status(403).json({ message: "No Token Provided" });

    const token = authHeader.split(" ")[1];
    if (!token) return res.status(403).json({ message: "No Token Provided" });

    blacklist.push(token);
    res.status(200).json({ message: "Logout successful" });
  }

  ///////////////////////////////////

  async forgotPassword(req, res) {
    try {
      const { email } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        // Don't reveal whether email exists — always respond the same
        return res
          .status(200)
          .json({
            message: "If that email exists, a reset link has been sent.",
          });
      }

      // Generate a secure random token
      const token = crypto.randomBytes(32).toString("hex");
      const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

      // Save token + expiry to user
      user.resetPasswordToken = token;
      user.resetPasswordExpires = expires;
      await user.save();

      // Build reset link
      const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${token}`;

      // Send email
      // NEW
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: `"EventSphere" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: "Reset Your Password",
        html: `
        <h2>Password Reset Request</h2>
        <p>Hi ${user.name},</p>
        <p>Click the button below to reset your password. This link expires in <strong>1 hour</strong>.</p>
        <a href="${resetLink}" 
           style="display:inline-block;padding:12px 24px;background:#4f46e5;color:#fff;border-radius:6px;text-decoration:none;">
          Reset Password
        </a>
        <p>If you didn't request this, you can safely ignore this email.</p>
      `,
      });

      res
        .status(200)
        .json({ message: "If that email exists, a reset link has been sent." });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  async resetPassword(req, res) {
    try {
      const { token, password } = req.body;

      if (!token || !password) {
        return res
          .status(400)
          .json({ message: "Token and new password are required." });
      }

      // Find user with matching token that hasn't expired
      const user = await User.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: new Date() }, // must be in the future
      });

      if (!user) {
        return res
          .status(400)
          .json({
            message: "Invalid or expired reset link. Please request a new one.",
          });
      }

      if (password.length < 8) {
        return res
          .status(400)
          .json({ message: "Password must be at least 8 characters." });
      }

      // Hash new password and clear the reset token
      user.password = await bcrypt.hash(password, 10);
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save();

      res
        .status(200)
        .json({ message: "Password reset successful. You can now log in." });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }

  // ✅ NEW: Send Session Email Method (defined as a class method)
  async sendSessionEmail(userEmail, userName, sessionDetails, action) {
    try {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      const isRegistration = action === 'register';
      const subject = isRegistration 
        ? `Session Registered: ${sessionDetails.title}`
        : `Session Unregistered: ${sessionDetails.title}`;

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; }
            .header { background: linear-gradient(135deg, #ee8425, #f9488b); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { padding: 30px; background: #f9f9f9; }
            .session-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f9488b; }
            .detail-item { margin-bottom: 10px; }
            .detail-item strong { color: #f9488b; width: 100px; display: inline-block; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
            .status-badge { display: inline-block; padding: 5px 15px; background: ${isRegistration ? '#4CAF50' : '#f44336'}; color: white; border-radius: 20px; font-size: 14px; margin-bottom: 15px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Conference Session Update</h1>
            </div>
            <div class="content">
              <div class="status-badge">
                ${isRegistration ? '✓ REGISTERED' : '✗ UNREGISTERED'}
              </div>
              
              <p>Hello <strong>${userName}</strong>,</p>
              
              <p>${isRegistration 
                ? 'You have successfully registered for the following session:' 
                : 'You have successfully unregistered from the following session:'}</p>
              
              <div class="session-details">
                <h2 style="color: #f9488b; margin-top: 0;">${sessionDetails.title}</h2>
                
                <div class="detail-item">
                  <strong>Expo:</strong> ${sessionDetails.expo?.title || 'General Session'}
                </div>
                
                ${sessionDetails.speaker ? `
                <div class="detail-item">
                  <strong>Speaker:</strong> ${sessionDetails.speaker}
                </div>` : ''}
                
                ${sessionDetails.topic ? `
                <div class="detail-item">
                  <strong>Topic:</strong> ${sessionDetails.topic}
                </div>` : ''}
                
                ${sessionDetails.location ? `
                <div class="detail-item">
                  <strong>Location:</strong> ${sessionDetails.location}
                </div>` : ''}
                
                ${sessionDetails.startTime ? `
                <div class="detail-item">
                  <strong>Date & Time:</strong> ${new Date(sessionDetails.startTime).toLocaleString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>` : ''}
              </div>
              
              ${isRegistration ? `
              <p><strong>Next Steps:</strong></p>
              <ul style="color: #666;">
                <li>Add this session to your calendar</li>
                <li>Arrive 10 minutes before the session starts</li>
                <li>Check your email for any updates</li>
              </ul>
              ` : `
              <p>We hope to see you at another session soon!</p>
              `}
              
              <p style="margin-top: 20px; color: #666;">
                Best regards,<br>
                <strong>Conference Team</strong>
              </p>
            </div>
            <div class="footer">
              <p>This is an automated message, please do not reply to this email.</p>
              <p>&copy; 2024 Conference Management System. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      await transporter.sendMail({
        from: `"Conference Team" <${process.env.EMAIL_USER}>`,
        to: userEmail,
        subject: subject,
        html: html,
      });

      console.log(`${action} email sent to ${userEmail}`);
    } catch (error) {
      console.error('Error sending email:', error);
    }
  }
}

module.exports = new Authentication();

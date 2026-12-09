import User from "../modules/users/user.model.js";
import generateToken from "../utils/generateToken.js";
import crypto from "crypto";
import sendEmail from "../utils/sendEmail.js";

export const registerCustomer = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    const existingEmail = await User.findOne({ email });

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered.",
      });
    }

    const existingPhone = await User.findOne({ phone });

    if (existingPhone) {
      return res.status(409).json({
        success: false,
        message: "This mobile number is already registered.",
      });
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      role: "CUSTOMER",
    });

    // STEP 5: Send response
    return res.status(201).json({
      success: true,
      message: "Customer registered successfully.",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          account_status: user.account_status,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    // STEP 6: Handle duplicate-key errors
    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0];

      return res.status(409).json({
        success: false,
        message:
          duplicateField === "email"
            ? "This email is already registered."
            : duplicateField === "phone"
              ? "This mobile number is already registered."
              : "This information is already registered.",
      });
    }

    console.error("Register Customer Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const loginCustomer = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email,
      role: "CUSTOMER",
      is_deleted: false,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.account_status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active. Please contact support.",
      });
    }

    const accessToken = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          account_status: user.account_status,
        },
        accessToken,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({
      email,
      role: "CUSTOMER",
      is_deleted: false,
    });

    if (!user) {
      return res.status(200).json({
        success: true,
        message:
          "If an account exists with this email, a reset OTP has been sent.",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    user.reset_password_otp_hash = otpHash;

    user.reset_password_otp_expires = new Date(Date.now() + 10 * 60 * 1000);

    await user.save();

    try {
      await sendEmail({
        to: user.email,
        subject: "Brahma Vedik - Password Reset OTP",
        html: `
          <h2>Password Reset Request</h2>

          <p>Hello ${user.name},</p>

          <p>
            We received a request to reset your password.
          </p>

          <p>Your password reset OTP is:</p>

          <h1 style="letter-spacing: 8px;">
            ${otp}
          </h1>

          <p>This OTP expires in 10 minutes.</p>

          <p>
            If you did not request this, please ignore this email.
          </p>
        `,
      });
    } catch (emailError) {
      console.error("Password Reset Email Error:", emailError);

      // Clear OTP if email delivery fails
      user.reset_password_otp_hash = undefined;
      user.reset_password_otp_expires = undefined;

      await user.save();

      return res.status(500).json({
        success: false,
        message: "Unable to send password reset OTP.",
      });
    }

    // STEP 6: Success response
    return res.status(200).json({
      success: true,
      message:
        "If an account exists with this email, a reset OTP has been sent.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword, confirmPassword } = req.body;

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    const user = await User.findOne({
      email,
      role: "CUSTOMER",
      is_deleted: false,
      reset_password_otp_hash: otpHash,
      reset_password_otp_expires: {
        $gt: new Date(),
      },
    }).select("+reset_password_otp_hash +reset_password_otp_expires");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP.",
      });
    }

    // STEP 3: Update password
    user.password = newPassword;

    // STEP 4: Remove OTP from database
    user.reset_password_otp_hash = undefined;
    user.reset_password_otp_expires = undefined;

    // STEP 5: Save changes
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

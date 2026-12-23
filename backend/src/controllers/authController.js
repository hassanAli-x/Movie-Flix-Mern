const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { z } = require("zod");
const User = require("../models/User");
const { sendVerificationCode, sendPasswordResetCode } = require("../utils/sendEmail");
const {
  signupSchema,
  loginSchema,
  emailSchema,
  verifyCodeSchema,
  resetPasswordSchema,
  updateProfileSchema,
  changePasswordSchema,
  deleteAccountSchema,
} = require("../utils/validators");

const CODE_TTL = 10 * 60 * 1000;      // code valid for 10 minutes
const RESEND_COOLDOWN = 60 * 1000;    // 1 minute between emails
const MAX_ATTEMPTS = 5;               // wrong guesses allowed per code
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function generateToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function baseCookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  };
}

function setAuthCookie(res, token) {
  res.cookie("token", token, { ...baseCookieOptions(), maxAge: SEVEN_DAYS_MS });
}

function handleError(res, err, fallback) {
  if (err instanceof z.ZodError) {
    return res.status(400).json({ message: err.issues[0].message });
  }
  if (err.code === 11000) {
    return res.status(400).json({ message: "Email or username already in use" });
  }
  console.error(fallback, err);
  return res.status(500).json({ message: fallback });
}

function hashCode(code) {
  const secret = process.env.OTP_SECRET || process.env.JWT_SECRET;
  return crypto.createHmac("sha256", secret).update(code).digest("hex");
}

function isCodeMatch(plainCode, storedHash) {
  const a = Buffer.from(hashCode(plainCode));
  const b = Buffer.from(storedHash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function issueCode(user) {
  const code = String(crypto.randomInt(100000, 1000000));
  user.verificationCodeHash = hashCode(code);
  user.verificationCodeExpires = Date.now() + CODE_TTL;
  user.verificationAttempts = 0;
  user.lastCodeSentAt = Date.now();
  await user.save();
  await sendVerificationCode(user.email, user.name, code);
}

async function issueResetCode(user) {
  const code = String(crypto.randomInt(100000, 1000000));
  user.resetCodeHash = hashCode(code);
  user.resetCodeExpires = Date.now() + CODE_TTL;
  user.resetAttempts = 0;
  user.lastResetCodeSentAt = Date.now();
  await user.save();
  await sendPasswordResetCode(user.email, user.name, code);
}

exports.signup = async (req, res) => {
  try {
    const { username, name, email, password } = signupSchema.parse(req.body);

    let user = await User.findOne({ email });

    if (user && user.isVerified) {
      return res.status(400).json({ message: "Email or username already in use" });
    }

    if (user) {
      if (user.lastCodeSentAt && Date.now() - user.lastCodeSentAt < RESEND_COOLDOWN) {
        return res.status(429).json({ message: "Please wait a minute before trying again" });
      }
      const taken = await User.findOne({ username, _id: { $ne: user._id } });
      if (taken) return res.status(400).json({ message: "Email or username already in use" });
      user.username = username;
      user.name = name;
      user.password = await bcrypt.hash(password, 12);
    } else {
      const taken = await User.findOne({ username });
      if (taken) return res.status(400).json({ message: "Email or username already in use" });
      const hashedPassword = await bcrypt.hash(password, 12);
      user = new User({ username, name, email, password: hashedPassword, isVerified: false });
    }

    await issueCode(user);
    res.status(201).json({ requiresVerification: true, email });
  } catch (err) {
    handleError(res, err, "Signup failed");
  }
};

exports.verifyCode = async (req, res) => {
  try {
    const { email, code } = verifyCodeSchema.parse(req.body);
    const user = await User.findOne({ email });

    if (!user || user.isVerified || !user.verificationCodeHash) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }
    if (user.verificationCodeExpires < Date.now()) {
      return res.status(400).json({ message: "Code expired. Please request a new one." });
    }
    if (user.verificationAttempts >= MAX_ATTEMPTS) {
      return res.status(429).json({ message: "Too many attempts. Please request a new code." });
    }

    if (!isCodeMatch(code, user.verificationCodeHash)) {
      user.verificationAttempts += 1;
      await user.save();
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    user.isVerified = true;
    user.verificationCodeHash = undefined;
    user.verificationCodeExpires = undefined;
    user.verificationAttempts = 0;
    await user.save();

    const token = generateToken(user._id);
    setAuthCookie(res, token);

    res.json({
      token,
      user: { id: user._id, username: user.username, name: user.name, email: user.email },
    });
  } catch (err) {
    handleError(res, err, "Verification failed");
  }
};

exports.resendCode = async (req, res) => {
  try {
    const { email } = emailSchema.parse(req.body);
    const user = await User.findOne({ email });

    if (user && !user.isVerified) {
      if (user.lastCodeSentAt && Date.now() - user.lastCodeSentAt < RESEND_COOLDOWN) {
        return res.status(429).json({ message: "Please wait a minute before requesting another code" });
      }
      await issueCode(user);
    }
    res.json({ message: "If that account needs verification, a new code has been sent." });
  } catch (err) {
    handleError(res, err, "Failed to send code");
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: "Please verify your email first",
        requiresVerification: true,
        email: user.email,
      });
    }

    const token = generateToken(user._id);
    setAuthCookie(res, token);

    res.json({
      token,
      user: { id: user._id, username: user.username, name: user.name, email: user.email },
    });
  } catch (err) {
    handleError(res, err, "Login failed");
  }
};

exports.logout = (req, res) => {
  res.clearCookie("token", baseCookieOptions());
  res.json({ message: "Logged out" });
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = emailSchema.parse(req.body);
    const user = await User.findOne({ email });

    if (user && user.isVerified) {
      if (user.lastResetCodeSentAt && Date.now() - user.lastResetCodeSentAt < RESEND_COOLDOWN) {
        return res.status(429).json({ message: "Please wait a minute before requesting another code" });
      }
      await issueResetCode(user);
    }

    res.json({ message: "If an account with that email exists, a reset code has been sent." });
  } catch (err) {
    handleError(res, err, "Failed to process password reset request");
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = resetPasswordSchema.parse(req.body);
    const user = await User.findOne({ email });

    if (!user || !user.isVerified || !user.resetCodeHash) {
      return res.status(400).json({ message: "Invalid or expired reset code" });
    }
    if (user.resetCodeExpires < Date.now()) {
      return res.status(400).json({ message: "Reset code expired. Please request a new one." });
    }
    if (user.resetAttempts >= MAX_ATTEMPTS) {
      return res.status(429).json({ message: "Too many attempts. Please request a new code." });
    }

    if (!isCodeMatch(code, user.resetCodeHash)) {
      user.resetAttempts += 1;
      await user.save();
      return res.status(400).json({ message: "Invalid or expired reset code" });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.resetCodeHash = undefined;
    user.resetCodeExpires = undefined;
    user.resetAttempts = 0;
    await user.save();

    res.json({ message: "Password updated. You can now log in." });
  } catch (err) {
    handleError(res, err, "Failed to reset password");
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select(
      "-password -verificationCodeHash -verificationCodeExpires -verificationAttempts -lastCodeSentAt -resetCodeHash -resetCodeExpires -resetAttempts -lastResetCodeSentAt"
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    handleError(res, err, "Failed to fetch user");
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, username } = updateProfileSchema.parse(req.body);
    const taken = await User.findOne({ username, _id: { $ne: req.userId } });
    if (taken) {
      return res.status(400).json({ message: "Username already in use" });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { name, username },
      { new: true }
    ).select(
      "-password -verificationCodeHash -verificationCodeExpires -verificationAttempts -lastCodeSentAt -resetCodeHash -resetCodeExpires -resetAttempts -lastResetCodeSentAt"
    );

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    handleError(res, err, "Failed to update profile");
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    handleError(res, err, "Failed to change password");
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    const { password } = deleteAccountSchema.parse(req.body);
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(400).json({ message: "Incorrect password" });
    }

    await User.findByIdAndDelete(req.userId);
    res.clearCookie("token", baseCookieOptions());
    res.json({ message: "Account deleted" });
  } catch (err) {
    handleError(res, err, "Failed to delete account");
  }
};

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Normalize Indian phone number
const normalizePhone = (phone) => {
  if (!phone) return "";

  let cleanedPhone = String(phone).replace(/\D/g, "");

  // Remove Indian country code
  if (cleanedPhone.length === 12 && cleanedPhone.startsWith("91")) {
    cleanedPhone = cleanedPhone.slice(2);
  }

  return cleanedPhone;
};

// Signup validation
export const validateSignup = (req, res, next) => {
  const { name, email, phone, password } = req.body;

  if (!name || typeof name !== "string") {
    return res.status(400).json({
      success: false,
      message: "Name is required.",
    });
  }

  const normalizedName = name.trim();

  if (normalizedName.length < 2 || normalizedName.length > 100) {
    return res.status(400).json({
      success: false,
      message: "Name must be between 2 and 100 characters.",
    });
  }

  if (!/^[\p{L}\p{M} .'-]+$/u.test(normalizedName)) {
    return res.status(400).json({
      success: false,
      message: "Name contains invalid characters.",
    });
  }

  if (!email || typeof email !== "string") {
    return res.status(400).json({
      success: false,
      message: "Email is required.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!validateEmail(normalizedEmail)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email address.",
    });
  }

  if (!phone || typeof phone !== "string") {
    return res.status(400).json({
      success: false,
      message: "Phone number is required.",
    });
  }

  let normalizedPhone = phone.trim().replace(/[\s()-]/g, "");

  // Remove Indian country code if supplied
  if (normalizedPhone.startsWith("+91")) {
    normalizedPhone = normalizedPhone.slice(3);
  } else if (
    normalizedPhone.startsWith("91") &&
    normalizedPhone.length === 12
  ) {
    normalizedPhone = normalizedPhone.slice(2);
  }

  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid 10-digit Indian mobile number.",
    });
  }

  if (!password || typeof password !== "string") {
    return res.status(400).json({
      success: false,
      message: "Password is required.",
    });
  }

  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({
      success: false,
      message: "Password must be between 8 and 128 characters.",
    });
  }

  if (!validateStrongPassword(password)) {
    return res.status(400).json({
      success: false,
      message:
        "Password must contain at least one uppercase letter, one lowercase letter, one number and one special character.",
    });
  }

  req.body.name = normalizedName;
  req.body.email = normalizedEmail;
  req.body.phone = normalizedPhone;

  next();
};

// Login validation

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || typeof email !== "string") {
    return res.status(400).json({
      success: false,
      message: "Email is required.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!validateEmail(normalizedEmail)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email address.",
    });
  }

  if (
    password === undefined ||
    typeof password !== "string" ||
    password.length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Password is required.",
    });
  }

  if (password.length > 128) {
    return res.status(400).json({
      success: false,
      message: "Password cannot exceed 128 characters.",
    });
  }

  req.body.email = normalizedEmail;

  next();
};

//forget password
export const validateForgotPassword = (req, res, next) => {
  const { email } = req.body;

  if (!email || typeof email !== "string") {
    return res.status(400).json({
      success: false,
      message: "Email is required.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!validateEmail(normalizedEmail)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email address.",
    });
  }

  req.body.email = normalizedEmail;

  next();
};

const validateStrongPassword = (password) => {
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,128}$/;

  return passwordRegex.test(password);
};

export const validateResetPassword = (req, res, next) => {
  const { email, otp, newPassword, confirmPassword } = req.body;

  // STEP 1: Email validation
  if (!email || typeof email !== "string") {
    return res.status(400).json({
      success: false,
      message: "Email is required.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!validateEmail(normalizedEmail)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email address.",
    });
  }

  // STEP 2: OTP validation
  if (otp === undefined || otp === null || otp === "") {
    return res.status(400).json({
      success: false,
      message: "OTP is required.",
    });
  }

  if (typeof otp !== "string" || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({
      success: false,
      message: "OTP must contain exactly 6 digits.",
    });
  }

  // STEP 3: New password validation
  if (!newPassword || typeof newPassword !== "string") {
    return res.status(400).json({
      success: false,
      message: "New password is required.",
    });
  }

  if (newPassword.length < 8 || newPassword.length > 128) {
    return res.status(400).json({
      success: false,
      message: "Password must be between 8 and 128 characters.",
    });
  }

  if (!validateStrongPassword(newPassword)) {
    return res.status(400).json({
      success: false,
      message:
        "Password must contain at least one uppercase letter, one lowercase letter, one number and one special character.",
    });
  }

  // STEP 4: Confirm password validation
  if (
    confirmPassword === undefined ||
    typeof confirmPassword !== "string" ||
    confirmPassword.length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Confirm password is required.",
    });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "New password and confirm password do not match.",
    });
  }

  // STEP 5: Store normalized values
  req.body.email = normalizedEmail;

  next();
};

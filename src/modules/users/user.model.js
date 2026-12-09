import mongoose from "mongoose";
import argon2 from "argon2";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    phone: {
      type: String,
      required: [true, "Phone number is required."],
      unique: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, "Enter a valid Indian mobile number."],
      index: true,
    },

    password: {
      type: String,
      required: [true, "Password is required."],
      minlength: 8,
      select: false,
    },

    role: {
      type: String,
      enum: ["CUSTOMER"],
      default: "CUSTOMER",
      immutable: true,
    },

    account_status: {
      type: String,
      enum: ["ACTIVE", "DEACTIVATED", "SUSPENDED"],
      default: "ACTIVE",
    },

    is_email_verified: {
      type: Boolean,
      default: false,
    },

    reset_password_otp_hash: {
      type: String,
      select: false,
    },

    reset_password_otp_expires: {
      type: Date,
      select: false,
    },

    is_deleted: {
      type: Boolean,
      default: false,
    },

    deleted_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await argon2.hash(this.password, {
    type: argon2.argon2id,
  });
});

// Compare entered password with stored hash
userSchema.methods.comparePassword = async function (enteredPassword) {
  return argon2.verify(this.password, enteredPassword);
};

// Never expose sensitive fields in JSON responses
userSchema.set("toJSON", {
  transform: function (doc, ret) {
    delete ret.password;
    delete ret.reset_password_token;
    delete ret.reset_password_expires;
    return ret;
  },
});

const User = mongoose.model("User", userSchema);

export default User;

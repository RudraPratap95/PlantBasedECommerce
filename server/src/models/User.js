const mongoose = require("mongoose");
const { Schema } = mongoose;
const bcrypt = require("bcryptjs"); // Changed to bcryptjs as per package.json
const jwt = require("jsonwebtoken");

const userSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  fullName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  phoneNo: {
    type: Number
  },
  role: {
    type: String,
    enum: ["admin", "user", "seller", "super_admin"],
    default: "user"
  },
  businessDetails: {
    businessName: String,
    description: String,
    address: String,
    city: String,
    state: String,
    pincode: String,
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0]
      }
    },
    verificationStatus: { type: String, enum: ["none", "pending", "verified", "rejected"], default: "none" },
    gstNumber: String,
    panCard: String,
    document: String
  },
  avatar: {
    type: String
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: {
    type: String
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true
  },
  addresses: [{
    type: { type: String, default: "Home" }, // Home, Work, Other
    name: String,
    email: String,
    phone: String,
    street: String,
    city: String,
    state: String,
    zip: String,
    country: { type: String, default: "India" },
    isDefault: { type: Boolean, default: false }
  }],
  notificationPreferences: {
    emailOrderUpdates: { type: Boolean, default: true },
    emailPromotions: { type: Boolean, default: true },
    smsOrderUpdates: { type: Boolean, default: true },
    pushGardenReminders: { type: Boolean, default: true }
  },
  securitySettings: {
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String },
    twoFactorBackupCodes: [{ type: String }],
    lastPasswordChange: { type: Date, default: Date.now }
  }
}, { timestamps: true });

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  this.password = await bcrypt.hash(this.password, 10)
});

userSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password)
};

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      username: this.username,
      fullName: this.fullName,
      role: this.role
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY
    }
  )
}
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    {
      _id: this._id
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY
    }
  )
}

// Indexes for performance optimization
// Note: email and username already have unique: true which creates indexes
userSchema.index({ role: 1 }); // Filter by role
userSchema.index({ 'businessDetails.verificationStatus': 1 }); // Seller verification
userSchema.index({ 'businessDetails.location': '2dsphere' }); // Geo search for sellers

const User = mongoose.model("User", userSchema);

module.exports = User;
import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  avatarUrl: { type: String, default: '' },
  savedProducts: { type: [String], default: [] },
  jobRole: { type: String, default: '', maxlength: 80 },
  linkedinUrl: { type: String, default: '', maxlength: 300 },
  githubUrl: { type: String, default: '', maxlength: 300 },
  twitterUrl: { type: String, default: '', maxlength: 300 },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  lastLoginAt: { type: Date, default: null },
  resetToken: { type: String, default: null },
  resetExpires: { type: Date, default: null },
}, { timestamps: true })

export const User = mongoose.models.User || mongoose.model('User', userSchema)

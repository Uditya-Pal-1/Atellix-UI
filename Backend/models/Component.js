import mongoose from 'mongoose'

const componentSchema = new mongoose.Schema({
  componentId: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  summary: { type: String, default: '', maxlength: 300 },
  previewFile: { type: String, default: '' },
  featured: { type: Boolean, default: false },
  premium: { type: Boolean, default: false },
  status: { type: String, enum: ['published', 'draft', 'archived'], default: 'published' },
  downloads: { type: Number, default: 0, min: 0 },
  views: { type: Number, default: 0, min: 0 },
}, { timestamps: true })

export const Component = mongoose.models.Component || mongoose.model('Component', componentSchema)

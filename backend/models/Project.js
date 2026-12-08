const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [120, 'Project name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Nearly Done', 'Ongoing', 'Completed'],
      default: 'Active',
    },
    // Presentation fields kept from the frontend design.
    tone: {
      type: String,
      enum: ['primary', 'info', 'warning', 'success', 'teal'],
      default: 'primary',
    },
    icon: {
      type: String,
      default: '▭',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

projectSchema.index({ owner: 1, status: 1 });

module.exports = mongoose.model('Project', projectSchema);

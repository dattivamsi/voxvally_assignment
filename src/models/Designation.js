const mongoose = require('mongoose');

const designationSchema = new mongoose.Schema(
  {
    designationName: {
      type: String,
      required: [true, 'Designation name is required'],
      unique: true,
      trim: true,
      maxlength: [100, 'Designation name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    status: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);


const Designation = mongoose.model('Designation', designationSchema);

module.exports = Designation;
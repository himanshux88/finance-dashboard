const mongoose = require('mongoose');

const RECORD_TYPES = { INCOME: 'income', EXPENSE: 'expense' };

const CATEGORIES = [
  'Salary', 'Freelance', 'Investment', 'Business', 'Rental',
  'Food', 'Transport', 'Healthcare', 'Education', 'Entertainment',
  'Utilities', 'Shopping', 'Insurance', 'Tax', 'Other',
];

const recordSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    type: {
      type: String,
      enum: Object.values(RECORD_TYPES),
      required: [true, 'Record type is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Note cannot exceed 500 characters'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false, 
    },
  },
  {
    timestamps: true,
  }
);


recordSchema.index({ type: 1, date: -1 });
recordSchema.index({ category: 1 });
recordSchema.index({ createdBy: 1 });
recordSchema.index({ date: -1 });


recordSchema.pre(/^find/, function (next) {
  this.where({ isDeleted: { $ne: true } });
  next();
});

const Record = mongoose.model('Record', recordSchema);
module.exports = { Record, RECORD_TYPES, CATEGORIES };

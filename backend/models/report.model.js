import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Reference to the user reporting
      required: true,
    },
    apartmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing", // Change "Apartment" to "Listing" here to refer to the Listing model
      required: true,
    },
    reportType: {
      type: String,
      enum: ['complaint', 'feedback', 'issue'], // Different types of reports (e.g., complaint, feedback, issue)
      required: true,
    },
    description: {
      type: String,
      required: true, // The actual report/complaint details
    },
    status: {
      type: String,
      enum: ['pending', 'resolved', 'dismissed'], // Track the status of the report
      default: 'pending',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const Report = mongoose.model("Report", reportSchema);

export default Report;

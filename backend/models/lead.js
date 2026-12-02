const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      trim: true,
      lowercase: true
    },

    phone: {
      type: String,
      trim: true
    },

    company: {
      type: String,
      trim: true
    },

    source: {
      type: String,
      default: "Website"
    },

    status: {
      type: String,
      enum: [
        "New",
        "Contacted",
        "Interested",
        "Converted",
        "Lost"
      ],
      default: "New"
    },

    notes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Lead", leadSchema);
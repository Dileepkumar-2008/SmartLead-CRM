const FollowUp = require("../models/followup");
const Lead = require("../models/lead");

// GET ALL FOLLOW-UPS
exports.getFollowUps = async (req, res) => {
  try {
    const followUps = await FollowUp.find({
      userId: req.user._id
    })
      .populate("leadId", "name email company")
      .sort({ dueDate: 1 });

    res.json(followUps);

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch follow-ups"
    });
  }
};

// CREATE FOLLOW-UP
exports.createFollowUp = async (req, res) => {
  try {
    const {
      leadId,
      title,
      message,
      dueDate
    } = req.body;

    if (!leadId || !title || !dueDate) {
      return res.status(400).json({
        message: "Lead, title and due date are required"
      });
    }

    const lead = await Lead.findOne({
      _id: leadId,
      userId: req.user._id
    });

    if (!lead) {
      return res.status(404).json({
        message: "Lead not found"
      });
    }

    const parsedDate = new Date(dueDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: "Invalid due date"
      });
    }

    const followUp = await FollowUp.create({
      userId: req.user._id,
      leadId,
      title,
      message,
      dueDate: parsedDate
    });

    const result = await FollowUp.findById(followUp._id)
      .populate("leadId", "name email company");

    res.status(201).json(result);

  } catch (error) {
    res.status(500).json({
      message: "Unable to create follow-up"
    });
  }
};

// UPDATE FOLLOW-UP
exports.updateFollowUp = async (req, res) => {
  try {
    const followUp = await FollowUp.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!followUp) {
      return res.status(404).json({
        message: "Follow-up not found"
      });
    }

    const allowedFields = [
      "title",
      "message",
      "dueDate",
      "status"
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === "dueDate") {
          const parsedDate = new Date(req.body[field]);

          if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({
              message: "Invalid due date"
            });
          }

          followUp.dueDate = parsedDate;
        } else {
          followUp[field] = req.body[field];
        }
      }
    }

    await followUp.save();

    await followUp.populate(
      "leadId",
      "name email company"
    );

    res.json(followUp);

  } catch (error) {
    res.status(500).json({
      message: "Unable to update follow-up"
    });
  }
};

// DELETE FOLLOW-UP
exports.deleteFollowUp = async (req, res) => {
  try {
    const followUp = await FollowUp.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!followUp) {
      return res.status(404).json({
        message: "Follow-up not found"
      });
    }

    res.json({
      message: "Follow-up deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to delete follow-up"
    });
  }
};
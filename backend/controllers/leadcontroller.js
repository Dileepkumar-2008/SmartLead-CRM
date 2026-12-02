const Lead = require("../models/lead");

// GET ALL LEADS
exports.getLeads = async (req, res) => {
  try {
    const leads = await Lead.find({
      userId: req.user._id
    }).sort({ createdAt: -1 });

    res.json(leads);

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch leads"
    });
  }
};

// CREATE LEAD
exports.createLead = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      company,
      source,
      status,
      notes
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Lead name is required"
      });
    }

    const lead = await Lead.create({
      userId: req.user._id,
      name,
      email,
      phone,
      company,
      source,
      status,
      notes
    });

    res.status(201).json(lead);

  } catch (error) {
    res.status(500).json({
      message: "Unable to create lead"
    });
  }
};

// UPDATE LEAD
exports.updateLead = async (req, res) => {
  try {
    const lead = await Lead.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!lead) {
      return res.status(404).json({
        message: "Lead not found"
      });
    }

    const allowedFields = [
      "name",
      "email",
      "phone",
      "company",
      "source",
      "status",
      "notes"
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        lead[field] = req.body[field];
      }
    }

    await lead.save();

    res.json(lead);

  } catch (error) {
    res.status(500).json({
      message: "Unable to update lead"
    });
  }
};

// DELETE LEAD
exports.deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!lead) {
      return res.status(404).json({
        message: "Lead not found"
      });
    }

    res.json({
      message: "Lead deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to delete lead"
    });
  }
};
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authmiddleware");

const {
  getLeads,
  createLead,
  updateLead,
  deleteLead
} = require("../controllers/leadcontroller");

router.use(protect);

router.get("/", getLeads);
router.post("/", createLead);
router.put("/:id", updateLead);
router.delete("/:id", deleteLead);

module.exports = router;
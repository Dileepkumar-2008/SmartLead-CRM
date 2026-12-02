const express = require("express");
const router = express.Router();

const protect = require("../middleware/authmiddleware");

const {
  getFollowUps,
  createFollowUp,
  updateFollowUp,
  deleteFollowUp
} = require("../controllers/followupcontroller");

router.use(protect);

router.get("/", getFollowUps);

router.post("/", createFollowUp);

router.put("/:id", updateFollowUp);

router.delete("/:id", deleteFollowUp);

module.exports = router;
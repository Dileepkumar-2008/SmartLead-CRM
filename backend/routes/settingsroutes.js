const express = require("express");
const router = express.Router();

const protect = require("../middleware/authmiddleware");

const {
  getProfile,
  updateProfile,
  changePassword
} = require("../controllers/settingscontroller");

router.use(protect);

router.get("/profile", getProfile);

router.put("/profile", updateProfile);

router.put("/password", changePassword);

module.exports = router;
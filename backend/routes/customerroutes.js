const express = require("express");
const router = express.Router();

const protect = require("../middleware/authmiddleware");

const {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer
} = require("../controllers/customercontroller");

router.use(protect);

router.get("/", getCustomers);

router.post("/", createCustomer);

router.put("/:id", updateCustomer);

router.delete("/:id", deleteCustomer);

module.exports = router;
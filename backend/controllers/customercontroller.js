const Customer = require("../models/customer");

// GET ALL CUSTOMERS
exports.getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find({
      userId: req.user._id
    }).sort({ createdAt: -1 });

    res.json(customers);

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch customers"
    });
  }
};

// ADD CUSTOMER
exports.createCustomer = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      company,
      address,
      status
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Customer name is required"
      });
    }

    const customer = await Customer.create({
      userId: req.user._id,
      name,
      email,
      phone,
      company,
      address,
      status
    });

    res.status(201).json(customer);

  } catch (error) {
    res.status(500).json({
      message: "Unable to create customer"
    });
  }
};

// UPDATE CUSTOMER
exports.updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found"
      });
    }

    const allowedFields = [
      "name",
      "email",
      "phone",
      "company",
      "address",
      "status"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        customer[field] = req.body[field];
      }
    });

    await customer.save();

    res.json(customer);

  } catch (error) {
    res.status(500).json({
      message: "Unable to update customer"
    });
  }
};

// DELETE CUSTOMER
exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found"
      });
    }

    res.json({
      message: "Customer deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to delete customer"
    });
  }
};
const express = require("express");
const router = express.Router();
const Employee = require("../models/Employee");

// Add Employee
router.post("/", async (req, res) => {
  try {
    const { name, email, designation, department } = req.body;

    if (!name || !email || !designation || !department) {
      return res.status(400).send("All fields are required");
    }

    const newEmployee = new Employee({
      name,
      email,
      designation,
      department
    });

    await newEmployee.save();
    res.redirect("/"); // Go back to home page after adding
  } catch (err) {
    console.error("❌ Failed to add employee:", err.message);
    res.status(500).send("Error adding employee");
  }
});

module.exports = router;

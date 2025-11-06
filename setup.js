const fs = require("fs");
const path = require("path");

// Helper to make directories recursively
function makeDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`📁 Created: ${dirPath}`);
  }
}

// Helper to write files safely
function writeFile(filePath, content) {
  fs.writeFileSync(filePath, content.trim() + "\n");
  console.log(`📄 Created: ${filePath}`);
}

// Base structure
const folders = [
  "config",
  "models",
  "routes",
  "controllers"
];

// Create folders
folders.forEach(dir => makeDir(dir));

/* ---------- File Contents ---------- */

// server.js
const serverJs = `
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const bodyParser = require("body-parser");
const connectDB = require("./config/db");
const employeeRoutes = require("./routes/employeeRoutes");

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Routes
app.use("/api", employeeRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(\`🚀 Server running on port \${PORT}\`));
`;

// .env
const envFile = `
MONGO_URI=mongodb://localhost:27017/hrportal
PORT=5000
`;

// config/db.js
const dbJs = `
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB Connected");
  } catch (err) {
    console.error("❌ DB Connection Failed:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
`;

// models/Employee.js
const employeeModel = `
const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  department: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  designation: String,
  salary: Number,
  joiningDate: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Employee", employeeSchema);
`;

// controllers/employeeController.js
const employeeController = `
const Employee = require("../models/Employee");

// Insert (Create)
exports.addEmployee = async (req, res) => {
  try {
    const employee = new Employee(req.body);
    await employee.save();
    res.status(201).json({ message: "Employee added successfully", employee });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Fetch all employees
exports.getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find();
    res.status(200).json(employees);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete an employee
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json({ message: "Employee deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
`;

// routes/employeeRoutes.js
const employeeRoutes = `
const express = require("express");
const router = express.Router();
const {
  addEmployee,
  getEmployees,
  deleteEmployee,
} = require("../controllers/employeeController");

router.post("/employees", addEmployee);
router.get("/employees", getEmployees);
router.delete("/employees/:id", deleteEmployee);

module.exports = router;
`;

/* ---------- Write Files ---------- */
writeFile("server.js", serverJs);
writeFile(".env", envFile);
writeFile("config/db.js", dbJs);
writeFile("models/Employee.js", employeeModel);
writeFile("controllers/employeeController.js", employeeController);
writeFile("routes/employeeRoutes.js", employeeRoutes);

console.log("\n✅ HR Portal structure created successfully!");
console.log("👉 Run: npx nodemon server.js to start the server");

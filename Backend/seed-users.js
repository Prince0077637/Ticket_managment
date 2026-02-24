const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const env = require("./src/config/env");
const User = require("./src/models/User");
const Role = require("./src/models/Role");
const { ROLES } = require("./src/utils/constants");

async function seedUsers() {
  try {
    mongoose.set("strictQuery", true);
    await mongoose.connect(env.mongoUri);
    console.log("Connected to MongoDB");

    // Ensure roles exist
    for (const roleName of ROLES) {
      const existingRole = await Role.findOne({ name: roleName });
      if (!existingRole) {
        await Role.create({ name: roleName });
        console.log(`✓ Created role: ${roleName}`);
      }
    }

    // Get roles
    const managerRole = await Role.findOne({ name: "MANAGER" });
    const supportRole = await Role.findOne({ name: "SUPPORT" });
    const userRole = await Role.findOne({ name: "USER" });

    if (!managerRole || !supportRole || !userRole) {
      console.error(
        "❌ Roles not found. Make sure ensureRoles() has been run.",
      );
      process.exit(1);
    }

    // Check if test users already exist
    const existingManager = await User.findOne({
      email: "manager@example.com",
    });
    const existingSupport = await User.findOne({
      email: "support@example.com",
    });
    const existingUser = await User.findOne({ email: "user@example.com" });

    const usersToCreate = [];

    if (!existingManager) {
      const hashedPassword = await bcrypt.hash("password123", 10);
      usersToCreate.push({
        name: "Manager User",
        email: "manager@example.com",
        password: hashedPassword,
        role: managerRole._id,
      });
    }

    if (!existingSupport) {
      const hashedPassword = await bcrypt.hash("password123", 10);
      usersToCreate.push({
        name: "Support User",
        email: "support@example.com",
        password: hashedPassword,
        role: supportRole._id,
      });
    }

    if (!existingUser) {
      const hashedPassword = await bcrypt.hash("password123", 10);
      usersToCreate.push({
        name: "Regular User",
        email: "user@example.com",
        password: hashedPassword,
        role: userRole._id,
      });
    }

    if (usersToCreate.length > 0) {
      await User.insertMany(usersToCreate);
      console.log(`✓ Created ${usersToCreate.length} test users`);
    } else {
      console.log("✓ Test users already exist");
    }

    // Display all users
    const allUsers = await User.find().populate("role");
    console.log("\n📋 Users in database:");
    allUsers.forEach((u) => {
      const roleName = u.role ? u.role.name : "UNKNOWN";
      console.log(`  - ${u.email} (${roleName})`);
    });

    await mongoose.connection.close();
    console.log("\n✅ Seed completed!");
  } catch (error) {
    console.error("❌ Seed error:", error.message);
    process.exit(1);
  }
}

seedUsers();

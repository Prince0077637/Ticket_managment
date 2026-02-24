const Role = require("../models/Role");
const { ROLES } = require("../utils/constants");

const ensureRoles = async () => {
  const existing = await Role.find({ name: { $in: ROLES } }).lean();
  const existingNames = new Set(existing.map((r) => r.name));

  const missing = ROLES.filter((role) => !existingNames.has(role));
  if (missing.length === 0) return;

  await Role.insertMany(missing.map((name) => ({ name })));
  console.log(`Seeded missing roles: ${missing.join(", ")}`);
};

module.exports = ensureRoles;

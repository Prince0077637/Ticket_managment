const mongoose = require("mongoose")
const { ROLES } = require("../utils/constants")

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      enum: ROLES,
      required: true,
      unique: true
    }
  },
  { timestamps: false }
)

module.exports = mongoose.model("Role", roleSchema)

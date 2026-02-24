const mongoose = require("mongoose")
const { STATUSES, PRIORITIES } = require("../utils/constants")

const ticketSchema = new mongoose.Schema({
    title:       { type: String, required: true, trim: true },
    description: { type: String, required: true },
    status:      { type: String, enum: STATUSES, default: "OPEN" },
    priority:    { type: String, enum: PRIORITIES, default: "MEDIUM" },
    created_by:  { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assigned_to: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
  },
  { timestamps: { createdAt: "created_at", updatedAt: false } }
)

module.exports = mongoose.model("Ticket", ticketSchema)

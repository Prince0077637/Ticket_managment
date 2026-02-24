const mongoose = require("mongoose")
const { STATUSES } = require("../utils/constants")

const statusLogSchema = new mongoose.Schema(
  {
    ticket_id:  { type: mongoose.Schema.Types.ObjectId, ref: "Ticket", required: true },
    old_status: { type: String, enum: STATUSES, required: true },
    new_status: { type: String, enum: STATUSES, required: true },
    changed_by: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    changed_at: { type: Date, default: Date.now }
  },
  { timestamps: false }
)

module.exports = mongoose.model("TicketStatusLog", statusLogSchema)

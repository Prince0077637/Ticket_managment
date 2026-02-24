const Ticket = require("../models/Ticket")
const User = require("../models/User")
const TicketStatusLog = require("../models/TicketStatusLog")
const TicketComment = require("../models/TicketComment")
const asyncHandler = require("../middleware/asyncHandler")
const { validateTicketInput, validateStatus, validateStatusTransition } = require("../utils/validation")

const populateFields = [
  { path: "created_by", populate: { path: "role" } },
  { path: "assigned_to", populate: { path: "role" } }
]

const createTicket = asyncHandler(async (req, res) => {
  const err = validateTicketInput(req.body)
  if (err) {
    return res.status(400).json({ message: err })
  }

  const {title, description, priority} = req.body

  let t = await Ticket.create({
    title: title.trim(),
    description: description.trim(),
    priority: priority || "MEDIUM",
    created_by: req.user._id
  })

  const data = await Ticket.findById(t._id).populate(populateFields)
  res.status(201).json(data)
})

const getTickets = asyncHandler(async (req, res) => {
  const userRole = req.user.role.name
  let filter = {}

  if (userRole === "SUPPORT") {
      filter.assigned_to = req.user._id
  } else if (userRole === "USER") {
    filter.created_by = req.user._id
  }

  const tickets = await Ticket.find(filter).populate(populateFields)
  res.json(tickets)
})

const assignTicket = asyncHandler(async (req, res) => {
  const { userId } = req.body

  if (!userId) {
    return res.status(400).json({ message: "userId is required" })
  }

  const ticket = await Ticket.findById(req.params.id)
  if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" })
  }

  let assigneeUser = await User.findById(userId).populate("role")
  if (!assigneeUser) {
    return res.status(404).json({ message: "User not found" })
  }

  if (assigneeUser.role.name === "USER") {
    return res.status(400).json({ message: "Tickets can only be assigned to SUPPORT agents or MANAGERs" })
  }

  ticket.assigned_to = assigneeUser._id
  await ticket.save()

  const updated = await Ticket.findById(ticket._id).populate(populateFields)
  res.json(updated)
})

const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body

  const statusErr = validateStatus(status)
  if (statusErr) {
    return res.status(400).json({ message: statusErr })
  }

  const ticket = await Ticket.findById(req.params.id)
  if (!ticket) {
    return res.status(404).json({ message: "Ticket not found" })
  }

  if (ticket.status === status) {
      return res.status(400).json({ message: `Ticket is already ${status}` })
  }

  const transErr = validateStatusTransition(ticket.status, status)
  if (transErr) {
    return res.status(400).json({ message: transErr })
  }

  await TicketStatusLog.create({
    ticket_id: ticket._id,
    old_status: ticket.status,
    new_status: status,
    changed_by: req.user._id
  })

  ticket.status = status
  await ticket.save()

  const result = await Ticket.findById(ticket._id).populate(populateFields)
  res.json(result)
})

const deleteTicket = asyncHandler(async (req, res) => {

  const ticket = await Ticket.findById(req.params.id)
  if (!ticket) {
    return res.status(404).json({ message: "Ticket not found" })
  }

  await TicketComment.deleteMany({ ticket_id: ticket._id })
  await TicketStatusLog.deleteMany({ ticket_id: ticket._id })
  await ticket.deleteOne()

  res.status(204).send()
})

module.exports = {
  createTicket,
  getTickets,
  assignTicket,
  updateStatus,
  deleteTicket
}

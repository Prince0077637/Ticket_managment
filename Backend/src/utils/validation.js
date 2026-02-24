const { PRIORITIES, STATUSES, STATUS_ORDER } = require("./constants");

const validateTicketInput = ({ title, description, priority }) => {
  if (!title || title.trim().length < 5) {
    return "Title must be at least 5 characters long";
  }
  if (!description || description.trim().length < 10) {
    return "Description must be at least 10 characters long";
  }
  if (priority && !PRIORITIES.includes(priority)) {
    return `Priority must be one of: ${PRIORITIES.join(", ")}`;
  }
  return null;
};

const validateStatus = (status) => {
  if (!STATUSES.includes(status)) {
    return `Status must be one of: ${STATUSES.join(", ")}`;
  }
  return null;
};

const validateStatusTransition = (currentStatus, nextStatus) => {
  if (STATUS_ORDER[nextStatus] !== STATUS_ORDER[currentStatus] + 1) {
    return `Cannot transition from ${currentStatus} to ${nextStatus}. Expected next status: ${STATUSES[STATUS_ORDER[currentStatus] + 1]}`;
  }
  return null;
};

module.exports = {
  validateTicketInput,
  validateStatus,
  validateStatusTransition,
};

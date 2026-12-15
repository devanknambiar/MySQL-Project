export function isDateWithinProject(dueDate, project) {
  return dueDate >= project.start_date && dueDate <= project.deadline;
}

export function isValidProjectRange(startDate, deadline) {
  return startDate <= deadline;
}

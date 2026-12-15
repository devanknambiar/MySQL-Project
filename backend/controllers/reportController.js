import * as analytics from '../models/analyticsModel.js';

export async function employeeWorkload(req, res) {
  res.json(await analytics.employeeWorkloadReport());
}

export async function projectCompletion(req, res) {
  res.json(await analytics.projectCompletionReport());
}

export async function overdue(req, res) {
  res.json(await analytics.overdueReport());
}

export async function employeeRanking(req, res) {
  res.json(await analytics.employeeRanking());
}

export async function additional(req, res) {
  res.json(await analytics.additionalReports());
}

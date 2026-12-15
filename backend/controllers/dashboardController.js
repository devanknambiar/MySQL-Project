import * as analytics from '../models/analyticsModel.js';

export async function getSummary(req, res) {
  res.json(await analytics.summary());
}

export async function getWorkload(req, res) {
  res.json(await analytics.workload());
}

export async function getCompletion(req, res) {
  res.json(await analytics.completion());
}

export async function getPriority(req, res) {
  res.json(await analytics.priority());
}

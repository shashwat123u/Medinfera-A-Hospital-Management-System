const service = require('./fracture-scans.service');
const response = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');

const getScans = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  response.success(res, await service.getScans(req.user));
});

const getScan = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  response.success(res, await service.getScan(req.params.id, req.user));
});

const analyzeScan = asyncHandler(async (req, res) => {
  response.created(res, await service.analyzeScan(req.body, req.user), 'X-ray analyzed; clinician review required');
});

const sendScan = asyncHandler(async (req, res) => {
  response.success(res, await service.sendScan(req.params.id, req.body, req.user), 'Report sent to patient');
});

module.exports = { getScans, getScan, analyzeScan, sendScan };

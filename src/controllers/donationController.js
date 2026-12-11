'use strict';

const { Case, Donation } = require('../models');
const ApiError = require('../utils/ApiError');
const { mapDonation } = require('../utils/helpers');

async function myDonations(req, res) {
  const rows = await Donation.find({ donor_id: req.user.id }).sort({ created_at: -1 }).lean();
  res.json({ success: true, data: { donations: rows.map(mapDonation) } });
}

async function caseDonations(req, res) {
  const caseRow = await Case.findOne({ id: req.params.caseId }).lean();
  if (!caseRow) throw ApiError.notFound('Case not found.');
  if (req.user.role === 'hospital' && caseRow.hospital_id !== req.user.id) {
    throw ApiError.forbidden('You can only view donations for your own cases.');
  }
  const rows = await Donation.find({ case_id: caseRow.id }).sort({ created_at: -1 }).lean();
  res.json({ success: true, data: { donations: rows.map(mapDonation) } });
}

module.exports = { myDonations, caseDonations };

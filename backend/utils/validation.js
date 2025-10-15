const Joi = require('joi');

const basicDetailsSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  mobilePhone: Joi.string().pattern(/^[0-9+\-\s()]{10,15}$/).optional().allow(''),
  pan: Joi.string().alphanum().min(1).max(20).required(),
  creditScore: Joi.number().integer().min(300).max(900).optional()
});

const reportSummarySchema = Joi.object({
  totalAccounts: Joi.number().integer().min(0).required(),
  activeAccounts: Joi.number().integer().min(0).required(),
  closedAccounts: Joi.number().integer().min(0).required(),
  currentBalance: Joi.number().min(0).required(),
  securedAmount: Joi.number().min(0).required(),
  unsecuredAmount: Joi.number().min(0).required(),
  last7DaysEnquiries: Joi.number().integer().min(0).required()
});

const creditAccountSchema = Joi.object({
  type: Joi.string().optional(),
  bank: Joi.string().optional(),
  address: Joi.string().optional(),
  accountNumber: Joi.string().optional(),
  amountOverdue: Joi.number().min(0).optional(),
  currentBalance: Joi.number().min(0).optional()
});

function validateXMLData(data) {
  const errors = [];
  
  // Validate basic details
  const basicValidation = basicDetailsSchema.validate(data.basicDetails, { abortEarly: false });
  if (basicValidation.error) {
    errors.push(...basicValidation.error.details.map(detail => `Basic Details: ${detail.message}`));
  }
  
  // Validate report summary
  const summaryValidation = reportSummarySchema.validate(data.reportSummary, { abortEarly: false });
  if (summaryValidation.error) {
    errors.push(...summaryValidation.error.details.map(detail => `Report Summary: ${detail.message}`));
  }
  
  // Validate credit accounts
  if (data.creditAccounts && Array.isArray(data.creditAccounts)) {
    data.creditAccounts.forEach((account, index) => {
      const accountValidation = creditAccountSchema.validate(account, { abortEarly: false });
      if (accountValidation.error) {
        errors.push(...accountValidation.error.details.map(detail => `Account ${index + 1}: ${detail.message}`));
      }
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors: errors
  };
}

module.exports = { validateXMLData };
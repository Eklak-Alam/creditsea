const express = require('express');
const { pool } = require('../config/database');

const router = express.Router();

// Get all reports
router.get('/', async (req, res) => {
  try {
    console.log('Fetching reports from database...');
    
    const [reports] = await pool.execute(`
      SELECT 
        id, pan, name, mobile_phone, credit_score, total_accounts, active_accounts,
        closed_accounts, current_balance, secured_amount, unsecured_amount,
        last_7_days_enquiries, credit_accounts, created_at, updated_at
      FROM reports 
      ORDER BY created_at DESC
    `);

    console.log(`Found ${reports.length} reports in database`);

    const formattedReports = reports.map(report => {
      let creditAccounts = [];
      try {
        if (report.credit_accounts) {
          creditAccounts = typeof report.credit_accounts === 'string' 
            ? JSON.parse(report.credit_accounts) 
            : report.credit_accounts;
        }
      } catch (error) {
        console.warn('Error parsing credit accounts for report', report.id, error);
        creditAccounts = [];
      }

      return {
        ...report,
        credit_accounts: creditAccounts,
        // Ensure numbers are properly formatted
        current_balance: Number(report.current_balance) || 0,
        secured_amount: Number(report.secured_amount) || 0,
        unsecured_amount: Number(report.unsecured_amount) || 0,
        credit_score: Number(report.credit_score) || 0,
        total_accounts: Number(report.total_accounts) || 0,
        active_accounts: Number(report.active_accounts) || 0,
        closed_accounts: Number(report.closed_accounts) || 0,
        last_7_days_enquiries: Number(report.last_7_days_enquiries) || 0
      };
    });

    console.log('Sending formatted reports:', formattedReports.length);
    res.json({ 
      success: true,
      reports: formattedReports,
      count: formattedReports.length
    });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch reports',
      details: error.message 
    });
  }
});

// Get report by ID
router.get('/:id', async (req, res) => {
  try {
    const [reports] = await pool.execute(
      'SELECT * FROM reports WHERE id = ?',
      [req.params.id]
    );

    if (reports.length === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const report = reports[0];
    let creditAccounts = [];
    try {
      if (report.credit_accounts) {
        creditAccounts = typeof report.credit_accounts === 'string' 
          ? JSON.parse(report.credit_accounts) 
          : report.credit_accounts;
      }
    } catch (error) {
      console.warn('Error parsing credit accounts:', error);
      creditAccounts = [];
    }

    const formattedReport = {
      ...report,
      credit_accounts: creditAccounts,
      current_balance: Number(report.current_balance) || 0,
      secured_amount: Number(report.secured_amount) || 0,
      unsecured_amount: Number(report.unsecured_amount) || 0
    };

    res.json({ 
      success: true,
      report: formattedReport 
    });
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

// Delete report
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.execute(
      'DELETE FROM reports WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json({ success: true, message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Delete report error:', error);
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

module.exports = router;
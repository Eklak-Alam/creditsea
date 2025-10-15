const express = require('express');
const multer = require('multer');
const path = require('path');
const xml2js = require('xml2js');
const XLSX = require('xlsx');
const fs = require('fs').promises;
const { pool } = require('../config/database');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
const ensureUploadsDir = async () => {
  try {
    await fs.access(uploadsDir);
  } catch (error) {
    await fs.mkdir(uploadsDir, { recursive: true });
  }
};

ensureUploadsDir();

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// Updated file filter to accept both XML and Excel
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'text/xml', 
    'application/xml', 
    'application/x-xml',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // Excel
    'application/vnd.ms-excel' // Old Excel
  ];
  
  const fileExt = path.extname(file.originalname).toLowerCase();
  
  console.log('File details:', {
    originalname: file.originalname,
    mimetype: file.mimetype,
    extension: fileExt
  });

  if (allowedMimeTypes.includes(file.mimetype) || 
      fileExt === '.xml' || 
      fileExt === '.xlsx' || 
      fileExt === '.xls') {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Only XML and Excel files are allowed. Received: ${file.mimetype}`), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB for Excel files
  }
});

// In your routes/upload.js - Update the processExcelFile function
async function processExcelFile(filePath) {
  try {
    console.log('Processing Excel file...');
    
    // Read Excel file
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet);
    console.log('Excel data raw:', jsonData);
    
    if (!jsonData || jsonData.length === 0) {
      throw new Error('Excel file is empty or no data found');
    }
    
    // Process each row
    const processedData = jsonData.map((row, index) => {
      console.log(`Processing row ${index + 1}:`, row);
      
      // Enhanced mapping with more column name variations
      const pan = row.PAN || row.Pan || row.pan || row['PAN Number'] || 'UNKNOWN_PAN';
      const name = row.Name || row['Customer Name'] || row['Full Name'] || row.name || 'Unknown';
      const mobile = row.Mobile || row.Phone || row['Mobile Phone'] || row['Contact Number'] || row.mobile_phone || '';
      
      // Convert amounts - handle different formats
      const currentBalance = convertToNumber(row['Current Balance'] || row['Total Balance'] || row.current_balance || 0);
      const securedAmount = convertToNumber(row['Secured Amount'] || row['Secured Accounts'] || row.secured_amount || 0);
      const unsecuredAmount = convertToNumber(row['Unsecured Amount'] || row['Unsecured Accounts'] || row.unsecured_amount || 0);
      
      // Handle credit accounts - try to parse from different columns
      let creditAccounts = [];
      try {
        if (row['Credit Accounts']) {
          creditAccounts = typeof row['Credit Accounts'] === 'string' 
            ? JSON.parse(row['Credit Accounts']) 
            : row['Credit Accounts'];
        } else if (row.credit_accounts) {
          creditAccounts = typeof row.credit_accounts === 'string'
            ? JSON.parse(row.credit_accounts)
            : row.credit_accounts;
        } else if (row['Credit Cards'] || row['Banks of Credit Cards']) {
          // Create credit account from card/bank info
          const cards = (row['Credit Cards'] || '').split(',').map(card => card.trim()).filter(Boolean);
          const banks = (row['Banks of Credit Cards'] || '').split(',').map(bank => bank.trim()).filter(Boolean);
          
          creditAccounts = cards.map((card, idx) => ({
            bank: banks[idx] || 'Unknown Bank',
            type: 'Credit Card',
            accountName: card,
            currentBalance: 0
          }));
        }
      } catch (error) {
        console.warn('Error parsing credit accounts:', error);
        creditAccounts = [];
      }
      
      return {
        pan: pan,
        name: name,
        mobile_phone: mobile,
        credit_score: parseInt(row['Credit Score'] || row.Score || row.credit_score || 0),
        total_accounts: parseInt(row['Total Accounts'] || row.total_accounts || 0),
        active_accounts: parseInt(row['Active Accounts'] || row.active_accounts || 0),
        closed_accounts: parseInt(row['Closed Accounts'] || row.closed_accounts || 0),
        current_balance: currentBalance,
        secured_amount: securedAmount,
        unsecured_amount: unsecuredAmount,
        last_7_days_enquiries: parseInt(row['Last 7 Days Enquiries'] || row.last_7_days_enquiries || 0),
        credit_accounts: creditAccounts
      };
    });
    
    console.log('Processed data:', processedData);
    return processedData;
  } catch (error) {
    console.error('Error processing Excel file:', error);
    throw new Error(`Failed to process Excel file: ${error.message}`);
  }
}

// Helper function to convert various number formats
function convertToNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    // Remove currency symbols, commas, and convert to number
    const cleaned = value.replace(/[₹,]/g, '').trim();
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  }
  return 0;
}

// Function to process XML files
async function processXmlFile(filePath) {
  try {
    console.log('Processing XML file...');
    
    const xmlData = await fs.readFile(filePath, 'utf8');
    console.log('XML content (first 500 chars):', xmlData.substring(0, 500));

    const parser = new xml2js.Parser({ 
      explicitArray: false,
      mergeAttrs: true,
      explicitRoot: false
    });
    
    const result = await parser.parseStringPromise(xmlData);
    console.log('Parsed XML structure:', Object.keys(result));

    const reportData = extractReportData(result);
    return [reportData]; // Return as array for consistency
  } catch (error) {
    console.error('Error processing XML file:', error);
    throw new Error(`Failed to process XML file: ${error.message}`);
  }
}

// Enhanced XML data extraction
function extractReportData(xmlResult) {
  console.log('Raw XML result:', JSON.stringify(xmlResult, null, 2));
  
  try {
    // Try different possible XML structures
    const root = xmlResult.Root || xmlResult.Report || xmlResult.CreditReport || xmlResult;
    
    // Extract basic information
    const personalInfo = root.PersonalInfo || root.Borrower || root.Individual || {};
    const accountSummary = root.AccountSummary || root.Summary || root.CreditSummary || {};
    const enquiries = root.Enquiries || root.Inquiries || {};
    
    return {
      pan: personalInfo.PAN || personalInfo.Pan || root.PAN || 'UNKNOWN_PAN',
      name: personalInfo.Name || personalInfo.FullName || root.Name || 'Unknown',
      mobile_phone: personalInfo.Mobile || personalInfo.Phone || personalInfo.MobilePhone || '',
      credit_score: parseInt(personalInfo.CreditScore || accountSummary.Score || root.Score || 0),
      total_accounts: parseInt(accountSummary.TotalAccounts || accountSummary.Total || 0),
      active_accounts: parseInt(accountSummary.ActiveAccounts || accountSummary.Active || 0),
      closed_accounts: parseInt(accountSummary.ClosedAccounts || accountSummary.Closed || 0),
      current_balance: parseFloat(accountSummary.CurrentBalance || accountSummary.Balance || 0),
      secured_amount: parseFloat(accountSummary.SecuredAmount || accountSummary.Secured || 0),
      unsecured_amount: parseFloat(accountSummary.UnsecuredAmount || accountSummary.Unsecured || 0),
      last_7_days_enquiries: parseInt(enquiries.Last7Days || enquiries.Recent || 0),
      credit_accounts: accountSummary.CreditAccounts || []
    };
  } catch (error) {
    console.error('Error extracting data from XML:', error);
    
    // Fallback: try to get any data available
    return {
      pan: 'FALLBACK_PAN',
      name: 'Fallback Name',
      mobile_phone: '',
      credit_score: 0,
      total_accounts: 0,
      active_accounts: 0,
      closed_accounts: 0,
      current_balance: 0,
      secured_amount: 0,
      unsecured_amount: 0,
      last_7_days_enquiries: 0,
      credit_accounts: []
    };
  }
}

// Upload endpoint - now handles both XML and Excel
router.post('/', upload.single('xmlFile'), async (req, res) => {
  let filePath = null;
  
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        error: 'No file uploaded. Please select an XML or Excel file.' 
      });
    }

    filePath = req.file.path;
    const fileExt = path.extname(req.file.originalname).toLowerCase();
    
    console.log('Processing file:', req.file.originalname, 'Type:', fileExt);

    let processedData = [];

    // Process based on file type
    if (fileExt === '.xlsx' || fileExt === '.xls') {
      processedData = await processExcelFile(filePath);
    } else if (fileExt === '.xml') {
      processedData = await processXmlFile(filePath);
    } else {
      throw new Error('Unsupported file format');
    }

    console.log('Processed data count:', processedData.length);

    // Save to database
    const connection = await pool.getConnection();
    let savedCount = 0;
    
    try {
      for (const reportData of processedData) {
        // Validate required fields
        if (!reportData.pan || reportData.pan === 'UNKNOWN_PAN') {
          console.warn('Skipping record without PAN:', reportData);
          continue;
        }

        const [result] = await connection.execute(
          `INSERT INTO reports (
            pan, name, mobile_phone, credit_score, total_accounts, 
            active_accounts, closed_accounts, current_balance, 
            secured_amount, unsecured_amount, last_7_days_enquiries,
            credit_accounts
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
          ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            mobile_phone = VALUES(mobile_phone),
            credit_score = VALUES(credit_score),
            total_accounts = VALUES(total_accounts),
            active_accounts = VALUES(active_accounts),
            closed_accounts = VALUES(closed_accounts),
            current_balance = VALUES(current_balance),
            secured_amount = VALUES(secured_amount),
            unsecured_amount = VALUES(unsecured_amount),
            last_7_days_enquiries = VALUES(last_7_days_enquiries),
            credit_accounts = VALUES(credit_accounts),
            updated_at = CURRENT_TIMESTAMP`,
          [
            reportData.pan,
            reportData.name,
            reportData.mobile_phone,
            reportData.credit_score,
            reportData.total_accounts,
            reportData.active_accounts,
            reportData.closed_accounts,
            reportData.current_balance,
            reportData.secured_amount,
            reportData.unsecured_amount,
            reportData.last_7_days_enquiries,
            JSON.stringify(reportData.credit_accounts)
          ]
        );
        
        savedCount++;
      }
      
      console.log(`Saved ${savedCount} records to database`);

      // Clean up uploaded file
      await fs.unlink(filePath);
      
      res.json({ 
        success: true, 
        message: `File processed successfully! ${savedCount} records saved to database.`,
        recordsProcessed: savedCount,
        totalRecords: processedData.length
      });
      
    } finally {
      connection.release();
    }
    
  } catch (error) {
    console.error('Upload processing error:', error);
    
    // Clean up file on error
    if (filePath) {
      try {
        await fs.unlink(filePath);
      } catch (cleanupError) {
        console.error('File cleanup error:', cleanupError);
      }
    }
    
    res.status(500).json({ 
      success: false,
      error: 'Failed to process file',
      details: error.message,
      suggestion: 'Please check if the file format is correct and contains valid credit report data'
    });
  }
});

module.exports = router;
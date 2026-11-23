/**
 * =========================================================================
 * ANVION IT SERVICES - GOOGLE SHEETS FORM SYNC AUTOMATION SCRIPT
 * =========================================================================
 * Target Spreadsheet:
 * https://docs.google.com/spreadsheets/d/1-kyVXnl-MqGwpkdFyWk-07T26S0IRKmunHyVuSKCW9c/edit?usp=sharing
 *
 * HOW TO INSTALL IN 1 MINUTE:
 * 1. Open the Google Sheet above.
 * 2. In the top menu, click: Extensions -> Apps Script.
 * 3. Delete any default code in the editor, and paste this ENTIRE script.
 * 4. Click the "Save" icon (or press Ctrl+S).
 * 5. Run the function "initialSetup" once from the toolbar to automatically
 *    create the styled headers (Timestamp, Name, Email, Phone, Company, etc.).
 * 6. In the top right, click: Deploy -> New deployment.
 * 7. Click the Gear icon next to "Select type" -> choose "Web app".
 * 8. Set the following:
 *    - Description: "ANVION Contact Form Sync"
 *    - Execute as: "Me (your email)"
 *    - Who has access: "Anyone" (IMPORTANT!)
 * 9. Click "Deploy", authorize access with your Google account.
 * 10. Copy the generated "Web App URL" (starts with https://script.google.com/macros/s/...)
 *     and paste it into your .env file or website settings.
 * =========================================================================
 */

// 1. One-time Setup: Creates formatted header row if sheet is fresh
function initialSetup() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.setName("Contact Inquiries");

  var headers = [
    "Timestamp (IST)",
    "Full Name",
    "Email Address",
    "Phone / WhatsApp",
    "Company / Organization",
    "Service Domain",
    "Budget Range",
    "Project Scope / Message"
  ];

  // Set headers in Row 1
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // Style header row (ANVION Blue #007BFF with white bold text)
  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setBackground("#007BFF");
  headerRange.setFontColor("#FFFFFF");
  headerRange.setFontWeight("bold");
  headerRange.setFontFamily("Arial");
  headerRange.setFontSize(10);
  headerRange.setHorizontalAlignment("center");
  headerRange.setVerticalAlignment("middle");
  sheet.setRowHeight(1, 35);

  // Freeze header row
  sheet.setFrozenRows(1);

  // Auto-fit column widths
  for (var col = 1; col <= headers.length; col++) {
    sheet.autoResizeColumn(col);
  }

  Logger.log("ANVION Contact Sheet headers successfully initialized!");
}

// 2. HTTP POST Handler: Receives contact form submissions and appends to sheet
function doPost(e) {
  var lock = LockService.getScriptLock();
  // Wait up to 10 seconds for concurrent submissions
  lock.tryLock(10000);

  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Parse incoming data (supports JSON body and form-urlencoded parameters)
    var data = {};
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        // Fallback for URL-encoded parameters
        data = e.parameter || {};
      }
    } else if (e.parameter) {
      data = e.parameter;
    }

    // Format current timestamp in Indian Standard Time (IST)
    var timestamp = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");

    var row = [
      data.timestamp || timestamp,
      data.name || "Anonymous",
      data.email || "",
      data.phone || "",
      data.company || "",
      data.service || data.serviceCategory || "General Inquiry",
      data.budget || "Unspecified",
      data.message || data.scope || ""
    ];

    // Append the row to the Google Sheet
    sheet.appendRow(row);

    var lastRow = sheet.getLastRow();

    // Format data row alignment
    sheet.getRange(lastRow, 1).setHorizontalAlignment("center");
    sheet.getRange(lastRow, 3).setFontColor("#0056b3"); // subtle blue for email

    // Optional: Send instant email alert to ANVION Admin
    try {
      var adminEmail = "anvionitservices@gmail.com";
      var subject = "🚀 New Website Lead: " + (data.name || "Client") + " (" + (data.company || "General") + ")";
      var body = "You have received a new contact submission on the ANVION IT SERVICES website.\n\n" +
                 "• Name: " + (data.name || "") + "\n" +
                 "• Email: " + (data.email || "") + "\n" +
                 "• Phone: " + (data.phone || "") + "\n" +
                 "• Company: " + (data.company || "") + "\n" +
                 "• Service: " + (data.service || data.serviceCategory || "") + "\n" +
                 "• Budget: " + (data.budget || "") + "\n" +
                 "• Scope / Message: " + (data.message || data.scope || "") + "\n\n" +
                 "View all leads in Google Sheets:\n" +
                 SpreadsheetApp.getActiveSpreadsheet().getUrl();

      MailApp.sendEmail(adminEmail, subject, body);
    } catch (mailErr) {
      Logger.log("Email notification skipped: " + mailErr.message);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ result: "success", row: lastRow }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: "error", message: error.message }))
      .setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}

// 3. HTTP GET Handler: Health check test in browser
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: "online",
      service: "ANVION IT SERVICES - Google Sheets Sync Engine",
      targetSpreadsheet: SpreadsheetApp.getActiveSpreadsheet().getName(),
      timestamp: Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss")
    }))
    .setMimeType(ContentService.MimeType.JSON);
}


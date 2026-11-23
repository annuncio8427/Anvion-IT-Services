/**
 * =========================================================================
 * ANVION IT SERVICES - PRODUCTION GOOGLE SHEETS SYNC SCRIPT
 * =========================================================================
 * Target Spreadsheet:
 * https://docs.google.com/spreadsheets/d/1-kyVXnl-MqGwpkdFyWk-07T26S0IRKmunHyVuSKCW9c/edit?usp=sharing
 *
 * HOW TO INSTALL IN 1 MINUTE:
 * 1. Open your Google Sheet above.
 * 2. In the top menu, click: Extensions -> Apps Script.
 * 3. Delete any previous code in the editor, and paste this ENTIRE script.
 * 4. Click the "Save" icon (Ctrl + S).
 * 5. Run the function "initialSetup" once from the toolbar to automatically
 *    format all 15 required headers with ANVION Blue styling.
 * 6. In the top right, click: Deploy -> Manage deployments -> Edit (pencil icon)
 *    -> Version: "New version" -> Deploy.
 * =========================================================================
 */

// Master list of all required and tracked fields for ANVION IT SERVICES
var ANVION_SHEET_HEADERS = [
  "Timestamp (IST)",               // Col 1: Submission date and time in IST
  "Enquiry ID",                    // Col 2: Unique Tracking Reference (e.g. ANV-ENQ-XXXX)
  "Form Source",                   // Col 3: "Start a Project" or "Contact Form"
  "Full Name",                     // Col 4: * REQUIRED: Lead / Client Name
  "Email Address",                 // Col 5: * REQUIRED: Contact Email
  "Phone / WhatsApp",              // Col 6: * REQUIRED: Direct Contact Phone / WhatsApp
  "Company / Organization",        // Col 7: Business or Enterprise Name
  "Country",                       // Col 8: Client Country (Default: India)
  "Service Category",              // Col 9: * REQUIRED: Website, Mobile App, AI, etc.
  "Budget Range",                  // Col 10: Estimated project budget
  "Timeline",                      // Col 11: Desired project delivery timeline
  "Pages / Scope",                 // Col 12: Scope (e.g. 1-5 Pages, Custom Web App)
  "Preferred Tech",                // Col 13: Desired tech stack (React, Flutter, etc.)
  "Project Scope / Message",       // Col 14: * REQUIRED: Detailed project brief / message
  "Lead Status"                    // Col 15: Status (NEW, IN REVIEW, CONTACTED, etc.)
];

/**
 * 1. Initial Setup: Formats row 1 with all 15 required headers, colors and column widths
 */
function initialSetup() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.setName("Contact Inquiries");

  // Write headers in Row 1
  sheet.getRange(1, 1, 1, ANVION_SHEET_HEADERS.length).setValues([ANVION_SHEET_HEADERS]);

  // Style header row (ANVION Blue #007BFF with white bold text)
  var headerRange = sheet.getRange(1, 1, 1, ANVION_SHEET_HEADERS.length);
  headerRange.setBackground("#007BFF");
  headerRange.setFontColor("#FFFFFF");
  headerRange.setFontWeight("bold");
  headerRange.setFontFamily("Arial");
  headerRange.setFontSize(10);
  headerRange.setHorizontalAlignment("center");
  headerRange.setVerticalAlignment("middle");
  sheet.setRowHeight(1, 38);

  // Freeze header row
  sheet.setFrozenRows(1);

  // Auto-fit column widths
  for (var col = 1; col <= ANVION_SHEET_HEADERS.length; col++) {
    sheet.autoResizeColumn(col);
  }

  Logger.log("ANVION Contact Sheet headers successfully initialized with " + ANVION_SHEET_HEADERS.length + " columns!");
}

/**
 * Ensures headers exist on the active sheet
 */
function ensureHeaders(sheet) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0 || sheet.getLastRow() === 0) {
    initialSetup();
    return ANVION_SHEET_HEADERS;
  }

  var existing = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var existingLower = existing.map(function(h) { return String(h).trim().toLowerCase(); });

  // If Enquiry ID or at least 12 columns exist, use existing column order
  if (existingLower.indexOf("enquiry id") !== -1 && existing.length >= 10) {
    return existing;
  }

  // Otherwise, automatically upgrade row 1 to include all 15 required headers
  sheet.getRange(1, 1, 1, ANVION_SHEET_HEADERS.length).setValues([ANVION_SHEET_HEADERS]);
  var headerRange = sheet.getRange(1, 1, 1, ANVION_SHEET_HEADERS.length);
  headerRange.setBackground("#007BFF");
  headerRange.setFontColor("#FFFFFF");
  headerRange.setFontWeight("bold");
  headerRange.setFontFamily("Arial");
  headerRange.setFontSize(10);
  headerRange.setHorizontalAlignment("center");
  headerRange.setVerticalAlignment("middle");
  sheet.setRowHeight(1, 38);
  sheet.setFrozenRows(1);
  return ANVION_SHEET_HEADERS;
}

/**
 * 2. HTTP POST Handler: Receives lead submissions and appends them to Google Sheet
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var headers = ensureHeaders(sheet);

    // Parse incoming JSON or form parameters
    var data = {};
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter || {};
      }
    } else if (e.parameter) {
      data = e.parameter;
    }

    // Format current timestamp in Indian Standard Time (IST)
    var timestamp = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss");

    // Check required fields
    var hasName = !!(data.name && String(data.name).trim());
    var hasEmail = !!(data.email && String(data.email).trim());
    var hasPhone = !!(data.phone && String(data.phone).trim());
    var isMissingRequired = !hasName || (!hasEmail && !hasPhone);

    var leadStatus = isMissingRequired
      ? "⚠️ Incomplete Lead"
      : (data.status || "NEW");

    // Comprehensive field mapping
    var fieldMap = {
      "timestamp (ist)": data.timestamp || timestamp,
      "enquiry id": data.enquiryId || data.id || "N/A",
      "form source": data.source || (data.enquiryId ? "Start a Project" : "Contact Form"),
      "full name": data.name || (isMissingRequired ? "[Missing Name]" : "Anonymous"),
      "email address": data.email || "",
      "phone / whatsapp": data.phone || "",
      "company / organization": data.company || "",
      "country": data.country || "India",
      "service category": data.service || data.serviceCategory || "General Inquiry",
      "budget range": data.budget || "Unspecified",
      "timeline": data.timeline || "",
      "pages / scope": data.pageCount || data.scope || "",
      "preferred tech": data.preferredTech || "",
      "project scope / message": data.message || data.description || data.scope || "",
      "lead status": leadStatus
    };

    // Dynamically match row values to headers in the sheet
    var row = [];
    for (var i = 0; i < headers.length; i++) {
      var headerText = String(headers[i]).trim().toLowerCase();
      var val = fieldMap[headerText];

      if (val === undefined) {
        // Fallback fuzzy matching
        if (headerText.indexOf("time") !== -1 || headerText.indexOf("date") !== -1) val = data.timestamp || timestamp;
        else if (headerText.indexOf("id") !== -1 || headerText.indexOf("ref") !== -1) val = data.enquiryId || "N/A";
        else if (headerText.indexOf("source") !== -1) val = data.source || "Website";
        else if (headerText.indexOf("name") !== -1) val = data.name || "";
        else if (headerText.indexOf("email") !== -1 || headerText.indexOf("mail") !== -1) val = data.email || "";
        else if (headerText.indexOf("phone") !== -1 || headerText.indexOf("whatsapp") !== -1) val = data.phone || "";
        else if (headerText.indexOf("company") !== -1 || headerText.indexOf("org") !== -1) val = data.company || "";
        else if (headerText.indexOf("country") !== -1) val = data.country || "India";
        else if (headerText.indexOf("service") !== -1 || headerText.indexOf("domain") !== -1) val = data.service || data.serviceCategory || "";
        else if (headerText.indexOf("budget") !== -1) val = data.budget || "";
        else if (headerText.indexOf("timeline") !== -1) val = data.timeline || "";
        else if (headerText.indexOf("page") !== -1 || headerText.indexOf("scope") !== -1) val = data.pageCount || data.scope || "";
        else if (headerText.indexOf("tech") !== -1) val = data.preferredTech || "";
        else if (headerText.indexOf("message") !== -1 || headerText.indexOf("desc") !== -1) val = data.message || data.description || "";
        else if (headerText.indexOf("status") !== -1) val = leadStatus;
        else val = "";
      }
      row.push(val);
    }

    // Append the row to Google Sheet
    sheet.appendRow(row);
    var lastRow = sheet.getLastRow();

    // Style the new row
    sheet.getRange(lastRow, 1).setHorizontalAlignment("center");
    if (data.email) {
      sheet.getRange(lastRow, 5).setFontColor("#0056b3"); // subtle blue for email
    }

    // Optional email notification to ANVION Admin
    try {
      var adminEmail = "anvionitservices@gmail.com";
      var subject = "🚀 New Lead: " + (data.name || "Client") + " (" + (data.service || data.serviceCategory || "IT Service") + ")";
      var body = "You have received a new lead on ANVION IT SERVICES.\n\n" +
                 "• Enquiry ID: " + (data.enquiryId || "N/A") + "\n" +
                 "• Source: " + (data.source || "Website") + "\n" +
                 "• Name: " + (data.name || "") + "\n" +
                 "• Email: " + (data.email || "") + "\n" +
                 "• Phone: " + (data.phone || "") + "\n" +
                 "• Company: " + (data.company || "N/A") + "\n" +
                 "• Country: " + (data.country || "India") + "\n" +
                 "• Service: " + (data.service || data.serviceCategory || "") + "\n" +
                 "• Budget: " + (data.budget || "") + "\n" +
                 "• Timeline: " + (data.timeline || "N/A") + "\n" +
                 "• Scope / Pages: " + (data.pageCount || data.scope || "N/A") + "\n" +
                 "• Preferred Tech: " + (data.preferredTech || "N/A") + "\n" +
                 "• Message / Scope: " + (data.message || data.description || "") + "\n\n" +
                 "View your leads in Google Sheets:\n" +
                 SpreadsheetApp.getActiveSpreadsheet().getUrl();

      MailApp.sendEmail(adminEmail, subject, body);
    } catch (mailErr) {
      Logger.log("Email notification skipped: " + mailErr.message);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ result: "success", row: lastRow, enquiryId: data.enquiryId || "" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: "error", message: error.message }))
      .setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}

/**
 * 3. HTTP GET Handler: Health check test in browser
 */
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: "online",
      service: "ANVION IT SERVICES - Google Sheets Sync Engine",
      targetSpreadsheet: SpreadsheetApp.getActiveSpreadsheet().getName(),
      totalColumns: ANVION_SHEET_HEADERS.length,
      columns: ANVION_SHEET_HEADERS,
      timestamp: Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss")
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

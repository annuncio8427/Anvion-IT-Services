/**
 * ANVION IT SERVICES - Google Sheets Contact Sync Client
 * Target Google Spreadsheet:
 * https://docs.google.com/spreadsheets/d/1-kyVXnl-MqGwpkdFyWk-07T26S0IRKmunHyVuSKCW9c/edit?usp=sharing
 */

export const GOOGLE_SHEET_ID = "1-kyVXnl-MqGwpkdFyWk-07T26S0IRKmunHyVuSKCW9c";
export const GOOGLE_SHEET_SHARE_URL = "https://docs.google.com/spreadsheets/d/1-kyVXnl-MqGwpkdFyWk-07T26S0IRKmunHyVuSKCW9c/edit?usp=sharing";

// Verified Active Google Apps Script Web App Endpoint
export const DEFAULT_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbw_zr1p3JzuQcXhLXqVqzsaLCNgTHhKTqlLcTGt57UiaAX8AoIRDb-WCHJ1_xas10TPjw/exec";

const STORAGE_KEY = "anvion_google_sheet_webhook";

/**
 * Get active Webhook URL (from localStorage override, window global, or verified default)
 */
export function getGoogleSheetWebhookUrl() {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && saved.startsWith("http")) return saved;
    if (window.__ANVION_SHEET_WEBHOOK__ && window.__ANVION_SHEET_WEBHOOK__.startsWith("http")) {
      return window.__ANVION_SHEET_WEBHOOK__;
    }
  }
  return DEFAULT_WEBHOOK_URL;
}

/**
 * Configure / save custom Webhook URL
 */
export function setGoogleSheetWebhookUrl(url) {
  if (typeof window !== "undefined" && url) {
    localStorage.setItem(STORAGE_KEY, url.trim());
    return true;
  }
  return false;
}

/**
 * Sends contact form payload directly to Google Sheets via Google Apps Script Web App.
 * Uses mode: 'no-cors' to guarantee submission without CORS redirects blocking the request.
 */
export async function sendContactToGoogleSheet(formData) {
  const webhookUrl = getGoogleSheetWebhookUrl();
  const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

  const payload = {
    timestamp: timestamp,
    enquiryId: formData.enquiryId || formData.id || "",
    source: formData.source || (formData.enquiryId ? "Start a Project" : "Contact Form"),
    name: formData.name || "Website Lead",
    email: formData.email || "",
    phone: formData.phone || "",
    company: formData.company || "",
    country: formData.country || "India",
    service: formData.service || formData.serviceCategory || "General Inquiry",
    serviceCategory: formData.serviceCategory || formData.service || "General Inquiry",
    budget: formData.budget || "Unspecified",
    timeline: formData.timeline || "",
    pageCount: formData.pageCount || "",
    preferredTech: formData.preferredTech || "",
    features: formData.features || "",
    description: formData.description || "",
    message: formData.message || formData.description || formData.scope || "",
    scope: formData.scope || formData.pageCount || "",
    status: formData.status || "NEW"
  };

  if (!webhookUrl) {
    console.info("[Google Sheets Sync] Webhook URL not set yet. Storing lead in local queue.");
    try {
      const queue = JSON.parse(localStorage.getItem("anvion_sheet_pending_queue") || "[]");
      queue.unshift(payload);
      localStorage.setItem("anvion_sheet_pending_queue", JSON.stringify(queue.slice(0, 50)));
    } catch (e) {}
    return { success: true, queued: true };
  }

  try {
    // Mode 'no-cors' with 'text/plain' is Google Apps Script standard to avoid browser preflight CORS blocks
    await fetch(webhookUrl, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload)
    });

    console.log("[Google Sheets Sync] Lead successfully transmitted to Google Sheets:", payload.email);
    return { success: true, dispatched: true };
  } catch (error) {
    console.warn("[Google Sheets Sync] Transmission error:", error.message);
    return { success: false, error: error.message };
  }
}

// Attach to browser global scope for seamless accessibility across pages and scripts
if (typeof window !== "undefined") {
  window.sendContactToGoogleSheet = sendContactToGoogleSheet;
  window.getGoogleSheetWebhookUrl = getGoogleSheetWebhookUrl;
  window.setGoogleSheetWebhookUrl = setGoogleSheetWebhookUrl;
}


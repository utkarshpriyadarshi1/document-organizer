import assert from "node:assert";
import { formatBytesToMB, formatBytesToGB, getFileIconClass, formatDate } from "./src/utils/formatters.js";
import { translate, translations } from "./src/utils/translations.js";

console.log("=== RUNNING FRONTEND AUTOMATED VERIFICATION SUITE ===");

// 1. Test Byte Formatters
console.log("1. Testing Byte Formatters...");
assert.strictEqual(formatBytesToMB(1048576), "1.00", "1MB in bytes should format to 1.00 MB");
assert.strictEqual(formatBytesToMB(2097152), "2.00", "2MB in bytes should format to 2.00 MB");
assert.strictEqual(formatBytesToGB(1073741824), "1.0", "1GB in bytes should format to 1.0 GB");
assert.strictEqual(formatBytesToMB(0), "0.00", "0 bytes should format to 0.00 MB");
assert.strictEqual(formatBytesToMB(null), "0.00", "null bytes should format to 0.00 MB");

// 2. Test File Icon Resolvers
console.log("2. Testing File Icon Resolvers...");
assert(getFileIconClass("application/pdf").includes("fa-file-pdf"), "PDF should resolve to fa-file-pdf");
assert(getFileIconClass("image/png").includes("fa-file-image"), "PNG should resolve to fa-file-image");
assert(getFileIconClass("application/vnd.openxmlformats-officedocument.wordprocessingml.document").includes("fa-file-word"), "Word should resolve to fa-file-word");
assert(getFileIconClass("unknown/binary").includes("fa-file"), "Generic should resolve to fa-file");

// 3. Test Date Formatter
console.log("3. Testing Date Formatter...");
assert.strictEqual(formatDate(null), "-", "null date should return hyphen");
assert(formatDate("2026-05-25").length > 0, "Valid date should return formatted date string");

// 4. Test i18n Translation & Interpolation
console.log("4. Testing i18n Translations...");
assert.strictEqual(translate("en", "localWorkstation"), "Local Workstation");
assert.strictEqual(translate("hi", "localWorkstation"), "स्थानीय कार्यस्थान");
assert.strictEqual(translate("en", "indexSize", { count: 42 }), "Index Size: 42 records");
assert.strictEqual(translate("hi", "indexSize", { count: 42 }), "इंडेक्स आकार: 42 रिकॉर्ड");
assert.strictEqual(translate("en", "healthHeading"), "Application Health & Metrics");
assert.strictEqual(translate("en", "pricingHeading"), "Plans & Pricing Tiers");
assert.strictEqual(translate("en", "welcomeNav"), "Welcome");

// 5. Test Directory Tree Builder Simulation
console.log("5. Testing Directory Tree Builder Logic...");
const sampleMeta = [
  { id: 1, storedPath: "organized/pdf/2026/05/annual_report.pdf", fileType: "pdf", fileSize: 1048576, hash: "hash1" },
  { id: 2, storedPath: "organized/png/2026/05/office_layout.png", fileType: "png", fileSize: 2048576, hash: "hash2" },
  { id: 3, storedPath: "organized/Finance/Invoices/2026/06/invoice_001.pdf", fileType: "pdf", fileSize: 512000, hash: "hash3" }
];

// Tree build logic mirroring WorkstationExplorer
const tree = { name: "organized", path: "organized", isFolder: true, children: {}, files: [] };
sampleMeta.forEach(meta => {
  const parts = meta.storedPath.replace(/^organized[\\/]/, "").split(/[\\/]/);
  const fileName = parts.pop();
  let current = tree;
  let currentPath = "organized";
  parts.forEach(part => {
    currentPath += `/${part}`;
    if (!current.children[part]) {
      current.children[part] = { name: part, path: currentPath, isFolder: true, children: {}, files: [] };
    }
    current = current.children[part];
  });
  current.files.push({ ...meta, displayName: fileName });
});

assert(tree.children["pdf"] !== undefined, "pdf folder should exist in tree");
assert(tree.children["png"] !== undefined, "png folder should exist in tree");
assert(tree.children["Finance"] !== undefined, "Finance category folder should exist in tree");
assert(tree.children["Finance"].children["Invoices"] !== undefined, "Invoices subcategory folder should exist in tree");
assert.strictEqual(tree.children["Finance"].children["Invoices"].children["2026"].children["06"].files[0].displayName, "invoice_001.pdf");

console.log("=== ALL AUTOMATED VERIFICATION TESTS PASSED SUCCESSFULLY! ===");


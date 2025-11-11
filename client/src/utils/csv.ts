/**
 * Escapes a CSV field value by:
 * - Wrapping in quotes if it contains commas, quotes, or newlines
 * - Doubling any quotes inside the value
 */
function escapeCSVField(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  
  const stringValue = String(value);
  
  // Check if field needs quoting (contains comma, quote, or newline)
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    // Double any existing quotes and wrap in quotes
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  
  return stringValue;
}

export interface CSVRow {
  date: string;
  type: string;
  category: string;
  amount: number | string; // Drizzle numeric type returns string to preserve precision
  note?: string | null;
}

/**
 * Converts an array of transaction objects to CSV format.
 * Returns a Blob ready for download.
 * Includes UTF-8 BOM for Excel compatibility.
 * 
 * @param rows - Array of transaction data to export
 * @returns Blob containing CSV data with UTF-8 encoding and BOM
 */
export function createCSVBlob(rows: CSVRow[]): Blob {
  // CSV header
  const headers = ['Date', 'Type', 'Category', 'Amount (INR)', 'Note'];
  const headerRow = headers.join(',');
  
  // Convert each row to CSV format
  const csvRows = rows.map(row => {
    const fields = [
      escapeCSVField(row.date),
      escapeCSVField(row.type),
      escapeCSVField(row.category),
      escapeCSVField(row.amount), // Raw number, no currency symbol
      escapeCSVField(row.note || ''),
    ];
    return fields.join(',');
  });
  
  // Combine header and data rows
  const csvContent = [headerRow, ...csvRows].join('\n');
  
  // Add UTF-8 BOM (\uFEFF) for Excel compatibility
  // This ensures Excel correctly interprets Unicode characters
  const csvWithBOM = '\uFEFF' + csvContent;
  
  // Create blob with UTF-8 encoding
  return new Blob([csvWithBOM], { type: 'text/csv;charset=utf-8' });
}

/**
 * Triggers a download of a Blob as a file.
 * 
 * @param blob - The Blob to download
 * @param filename - Name for the downloaded file
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  
  // Cleanup
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

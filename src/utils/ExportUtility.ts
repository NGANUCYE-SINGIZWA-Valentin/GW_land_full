import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { AdminListing, MyListing } from '@/api/types';

/**
 * Enhanced export utilities for GW Land dashboards (CSV & PDF)
 */

export interface ExportColumn<T> {
  header: string;
  key: string;
  format?: (row: T) => string;
}

/**
 * Universal CSV Export with UTF-8 BOM for flawless Excel & Google Sheets compatibility
 */
export function exportToCSV<T extends Record<string, any>>(
  data: T[],
  filename: string,
  customColumns?: ExportColumn<T>[]
) {
  if (!data || data.length === 0) {
    alert('No data available to export.');
    return;
  }

  let headers: string[] = [];
  let rows: string[][] = [];

  if (customColumns && customColumns.length > 0) {
    headers = customColumns.map((col) => col.header);
    rows = data.map((row) =>
      customColumns.map((col) => {
        if (col.format) return col.format(row);
        const val = row[col.key];
        return val !== undefined && val !== null ? String(val) : '';
      })
    );
  } else {
    headers = Object.keys(data[0]);
    rows = data.map((row) =>
      headers.map((key) => {
        const val = row[key];
        return val !== undefined && val !== null ? String(val) : '';
      })
    );
  }

  const csvRows: string[] = [];
  csvRows.push(headers.map((h) => `"${h.replace(/"/g, '""')}"`).join(','));

  for (const row of rows) {
    const escaped = row.map((cell) => `"${(cell ?? '').replace(/"/g, '""')}"`).join(',');
    csvRows.push(escaped);
  }

  // Prepend UTF-8 Byte Order Mark (\uFEFF)
  const csvContent = '\uFEFF' + csvRows.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const timestamp = new Date().toISOString().slice(0, 10);

  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${timestamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface PDFExportOptions {
  title: string;
  subtitle?: string;
  headers: string[];
  rows: (string | number)[][];
  filename: string;
  orientation?: 'portrait' | 'landscape';
  metadata?: { label: string; value: string }[];
}

/**
 * High-fidelity branded PDF report generation using jsPDF & autoTable
 */
export function exportToPDF({
  title,
  subtitle,
  headers,
  rows,
  filename,
  orientation = 'landscape',
  metadata = [],
}: PDFExportOptions) {
  if (!rows || rows.length === 0) {
    alert('No data available to export.');
    return;
  }

  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const timestamp = new Date().toISOString().slice(0, 10);
  const formattedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  // --- Top Decorative Banner ---
  doc.setFillColor(27, 57, 95); // Brand Navy (#1B395F)
  doc.rect(0, 0, pageWidth, 22, 'F');

  // Accent Teal Stripe
  doc.setFillColor(84, 181, 187); // Brand Teal (#54B5BB)
  doc.rect(0, 22, pageWidth, 2, 'F');

  // Brand Header Text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('GW LAND PLATFORM', 14, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(190, 225, 228);
  doc.text('Rwanda Cadastral Land & Real Estate Management Dossier', 14, 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(`Generated: ${formattedDate}`, pageWidth - 14, 14, { align: 'right' });

  // Document Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(27, 57, 95);
  doc.text(title, 14, 33);

  let currentY = 38;
  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(subtitle, 14, currentY);
    currentY += 6;
  }

  // Optional Metadata badges/chips
  if (metadata.length > 0) {
    doc.setFontSize(8.5);
    let metaX = 14;
    metadata.forEach((m) => {
      const text = `${m.label}: ${m.value}`;
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(27, 57, 95);
      doc.text(text, metaX, currentY);
      metaX += doc.getTextWidth(text) + 8;
    });
    currentY += 6;
  }

  // --- Styled AutoTable ---
  autoTable(doc, {
    startY: currentY,
    head: [headers],
    body: rows,
    theme: 'grid',
    headStyles: {
      fillColor: [27, 57, 95], // #1B395F
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'left',
      cellPadding: 3,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59],
      cellPadding: 2.8,
      valign: 'middle',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252], // Slate-50
    },
    styles: {
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
      overflow: 'linebreak',
    },
    didDrawPage: (data) => {
      // Footer on every page
      const pageCount = (doc.internal as any).getNumberOfPages ? (doc.internal as any).getNumberOfPages() : 1;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184);

      // Line above footer
      doc.setDrawColor(226, 232, 240);
      doc.line(14, pageHeight - 10, pageWidth - 14, pageHeight - 10);

      doc.text(
        'GW LAND PLATFORM • Confidential Record Keeping & Official Inventory Report',
        14,
        pageHeight - 6
      );
      doc.text(
        `Page ${data.pageNumber} of ${pageCount}`,
        pageWidth - 14,
        pageHeight - 6,
        { align: 'right' }
      );
    },
  });

  doc.save(`${filename}_${timestamp}.pdf`);
}

/**
 * Format Admin & Seller property records specifically for CSV & PDF exports
 */
export const PROPERTY_EXPORT_COLUMNS = {
  admin: [
    { header: 'Property Title', key: 'title', format: (l: AdminListing) => l.title || '' },
    { header: 'UPI (Cadastral Code)', key: 'upi', format: (l: AdminListing) => l.upi || 'N/A' },
    { header: 'District', key: 'district', format: (l: AdminListing) => l.district || '' },
    { header: 'Sector', key: 'sector', format: (l: AdminListing) => l.sector || '' },
    {
      header: 'Size',
      key: 'size_value',
      format: (l: AdminListing) => `${Number(l.size_value || 0).toLocaleString()} ${l.size_unit === 'hectare' ? 'ha' : 'sqm'}`,
    },
    {
      header: 'Price (RWF)',
      key: 'price_rwf',
      format: (l: AdminListing) => (l.price_rwf ? Number(l.price_rwf).toLocaleString() : 'N/A'),
    },
    {
      header: 'Price (USD)',
      key: 'price_usd',
      format: (l: AdminListing) => (l.price_usd ? Number(l.price_usd).toLocaleString() : 'N/A'),
    },
    { header: 'Status', key: 'status', format: (l: AdminListing) => (l.status || '').toUpperCase() },
    { header: 'Seller Name', key: 'seller_name', format: (l: AdminListing) => l.seller_name || 'N/A' },
    { header: 'Seller Email', key: 'seller_email', format: (l: AdminListing) => l.seller_email || 'N/A' },
    { header: 'Views', key: 'view_count', format: (l: AdminListing) => String(l.view_count || 0) },
    {
      header: 'Created Date',
      key: 'created_at',
      format: (l: AdminListing) => (l.created_at ? new Date(l.created_at).toLocaleDateString() : ''),
    },
  ],
  seller: [
    { header: 'Property Title', key: 'title', format: (l: MyListing) => l.title || '' },
    { header: 'UPI (Cadastral Code)', key: 'upi', format: (l: MyListing) => l.upi || 'N/A' },
    { header: 'District', key: 'district', format: (l: MyListing) => l.district || '' },
    { header: 'Sector', key: 'sector', format: (l: MyListing) => l.sector || '' },
    {
      header: 'Size',
      key: 'size_value',
      format: (l: MyListing) => `${Number(l.size_value || 0).toLocaleString()} ${l.size_unit === 'hectare' ? 'ha' : 'sqm'}`,
    },
    {
      header: 'Price (RWF)',
      key: 'price_rwf',
      format: (l: MyListing) => (l.price_rwf ? Number(l.price_rwf).toLocaleString() : 'N/A'),
    },
    {
      header: 'Price (USD)',
      key: 'price_usd',
      format: (l: MyListing) => (l.price_usd ? Number(l.price_usd).toLocaleString() : 'N/A'),
    },
    { header: 'Status', key: 'status', format: (l: MyListing) => (l.status || '').toUpperCase() },
    { header: 'Total Views', key: 'view_count', format: (l: MyListing) => String(l.view_count || 0) },
    {
      header: 'Created Date',
      key: 'created_at',
      format: (l: MyListing) => (l.created_at ? new Date(l.created_at).toLocaleDateString() : ''),
    },
  ],
};

/**
 * Convenient 1-call export helper for Admin Property Management
 */
export function exportAdminProperties(
  listings: AdminListing[],
  type: 'csv' | 'pdf',
  activeFilter = 'all'
) {
  const filename = `GWLand_Admin_Properties_${activeFilter}`;

  if (type === 'csv') {
    exportToCSV(listings, filename, PROPERTY_EXPORT_COLUMNS.admin);
  } else {
    const headers = [
      'Property Title',
      'UPI Code',
      'District / Sector',
      'Size',
      'Price (RWF)',
      'Status',
      'Seller Name',
      'Views',
    ];

    const rows = listings.map((l) => [
      l.title || 'Untitled',
      l.upi || 'N/A',
      `${l.district}, ${l.sector}`,
      `${Number(l.size_value || 0).toLocaleString()} ${l.size_unit === 'hectare' ? 'ha' : 'sqm'}`,
      l.price_rwf ? `RWF ${Number(l.price_rwf).toLocaleString()}` : 'N/A',
      (l.status || '').toUpperCase(),
      l.seller_name || 'N/A',
      String(l.view_count || 0),
    ]);

    exportToPDF({
      title: 'GW Land - Master Property Inventory & Land Registry',
      subtitle: `Official administrative catalog export for record keeping and audit. Filter: ${activeFilter.toUpperCase()}`,
      headers,
      rows,
      filename,
      orientation: 'landscape',
      metadata: [
        { label: 'Total Parcels', value: String(listings.length) },
        { label: 'Filter State', value: activeFilter.toUpperCase() },
        {
          label: 'Total Valuation (RWF)',
          value: listings
            .reduce((sum, l) => sum + (Number(l.price_rwf) || 0), 0)
            .toLocaleString(),
        },
      ],
    });
  }
}

/**
 * Convenient 1-call export helper for Seller Property Management
 */
export function exportSellerProperties(
  listings: MyListing[],
  type: 'csv' | 'pdf',
  activeFilter = 'all'
) {
  const filename = `GWLand_My_Properties_${activeFilter}`;

  if (type === 'csv') {
    exportToCSV(listings, filename, PROPERTY_EXPORT_COLUMNS.seller);
  } else {
    const headers = [
      'Property Title',
      'UPI Code',
      'Location (District / Sector)',
      'Land Size',
      'Price (RWF)',
      'Price (USD)',
      'Status',
      'Client Views',
      'Date Listed',
    ];

    const rows = listings.map((l) => [
      l.title || 'Untitled',
      l.upi || 'N/A',
      `${l.district}, ${l.sector}`,
      `${Number(l.size_value || 0).toLocaleString()} ${l.size_unit === 'hectare' ? 'ha' : 'sqm'}`,
      l.price_rwf ? `RWF ${Number(l.price_rwf).toLocaleString()}` : 'N/A',
      l.price_usd ? `$${Number(l.price_usd).toLocaleString()}` : 'N/A',
      (l.status || '').toUpperCase(),
      String(l.view_count || 0),
      l.created_at ? new Date(l.created_at).toLocaleDateString() : 'N/A',
    ]);

    exportToPDF({
      title: 'GW Land - Seller Property Inventory & Performance Report',
      subtitle: `Your portfolio summary for easy record keeping and client reporting. Scope: ${activeFilter.toUpperCase()}`,
      headers,
      rows,
      filename,
      orientation: 'landscape',
      metadata: [
        { label: 'Active Listings in Report', value: String(listings.length) },
        {
          label: 'Total Portfolio Views',
          value: String(listings.reduce((sum, l) => sum + (l.view_count || 0), 0)),
        },
        {
          label: 'Total Value (RWF)',
          value: listings
            .reduce((sum, l) => sum + (Number(l.price_rwf) || 0), 0)
            .toLocaleString(),
        },
      ],
    });
  }
}

/**
 * Printable Summary Report Utility (HTML & Print Dialog)
 */
export function printSummaryReport(
  title: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    // Fallback: export to PDF if popup was blocked
    exportToPDF({
      title,
      headers,
      rows: rows.map((r) => r.map((c) => String(c ?? ''))),
      filename: title.toLowerCase().replace(/\s+/g, '_'),
    });
    return;
  }

  const tableHeadersHtml = headers
    .map((h) => `<th style="padding: 10px 12px; background: #1B395F; color: white; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px;">${h}</th>`)
    .join('');

  const tableRowsHtml = rows
    .map(
      (row, idx) => `
      <tr style="background: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'}; border-bottom: 1px solid #e2e8f0;">
        ${row.map((cell) => `<td style="padding: 9px 12px; font-size: 11px; color: #334155;">${String(cell ?? '')}</td>`).join('')}
      </tr>`
    )
    .join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title} - GW Land Report</title>
        <meta charset="utf-8" />
        <style>
          @page { size: landscape; margin: 15mm; }
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 24px; color: #0f172a; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #54B5BB; padding-bottom: 16px; margin-bottom: 20px; }
          .logo-text { font-size: 20px; font-weight: 800; color: #1B395F; }
          .logo-text span { color: #54B5BB; }
          .meta { font-size: 11px; color: #64748b; text-align: right; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          .footer { margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 10px; font-size: 10px; color: #94a3b8; display: flex; justify-content: space-between; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo-text">GW<span>LAND</span></div>
            <h1 style="font-size: 16px; margin: 6px 0 0 0; color: #1e293b;">${title}</h1>
          </div>
          <div class="meta">
            <p style="margin: 0;">Generated: ${new Date().toLocaleString()}</p>
            <p style="margin: 3px 0 0 0;">Official System Audit Record</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>${tableHeadersHtml}</tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
        <div class="footer">
          <span>GW Land Real Estate Promotion Platform &bull; Confidential Administrative Report</span>
          <span>Page 1 of 1</span>
        </div>
        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}



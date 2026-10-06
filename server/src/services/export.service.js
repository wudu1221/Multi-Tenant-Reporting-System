const ExcelJS = require('exceljs');
const PdfPrinter = require('pdfmake');
const managerService = require('./manager.service');
const superManagerService = require('./superManager.service');
const { toEthiopian } = require('ethiopian-date');
// Standard fonts for pdfmake
const fonts = {
  Roboto: {
    normal: 'Helvetica',
    bold: 'Helvetica-Bold',
    italics: 'Helvetica-Oblique',
    bolditalics: 'Helvetica-BoldOblique',
  },
};
const formatToEthiopianEC = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;

  const year = d.getFullYear();
  const month = d.getMonth() + 1; // 1-indexed
  const day = d.getDate();

  // Convert Gregorian (Y, M, D) to Ethiopian [Y, M, D]
  const [ethYear, ethMonth, ethDay] = toEthiopian(year, month, day);

  const formattedDay = String(ethDay).padStart(2, '0');
  const formattedMonth = String(ethMonth).padStart(2, '0');

  return `${formattedDay}/${formattedMonth}/${ethYear}`;
};

// Helper for Monthly display in Ethiopian Calendar (MM/YYYY)
const formatToEthiopianMonthYearEC = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;

  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();

  const [ethYear, ethMonth] = toEthiopian(year, month, day);
  const formattedMonth = String(ethMonth).padStart(2, '0');

  return `${formattedMonth}/${ethYear}`;
};
class ExportService {
  /**
   * ==========================================
   * 1. MANAGER EXCEL GENERATION (Own Center)
   * ==========================================
   */ // Adjust path if needed

// Adjust path if needed


// Helper to format date strings into DD/MM/YYYY format


  async generateManagerExcel(user, query) {
    // 1. Retrieve organization performance data
    const res = await managerService.getOrganizationPerformance(user.centerId, query);
    const data = Array.isArray(res) ? res : res?.organizations || [];

  const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Service Performance');

    // Prevent grid line hiding and freeze the top 2 rows
    worksheet.views = [
      {
        showGridLines: true,
        state: 'frozen',
        ySplit: 2,
          xSplit: 2,
      },
    ];

    // Column definitions
    worksheet.columns = [
      { key: 'no', width: 8 },
      { key: 'organization', width: 32 },
      { key: 'service', width: 35 },
      { key: 'serviceCount', width: 22 },
      { key: 'moneyReceived', width: 25 },
    ];

    // -------------------------------------------------------------
    // ROW 1: Header Period Ethiopian Date Formatting
    // -------------------------------------------------------------
    let periodTitle = 'Daily';
    const period = String(query?.period || 'daily').toLowerCase();

    const startDate = res?.dateRange?.start || query?.startDate;
    const endDate = res?.dateRange?.end || query?.endDate;

    if (period === 'daily') {
      const dateStr = startDate ? formatToEthiopianEC(startDate) : formatToEthiopianEC(new Date());
      periodTitle = `Daily(${dateStr})`;
    } else if (period === 'weekly') {
      const startStr = formatToEthiopianEC(startDate);
      const endStr = formatToEthiopianEC(endDate);
      periodTitle = startStr && endStr ? `Weekly(${startStr} - ${endStr})` : 'Weekly';
    } else if (period === 'monthly') {
      const monthYearStr = startDate ? formatToEthiopianMonthYearEC(startDate) : '';
      periodTitle = monthYearStr ? `Monthly(${monthYearStr})` : 'Monthly';
    } else if (period === 'custom' && startDate && endDate) {
      periodTitle = `Report(${formatToEthiopianEC(startDate)} - ${formatToEthiopianEC(endDate)})`;
    }

    // Render Top Banner Row
    worksheet.mergeCells('A1:E1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = periodTitle;
    titleCell.font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1F4E78' } }; // Dark Blue
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getRow(1).height = 28;

    // -------------------------------------------------------------
    // ROW 2: Column Headers
    // -------------------------------------------------------------
    const headers = ['No', 'ተቋም', 'አገልግሎቶች', 'ብዛት', 'የተሰበሰበ ገንዘብ (ብር)'];
    const headerRow = worksheet.getRow(2);
    headerRow.values = headers;
    headerRow.height = 25;

    headerRow.eachCell((cell, colNumber) => {
      cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '00B050' } }; // Green
      cell.alignment = {
        vertical: 'middle',
        horizontal: colNumber <= 3 ? 'left' : 'right',
      };
      if (colNumber === 1) cell.alignment.horizontal = 'center';
    });

    // -------------------------------------------------------------
    // Data Population & Calculations
    // -------------------------------------------------------------
    let currentRowIdx = 3;
    let orgIndex = 1;
    let grandTotalServices = 0;
    let grandTotalMoney = 0;

    data.forEach((org) => {
      const orgStartRow = currentRowIdx;
      const rawServices = org.services || [];
      const services = rawServices.length > 0
        ? rawServices
        : [{ name: 'N/A', totalServicesServed: 0, totalMoneyReceived: 0 }];

      let orgSubtotalServices = 0;
      let orgSubtotalMoney = 0;

      // Populate individual service rows
      services.forEach((svc) => {
        const count = Number(svc.totalServicesServed || 0);
        const money = Number(svc.totalMoneyReceived || 0);

        orgSubtotalServices += count;
        orgSubtotalMoney += money;

        const row = worksheet.getRow(currentRowIdx);
        row.values = [
          orgIndex,
          org.name || 'N/A',
          svc.name || 'N/A',
          count,
          money,
        ];

        // Row Alignment & Formatting
        row.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };
        row.getCell(2).alignment = { vertical: 'middle', horizontal: 'left' };
        row.getCell(3).alignment = { vertical: 'middle', horizontal: 'left' };
        row.getCell(4).alignment = { vertical: 'middle', horizontal: 'right' };
        row.getCell(5).alignment = { vertical: 'middle', horizontal: 'right' };

        row.getCell(4).numFmt = '#,##0';
        row.getCell(5).numFmt = '#,##0.00';

        currentRowIdx++;
      });

      let orgEndRow = currentRowIdx - 1;

      // Add Organization Subtotal Row ONLY IF services > 1
      if (services.length > 1) {
        const subtotalRow = worksheet.getRow(currentRowIdx);
        subtotalRow.values = ['', '', 'Total', orgSubtotalServices, orgSubtotalMoney];

        subtotalRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
          cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFF' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '2F5597' } }; // Subtotal Dark Blue
          cell.alignment = {
            vertical: 'middle',
            horizontal: colNumber <= 3 ? 'left' : 'right',
          };
        });

        subtotalRow.getCell(4).numFmt = '#,##0';
        subtotalRow.getCell(5).numFmt = '#,##0.00';

        // Include Total subtotal row in the merged range boundary
        orgEndRow = currentRowIdx;
        currentRowIdx++;
      }

      // Vertical Merge for Organization Name & Index through subtotal row
      if (orgStartRow < orgEndRow) {
        worksheet.mergeCells(`A${orgStartRow}:A${orgEndRow}`);
        worksheet.mergeCells(`B${orgStartRow}:B${orgEndRow}`);
      }

      grandTotalServices += orgSubtotalServices;
      grandTotalMoney += orgSubtotalMoney;
      orgIndex++;
    });

    // -------------------------------------------------------------
    // Bottom Row: Grand Total
    // -------------------------------------------------------------
    worksheet.mergeCells(`A${currentRowIdx}:C${currentRowIdx}`);
    const grandTotalRow = worksheet.getRow(currentRowIdx);
    grandTotalRow.height = 24;

    const labelCell = worksheet.getCell(`A${currentRowIdx}`);
    labelCell.value = 'Total';

    grandTotalRow.getCell(4).value = grandTotalServices;
    grandTotalRow.getCell(5).value = grandTotalMoney;

    grandTotalRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: '000000' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF00' } }; // Bright Yellow
      cell.alignment = {
        vertical: 'middle',
        horizontal: colNumber <= 3 ? 'left' : 'right',
      };
    });

    grandTotalRow.getCell(4).numFmt = '#,##0';
    grandTotalRow.getCell(5).numFmt = '#,##0.00';

    // -------------------------------------------------------------
    // Applying Thin Borders Across Entire Grid
    // -------------------------------------------------------------
    for (let r = 1; r <= currentRowIdx; r++) {
      const row = worksheet.getRow(r);
      for (let c = 1; c <= 5; c++) {
        const cell = row.getCell(c);
        cell.border = {
          top: { style: 'thin', color: { argb: '000000' } },
          left: { style: 'thin', color: { argb: '000000' } },
          bottom: { style: 'thin', color: { argb: '000000' } },
          right: { style: 'thin', color: { argb: '000000' } },
        };
      }
    }

    return await workbook.xlsx.writeBuffer();
  }





  /**
   * ==========================================
   * 2. MANAGER PDF GENERATION (Own Center)
   * ==========================================
   */
  async generateManagerPdf(user, query) {
    const data = await managerService.getDashboardSummary(user.centerId, query);
    const orgData = await managerService.getOrganizationPerformance(user.centerId, query);

    const printer = new PdfPrinter(fonts);

    // Section 17 Requirement: Center Header Card and Period Summary
    const docDefinition = {
      content: [
        { text: 'ADDIS MESOB REPORTING SYSTEM', style: 'header', alignment: 'center' },
        { text: 'Center Service & Financial Performance Report', style: 'subheader', alignment: 'center' },
        { text: `Period: ${data.period.toUpperCase()} (${data.dateRange.start.toISOString().split('T')[0]} to ${data.dateRange.end.toISOString().split('T')[0]})`, margin: [0, 5, 0, 15], alignment: 'center', italics: true },

        // Header Card Component
        {
          style: 'headerCard',
          table: {
            widths: ['*'],
            body: [[
              {
                text: [
                  { text: 'Center Summary Overview\n', bold: true, fontSize: 14 },
                  { text: `Total Services Served: ${data.summary.totalServicesServed.toLocaleString()}\n` },
                  { text: `Total Financial Revenue: ETB ${data.summary.totalMoneyReceived.toLocaleString(undefined, { minimumFractionDigits: 2 })}` }
                ],
                margin: [10, 10, 10, 10]
              }
            ]]
          },
          layout: { fillColor: () => '#F2F4F7' }
        },

        { text: 'Detailed Organization Breakdown', style: 'sectionTitle', margin: [0, 15, 0, 10] },

        // Structured Report Table
        {
          table: {
            headerRows: 1,
            widths: ['*', '*', 'auto', 'auto'],
            body: [
              [
                { text: 'Organization', style: 'tableHeader' },
                { text: 'Service', style: 'tableHeader' },
                { text: 'Service Count', style: 'tableHeader' },
                { text: 'Money (ETB)', style: 'tableHeader' }
              ],
              ...orgData.flatMap(org => 
                org.services.map(svc => [
                  org.name,
                  svc.name,
                  svc.totalServicesServed.toString(),
                  svc.totalMoneyReceived ? svc.totalMoneyReceived.toFixed(2) : '0.00'
                ])
              )
            ]
          }
        }
      ],
      styles: {
        header: { fontSize: 18, bold: true, color: '#1F4E78' },
        subheader: { fontSize: 12, bold: true, color: '#555555' },
        sectionTitle: { fontSize: 14, bold: true, color: '#1F4E78' },
        tableHeader: { bold: true, fontSize: 10, color: 'white', fillColor: '#1F4E78', alignment: 'center' }
      }
    };

    return printer.createPdfKitDocument(docDefinition);
  }

  /**
   * ==========================================
   * 3. SUPER MANAGER EXCEL GENERATION (Global)
   * ==========================================
/**
   * ==========================================
   * 3. SUPER MANAGER EXCEL GENERATION (Global)
   * ==========================================
   */
  async generateSuperManagerExcel(query) {
    const res = await superManagerService.compareGlobalOrganizations(query);
    const data = Array.isArray(res) ? res : res?.data || [];

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Global Service Performance');

    // Prevent grid line hiding and freeze top 2 rows
    worksheet.views = [
      {
        showGridLines: true,
        state: 'frozen',
        ySplit: 2,
        xSplit: 2,
      },
    ];

    // Column definitions
    worksheet.columns = [
      { key: 'no', width: 8 },
      { key: 'globalOrg', width: 32 },
      { key: 'center', width: 30 },
      { key: 'serviceCount', width: 22 },
      { key: 'moneyReceived', width: 25 },
    ];

    // -------------------------------------------------------------
    // ROW 1: Header Period Ethiopian Date Formatting
    // -------------------------------------------------------------
    let periodTitle = 'Daily';
    const period = String(query?.period || 'daily').toLowerCase();

    const startDate = res?.dateRange?.start || query?.startDate;
    const endDate = res?.dateRange?.end || query?.endDate;

    if (period === 'daily') {
      const dateStr = startDate ? formatToEthiopianEC(startDate) : formatToEthiopianEC(new Date());
      periodTitle = `Daily(${dateStr})`;
    } else if (period === 'weekly') {
      const startStr = formatToEthiopianEC(startDate);
      const endStr = formatToEthiopianEC(endDate);
      periodTitle = startStr && endStr ? `Weekly(${startStr} - ${endStr})` : 'Weekly';
    } else if (period === 'monthly') {
      const monthYearStr = startDate ? formatToEthiopianMonthYearEC(startDate) : '';
      periodTitle = monthYearStr ? `Monthly(${monthYearStr})` : 'Monthly';
    } else if (period === 'custom' && startDate && endDate) {
      periodTitle = `Report(${formatToEthiopianEC(startDate)} - ${formatToEthiopianEC(endDate)})`;
    }

    // Top Banner Row
    worksheet.mergeCells('A1:E1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = periodTitle;
    titleCell.font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1F4E78' } }; // Dark Blue
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getRow(1).height = 28;

    // -------------------------------------------------------------
    // ROW 2: Column Headers
    // -------------------------------------------------------------
    const headers = ['No', 'ተቋም', 'ማዕከል', 'ብዛት', 'የተሰበሰበ ገንዘብ (ብር)'];
    const headerRow = worksheet.getRow(2);
    headerRow.values = headers;
    headerRow.height = 25;

    headerRow.eachCell((cell, colNumber) => {
      cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '00B050' } }; // Green
      cell.alignment = {
        vertical: 'middle',
        horizontal: colNumber <= 3 ? 'left' : 'right',
      };
      if (colNumber === 1) cell.alignment.horizontal = 'center';
    });

    // -------------------------------------------------------------
    // Data Population & Calculations
    // -------------------------------------------------------------
    let currentRowIdx = 3;
    let orgIndex = 1;
    let grandTotalServices = 0;
    let grandTotalMoney = 0;

    data.forEach((gOrg) => {
      const orgStartRow = currentRowIdx;
      const rawCenters = gOrg.centerBreakdown || [];
      const centers = rawCenters.length > 0
        ? rawCenters
        : [{ centerName: 'N/A', totalServices: 0, totalMoney: 0 }];

      let orgSubtotalServices = 0;
      let orgSubtotalMoney = 0;

      centers.forEach((c) => {
        const count = Number(c.totalServices || 0);
        const money = Number(c.totalMoney || 0);

        orgSubtotalServices += count;
        orgSubtotalMoney += money;

        const row = worksheet.getRow(currentRowIdx);
        row.values = [
          orgIndex,
          gOrg.name || 'N/A',
          c.centerName || 'N/A',
          count,
          money,
        ];

        // Alignments & Number Formatting
        row.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };
        row.getCell(2).alignment = { vertical: 'middle', horizontal: 'left' };
        row.getCell(3).alignment = { vertical: 'middle', horizontal: 'left' };
        row.getCell(4).alignment = { vertical: 'middle', horizontal: 'right' };
        row.getCell(5).alignment = { vertical: 'middle', horizontal: 'right' };

        row.getCell(4).numFmt = '#,##0';
        row.getCell(5).numFmt = '#,##0.00';

        currentRowIdx++;
      });

      let orgEndRow = currentRowIdx - 1;

      // Subtotal Row if multi-center breakdown exists
      if (centers.length > 1) {
        const subtotalRow = worksheet.getRow(currentRowIdx);
        subtotalRow.values = ['', '', 'Total', orgSubtotalServices, orgSubtotalMoney];

        subtotalRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
          cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFF' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '2F5597' } }; // Dark Subtotal Blue
          cell.alignment = {
            vertical: 'middle',
            horizontal: colNumber <= 3 ? 'left' : 'right',
          };
        });

        subtotalRow.getCell(4).numFmt = '#,##0';
        subtotalRow.getCell(5).numFmt = '#,##0.00';

        orgEndRow = currentRowIdx;
        currentRowIdx++;
      }

      // Vertical Merge for Organization Index & Name
      if (orgStartRow < orgEndRow) {
        worksheet.mergeCells(`A${orgStartRow}:A${orgEndRow}`);
        worksheet.mergeCells(`B${orgStartRow}:B${orgEndRow}`);
      }

      grandTotalServices += orgSubtotalServices;
      grandTotalMoney += orgSubtotalMoney;
      orgIndex++;
    });

    // -------------------------------------------------------------
    // Bottom Row: Grand Total
    // -------------------------------------------------------------
    worksheet.mergeCells(`A${currentRowIdx}:C${currentRowIdx}`);
    const grandTotalRow = worksheet.getRow(currentRowIdx);
    grandTotalRow.height = 24;

    const labelCell = worksheet.getCell(`A${currentRowIdx}`);
    labelCell.value = 'Total';

    grandTotalRow.getCell(4).value = grandTotalServices;
    grandTotalRow.getCell(5).value = grandTotalMoney;

    grandTotalRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: '000000' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF00' } }; // Yellow
      cell.alignment = {
        vertical: 'middle',
        horizontal: colNumber <= 3 ? 'left' : 'right',
      };
    });

    grandTotalRow.getCell(4).numFmt = '#,##0';
    grandTotalRow.getCell(5).numFmt = '#,##0.00';

    // Thin Borders Grid
    for (let r = 1; r <= currentRowIdx; r++) {
      const row = worksheet.getRow(r);
      for (let c = 1; c <= 5; c++) {
        const cell = row.getCell(c);
        cell.border = {
          top: { style: 'thin', color: { argb: '000000' } },
          left: { style: 'thin', color: { argb: '000000' } },
          bottom: { style: 'thin', color: { argb: '000000' } },
          right: { style: 'thin', color: { argb: '000000' } },
        };
      }
    }

    return await workbook.xlsx.writeBuffer();
  }

  /**
   * ==========================================
   * 4. SUPER MANAGER PDF GENERATION (Global)
   * ==========================================
   */
  async generateSuperManagerPdf(query) {
    const data = await superManagerService.getGlobalDashboardSummary(query);
    const centerComparisons = await superManagerService.compareCenters(query);

    const printer = new PdfPrinter(fonts);

    const docDefinition = {
      content: [
        { text: 'ADDIS MESOB REPORTING SYSTEM', style: 'header', alignment: 'center' },
        { text: 'Global Multi-Center System Report', style: 'subheader', alignment: 'center' },
        { text: `Scope: All Active Centers | Period: ${data.period.toUpperCase()}`, margin: [0, 5, 0, 15], alignment: 'center', italics: true },

        {
          style: 'headerCard',
          table: {
            widths: ['*'],
            body: [[
              {
                text: [
                  { text: 'System-Wide Summary Overview\n', bold: true, fontSize: 14 },
                  { text: `Active Centers: ${data.summary.activeCentersCount}\n` },
                  { text: `Total Services Served: ${data.summary.totalServicesServed.toLocaleString()}\n` },
                  { text: `Total Financial Revenue: ETB ${data.summary.totalMoneyReceived.toLocaleString(undefined, { minimumFractionDigits: 2 })}` }
                ],
                margin: [10, 10, 10, 10]
              }
            ]]
          },
          layout: { fillColor: () => '#F2F4F7' }
        },

        { text: 'Center Comparison Ranking', style: 'sectionTitle', margin: [0, 15, 0, 10] },

        {
          table: {
            headerRows: 1,
            widths: ['auto', '*', 'auto', 'auto'],
            body: [
              [
                { text: 'Code', style: 'tableHeader' },
                { text: 'Center Name', style: 'tableHeader' },
                { text: 'Total Services', style: 'tableHeader' },
                { text: 'Total Money (ETB)', style: 'tableHeader' }
              ],
              ...centerComparisons.map(c => [
                c.code,
                c.name,
                c.totalServicesServed.toLocaleString(),
                c.totalMoneyReceived ? c.totalMoneyReceived.toFixed(2) : '0.00'
              ])
            ]
          }
        }
      ],
      styles: {
        header: { fontSize: 18, bold: true, color: '#1F4E78' },
        subheader: { fontSize: 12, bold: true, color: '#555555' },
        sectionTitle: { fontSize: 14, bold: true, color: '#1F4E78' },
        tableHeader: { bold: true, fontSize: 10, color: 'white', fillColor: '#1F4E78', alignment: 'center' }
      }
    };

    return printer.createPdfKitDocument(docDefinition);
  }
}

module.exports = new ExportService();
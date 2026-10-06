const exportService = require('../services/export.service');

// 1. Manager Excel Export
const exportManagerExcel = async (req, res, next) => {
  try {
    const buffer = await exportService.generateManagerExcel(req.user, req.query);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Manager_Report_${Date.now()}.xlsx`
    );
    res.send(buffer);
  } catch (err) {
    next(err);
  }
};

// 2. Manager PDF Export
const exportManagerPdf = async (req, res, next) => {
  try {
    const pdfDoc = await exportService.generateManagerPdf(req.user, req.query);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Manager_Report_${Date.now()}.pdf`
    );

    pdfDoc.pipe(res);
    pdfDoc.end();
  } catch (err) {
    next(err);
  }
};

// 3. Super Manager Excel Export
const exportSuperManagerExcel = async (req, res, next) => {
  try {
    const buffer = await exportService.generateSuperManagerExcel(req.query);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Global_Report_${Date.now()}.xlsx`
    );

    return res.status(200).send(buffer);
  } catch (error) {
    next(error);
  }
};

// 4. Super Manager PDF Export
const exportSuperManagerPdf = async (req, res, next) => {
  try {
    const pdfDoc = await exportService.generateSuperManagerPdf(req.query);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Global_Report_${Date.now()}.pdf`
    );

    pdfDoc.pipe(res);
    pdfDoc.end();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  exportManagerExcel,
  exportManagerPdf,
  exportSuperManagerExcel,
  exportSuperManagerPdf,
};
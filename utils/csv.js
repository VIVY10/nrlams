function cell(value) {
  let s = String(value ?? '');
  // stop spreadsheet apps treating text as a formula
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

function sendCsv(res, filename, rows) {
  const body = rows.map(r => r.map(cell).join(',')).join('\r\n');
  res.attachment(filename.replace(/[^\w.-]+/g, '_')); // sets download headers
  res.type('text/csv; charset=utf-8');
  res.send('\uFEFF' + body); // BOM so Excel reads UTF-8
}

module.exports = { sendCsv };
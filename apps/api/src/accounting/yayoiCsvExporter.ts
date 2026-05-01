export type YayoiJournalRow = {
  identifierFlag: '2000' | '2110' | '2100' | '2101' | '2111';
  voucherNo?: string;
  closingType?: '' | '中決' | '本決';
  transactionDate: string;
  debitAccount: string;
  debitSubAccount?: string;
  debitDepartment?: string;
  debitTaxCategory: string;
  debitAmount: number;
  debitTaxAmount?: number;
  creditAccount: string;
  creditSubAccount?: string;
  creditDepartment?: string;
  creditTaxCategory: string;
  creditAmount: number;
  creditTaxAmount?: number;
  description?: string;
  documentNumber?: string;
  dueDate?: string;
  journalType?: 0 | 1 | 2 | 3;
  source?: string;
  journalMemo?: string;
  sticky1?: number;
  sticky2?: number;
  adjustment?: 'yes' | 'no';
  debitPartnerName?: string;
  creditPartnerName?: string;
};

function escapeCsv(value: unknown): string {
  const s = value === undefined || value === null ? '' : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function truncate(value: string | undefined, max: number): string {
  if (!value) return '';
  return Array.from(value).slice(0, max).join('');
}

export function countCsvColumns(line: string): number {
  let count = 1;
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && quoted && next === '"') {
      index += 1;
      continue;
    }

    if (char === '"') {
      quoted = !quoted;
      continue;
    }

    if (char === ',' && !quoted) {
      count += 1;
    }
  }

  return count;
}

export function validateYayoiColumnCount(line: string, columns: 25 | 27): void {
  const actual = countCsvColumns(line);
  if (actual !== columns) {
    throw new Error(`Yayoi CSV column count mismatch: expected ${columns}, got ${actual}`);
  }
}

export function validateYayoiJournalRow(row: YayoiJournalRow): string[] {
  const errors: string[] = [];
  if (row.debitAmount !== row.creditAmount) errors.push('借方金額と貸方金額が一致していません');
  if (!row.transactionDate) errors.push('取引日付が未設定です');
  if (!row.debitAccount) errors.push('借方勘定科目が未設定です');
  if (!row.creditAccount) errors.push('貸方勘定科目が未設定です');
  if (!row.debitTaxCategory) errors.push('借方税区分が未設定です');
  if (!row.creditTaxCategory) errors.push('貸方税区分が未設定です');
  if (row.debitAmount < 0 || row.creditAmount < 0) errors.push('弥生取込金額はマイナス不可です');
  return errors;
}

export function toYayoiCsvRow(row: YayoiJournalRow, columns: 25 | 27 = 27): string {
  const values = [
    row.identifierFlag,
    row.voucherNo ?? '',
    row.closingType ?? '',
    row.transactionDate,
    truncate(row.debitAccount, 24),
    truncate(row.debitSubAccount, 24),
    truncate(row.debitDepartment, 24),
    row.debitTaxCategory,
    Math.trunc(row.debitAmount),
    row.debitTaxAmount ?? '',
    truncate(row.creditAccount, 24),
    truncate(row.creditSubAccount, 24),
    truncate(row.creditDepartment, 24),
    row.creditTaxCategory,
    Math.trunc(row.creditAmount),
    row.creditTaxAmount ?? '',
    truncate(row.description, 64),
    truncate(row.documentNumber, 10),
    row.dueDate ?? '',
    row.journalType ?? 0,
    truncate(row.source, 4),
    truncate(row.journalMemo, 180),
    row.sticky1 ?? 0,
    row.sticky2 ?? 0,
    row.adjustment ?? 'no',
  ];
  if (columns === 27) {
    values.push(truncate(row.debitPartnerName, 15), truncate(row.creditPartnerName, 15));
  }
  const line = values.map(escapeCsv).join(',');
  validateYayoiColumnCount(line, columns);
  return line;
}

export function exportYayoiCsv(rows: YayoiJournalRow[], columns: 25 | 27 = 27): string {
  const allErrors = rows.flatMap((row, idx) => validateYayoiJournalRow(row).map(e => `line ${idx + 1}: ${e}`));
  if (allErrors.length > 0) throw new Error(`Yayoi CSV validation failed: ${allErrors.join('; ')}`);
  return rows.map(row => toYayoiCsvRow(row, columns)).join('\n') + '\n';
}

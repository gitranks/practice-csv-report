import { csvCell } from './csv.ts';
import type { Report } from './report.ts';

export const FORMATS = ['text', 'markdown', 'csv'] as const;
export type Format = (typeof FORMATS)[number];

const allLines = ({ columns, lines, total }: Report): string[][] => [columns, ...lines, total];

/** Columns lined up with spaces, for a terminal. */
function renderText(report: Report): string {
  const lines = allLines(report);
  const widths = report.columns.map((_, at) => Math.max(...lines.map((line) => line[at].length)));
  return lines
    .map((line) =>
      line
        .map((cell, at) => cell.padEnd(widths[at]))
        .join('  ')
        .trimEnd(),
    )
    .join('\n');
}

/** A Markdown table with the totals in bold. */
function renderMarkdown({ columns, lines, total }: Report): string {
  const row = (cells: string[]) => `| ${cells.map((cell) => cell.replaceAll('|', '\\|')).join(' | ')} |`;
  return [row(columns), row(columns.map(() => '---')), ...lines.map(row), row(total.map((cell) => `**${cell}**`))].join(
    '\n',
  );
}

/** CSV again, for a spreadsheet. */
function renderCsv(report: Report): string {
  return allLines(report)
    .map((line) => line.map((cell) => csvCell(cell)).join(','))
    .join('\n');
}

const RENDERERS: Record<Format, (report: Report) => string> = {
  text: renderText,
  markdown: renderMarkdown,
  csv: renderCsv,
};

export function render(report: Report, format: Format = 'text'): string {
  return RENDERERS[format](report);
}

import { CsvError, type Table } from './csv.ts';

export type ReportOptions = {
  /** The column whose values are the groups. */
  groupBy: string;
  /** The columns to add up in each group. */
  sum?: string[];
  /** A column of the report to sort by; with `-` before its name, the other way around. */
  sort?: string;
  /** At most this many groups. The rest are added up in one row, "other". */
  limit?: number;
};

/** A report ready to be drawn: its columns, one line of cells for each group, and the last line with the totals. */
export type Report = { columns: string[]; lines: string[][]; total: string[] };

type Group = { name: string; count: number; sums: number[] };

const COUNT = 'count';

/** A number as a report shows it: at most two decimal places, and none that are only zeros. */
export function formatNumber(value: number): string {
  return String(Number(value.toFixed(2)));
}

/** The number in a cell. A blank cell counts as nothing. */
function numberIn(cell: string): number {
  return cell.trim() === '' ? 0 : Number(cell);
}

function knownColumn(table: Table, name: string): string {
  if (table.columns.includes(name)) return name;
  throw new CsvError(`There is no column "${name}". The columns are: ${table.columns.join(', ')}`);
}

function addTo(group: Group, count: number, sums: number[]): void {
  group.count += count;
  sums.forEach((sum, at) => {
    group.sums[at] += sum;
  });
}

const emptyGroup = (name: string, columns: string[]): Group => ({ name, count: 0, sums: columns.map(() => 0) });

const cellsOf = ({ name, count, sums }: Group): string[] => [name, String(count), ...sums.map(formatNumber)];

/** Puts the rows into groups, in the order the groups first appear, and adds up what was asked for. */
export function buildReport(table: Table, { groupBy, sum = [], sort, limit }: ReportOptions): Report {
  knownColumn(table, groupBy);
  for (const name of sum) knownColumn(table, name);

  const groups = new Map<string, Group>();
  const total = emptyGroup('total', sum);
  for (const row of table.rows) {
    const name = row[groupBy];
    const group = groups.get(name) ?? emptyGroup(name, sum);
    groups.set(name, group);
    const values = sum.map((column) => numberIn(row[column]));
    addTo(group, 1, values);
    addTo(total, 1, values);
  }

  const columns = [groupBy, COUNT, ...sum];
  const lines = sorted([...groups.values()].map(cellsOf), columns, sort);
  return { columns, lines: limited(lines, limit), total: cellsOf(total) };
}

function sorted(lines: string[][], columns: string[], sort: string | undefined): string[][] {
  if (!sort) return lines;
  const down = sort.startsWith('-');
  const name = down ? sort.slice(1) : sort;
  const at = columns.indexOf(name);
  if (at < 0) throw new CsvError(`Cannot sort by "${name}". The report has: ${columns.join(', ')}`);
  const inOrder = lines.toSorted((a, b) => {
    if (at === 0) return a[at] < b[at] ? -1 : a[at] > b[at] ? 1 : 0;
    return Number(a[at]) - Number(b[at]);
  });
  return down ? inOrder.reverse() : inOrder;
}

function limited(lines: string[][], limit: number | undefined): string[][] {
  if (limit === undefined || lines.length <= limit) return lines;
  const rest = lines.slice(limit);
  const other = rest[0].slice(1).map((_, at) => formatNumber(rest.reduce((sum, line) => sum + Number(line[at + 1]), 0)));
  return [...lines.slice(0, limit), ['other', ...other]];
}

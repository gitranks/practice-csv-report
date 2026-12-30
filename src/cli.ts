#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

import { CsvError, parseCsv } from './csv.ts';
import { type Format, FORMATS, render } from './render.ts';
import { buildReport } from './report.ts';

const HELP = `Usage: csv-report <file> --group-by <column> [options]

  --group-by <column>      one row for each value of the column
  --sum <column>           add the column up in each group; can be given more than once
  --sort <column>          sort the groups by a column of the report; --sort=-<column> turns it around
  --limit <number>         show this many groups, a whole number above 0, after --sort; the rest are added up in "other"
  --format <name>          ${FORMATS.join(', ')}
  --delimiter <character>  what separates the cells, a comma by default
  --help                   show this text`;

const isFormat = (name: string): name is Format => (FORMATS as readonly string[]).includes(name);

/** Runs the command. Answers what to print and the exit code: 0, or 2 when the arguments or the file are wrong. */
export function run(args: string[], readFile = (path: string) => readFileSync(path, 'utf8')) {
  try {
    const { values, positionals } = parseArgs({
      args,
      allowPositionals: true,
      options: {
        'group-by': { type: 'string' },
        sum: { type: 'string', multiple: true },
        sort: { type: 'string' },
        limit: { type: 'string' },
        format: { type: 'string', default: 'text' },
        delimiter: { type: 'string', default: ',' },
        help: { type: 'boolean', default: false },
      },
    });
    if (values.help) return { code: 0, out: HELP };
    const [file] = positionals;
    const groupBy = values['group-by'];
    if (!file || !groupBy) throw new CsvError(`A file and --group-by are needed.\n\n${HELP}`);
    if (!isFormat(values.format)) throw new CsvError(`There is no format "${values.format}": ${FORMATS.join(', ')}`);
    const limit = values.limit === undefined ? undefined : Number(values.limit);
    if (limit !== undefined && !(Number.isInteger(limit) && limit > 0)) {
      throw new CsvError('--limit takes a whole number above 0');
    }
    const table = parseCsv(readFile(file), values.delimiter);
    const report = buildReport(table, { groupBy, sum: values.sum, sort: values.sort, limit });
    return { code: 0, out: render(report, values.format) };
  } catch (error) {
    return { code: 2, out: error instanceof Error ? error.message : String(error) };
  }
}

if (import.meta.main) {
  const { code, out } = run(process.argv.slice(2));
  if (code === 0) console.log(out);
  else console.error(out);
  process.exitCode = code;
}

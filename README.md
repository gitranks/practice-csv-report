# practice-csv-report

**This is a practice project of [GitRanks](https://gitranks.com). It is used to try GitRanks Contribute, and its
issues are real but small** (one or two say that they are large). Most pull requests are closed after two days so that
the next person can work on the same issue.

It turns a CSV file into a short report: rows put into groups, columns summed, the result as text, Markdown or CSV.

```
$ node src/cli.ts examples/sales.csv --group-by region --sum amount
region  count  amount
north   2      200.5
south   3      99.85
west    1      40
total   6      340.35
```

## Use

It needs Node.js 22.18 or newer, which runs TypeScript as it is, and has no dependencies. It is not on npm: clone it.

| Option | What it does |
| --- | --- |
| `--group-by <column>` | One row for each value of the column, with a count. Required |
| `--sum <column>` | Adds the column up in each group. Can be given more than once |
| `--sort <column>` | Sorts the groups by a column of the report. `--sort=-<column>` turns the order around |
| `--limit <number>` | Shows at most this many groups, taken after `--sort`, and adds the rest up in one last row, `other`. A whole number above 0; anything else is an error |
| `--format <name>` | `text` (the default), `markdown` or `csv` |
| `--delimiter <character>` | What separates the cells of the file. A comma by default |

A blank cell in a summed column counts as nothing. Totals are rounded to two decimal places.

From code:

```ts
import { buildReport, parseCsv, render } from './src/index.ts';

const table = parseCsv('region,amount\nnorth,10\nsouth,5\n');
console.log(render(buildReport(table, { groupBy: 'region', sum: ['amount'] }), 'markdown'));
```

## Work on it

`npm test` runs the tests and needs no install. `npm ci && npm run typecheck` checks the types.
See [CONTRIBUTING.md](CONTRIBUTING.md) before you open a pull request.

## License

MIT

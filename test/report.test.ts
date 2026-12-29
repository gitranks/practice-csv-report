import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseCsv } from '../src/csv.ts';
import { render } from '../src/render.ts';
import { buildReport, formatNumber } from '../src/report.ts';

const table = parseCsv('region,amount,tax\nnorth,10,1\nsouth,5,\nnorth,2.5,0.5\neast,7,1\n');

describe('buildReport', () => {
  it('counts and sums each group, in the order the groups appear', () => {
    assert.deepEqual(buildReport(table, { groupBy: 'region', sum: ['amount', 'tax'] }), {
      columns: ['region', 'count', 'amount', 'tax'],
      lines: [
        ['north', '2', '12.5', '1.5'],
        ['south', '1', '5', '0'],
        ['east', '1', '7', '1'],
      ],
      total: ['total', '4', '24.5', '2.5'],
    });
  });

  it('sorts by the name of the group, both ways', () => {
    const namesBy = (sort: string) => buildReport(table, { groupBy: 'region', sort }).lines.map(([name]) => name);
    assert.deepEqual(namesBy('region'), ['east', 'north', 'south']);
    assert.deepEqual(namesBy('-region'), ['south', 'north', 'east']);
  });

  it('puts the groups past the limit into one row', () => {
    const { lines } = buildReport(table, { groupBy: 'region', sum: ['amount'], limit: 1 });
    assert.deepEqual(lines, [
      ['north', '2', '12.5'],
      ['other', '2', '12'],
    ]);
  });

  it('names the columns there are when one is not there', () => {
    assert.throws(() => buildReport(table, { groupBy: 'city' }), /no column "city". The columns are: region, amount, tax/);
    assert.throws(() => buildReport(table, { groupBy: 'region', sort: 'tax' }), /Cannot sort by "tax"/);
  });
});

it('formatNumber rounds to two decimal places', () => {
  assert.equal(formatNumber(2.125 + 10.25), '12.38');
  assert.equal(formatNumber(0.1 + 0.2), '0.3');
  assert.equal(formatNumber(12), '12');
});

describe('render', () => {
  const report = buildReport(table, { groupBy: 'region', sum: ['amount'], limit: 1 });

  it('lines the columns up as text', () => {
    assert.equal(
      render(report),
      ['region  count  amount', 'north   2      12.5', 'other   2      12', 'total   4      24.5'].join('\n'),
    );
  });

  it('draws a Markdown table with the totals in bold', () => {
    assert.equal(
      render(report, 'markdown'),
      [
        '| region | count | amount |',
        '| --- | --- | --- |',
        '| north | 2 | 12.5 |',
        '| other | 2 | 12 |',
        '| **total** | **4** | **24.5** |',
      ].join('\n'),
    );
  });

  it('escapes pipes in headers and group names only in Markdown', () => {
    const products = buildReport(parseCsv('item|size,amount\nlamp | small|blue,10\n'), {
      groupBy: 'item|size',
      sum: ['amount'],
    });
    const rows = render(products, 'markdown').split('\n');
    assert.equal(rows[0], '| item\\|size | count | amount |');
    assert.equal(rows[2], '| lamp \\| small\\|blue | 1 | 10 |');
    assert.ok(render(products, 'text').includes('lamp | small|blue'));
    assert.ok(render(products, 'csv').includes('lamp | small|blue,1,10'));
  });

  it('writes CSV with quotes where they are needed', () => {
    const cities = buildReport(parseCsv('city\n"Paris, France"\n'), { groupBy: 'city' });
    assert.equal(render(cities, 'csv'), 'city,count\n"Paris, France",1\ntotal,1');
  });
});

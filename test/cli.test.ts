import assert from 'node:assert/strict';
import { it } from 'node:test';

import { run } from '../src/cli.ts';

const FILE = 'region,amount\nnorth,10\nsouth,5\n';
const runOn = (...args: string[]) => run(['sales.csv', ...args], () => FILE);

it('prints a report and ends with 0', () => {
  assert.deepEqual(runOn('--group-by', 'region', '--sum', 'amount', '--format', 'csv'), {
    code: 0,
    out: 'region,count,amount\nnorth,1,10\nsouth,1,5\ntotal,2,15',
  });
});

it('reads the example of the README', () => {
  const { code, out } = run(['examples/sales.csv', '--group-by', 'region', '--sum', 'amount']);
  assert.equal(code, 0);
  assert.match(out, /^north {3}2 {6}200\.5$/m);
  assert.match(out, /^total {3}6 {6}340\.35$/m);
});

it('ends with 2 and says why when something is wrong', () => {
  assert.equal(run([]).code, 2);
  assert.match(runOn('--group-by', 'region', '--format', 'pdf').out, /There is no format "pdf"/);
  assert.match(runOn('--group-by', 'region', '--limit', 'few').out, /--limit takes a whole number above 0/);
  assert.match(runOn('--group-by', 'city').out, /There is no column "city"/);
});

it('shows the help', () => {
  assert.match(run(['--help']).out, /^Usage: csv-report/);
  assert.match(run(['--help']).out, /^ {2}--limit <number> .*whole number above 0/m);
});

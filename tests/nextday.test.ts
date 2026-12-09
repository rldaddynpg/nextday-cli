import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatIsoDate,
  nextWeekday,
  parseIsoDate,
  parseWeekday,
} from '../src/weekday.ts';
import { parseArgs, run, UsageError } from '../src/nextday.ts';

function iso(text: string): Date {
  const value = parseIsoDate(text);
  assert.ok(value);
  return value;
}

function capture(argv: string[]): { code: number; out: string[]; err: string[] } {
  const out: string[] = [];
  const err: string[] = [];
  const code = run(argv, (line) => out.push(line), (line) => err.push(line));
  return { code, out, err };
}

test('parseWeekday accepts names and abbreviations', () => {
  assert.equal(parseWeekday('fri'), 5);
  assert.equal(parseWeekday('Friday'), 5);
  assert.equal(parseWeekday('SUN'), 0);
  assert.equal(parseWeekday('mon'), 1);
  assert.equal(parseWeekday('nope'), null);
  assert.equal(parseWeekday(''), null);
});

test('parseIsoDate validates calendar dates', () => {
  assert.ok(parseIsoDate('2024-02-29'));
  assert.equal(parseIsoDate('2023-02-29'), null);
  assert.equal(parseIsoDate('2024-13-01'), null);
  assert.equal(parseIsoDate('2024-00-10'), null);
  assert.equal(parseIsoDate('2024-04-31'), null);
  assert.equal(parseIsoDate('24-04-01'), null);
});

test('nextWeekday moves strictly forward', () => {
  assert.equal(formatIsoDate(nextWeekday(iso('2024-03-01'), 5)), '2024-03-08');
  assert.equal(formatIsoDate(nextWeekday(iso('2024-03-07'), 4)), '2024-03-14');
  assert.equal(formatIsoDate(nextWeekday(iso('2024-12-31'), 3)), '2025-01-01');
  assert.equal(formatIsoDate(nextWeekday(iso('2024-02-28'), 4)), '2024-02-29');
});

test('nextWeekday rejects out-of-range values', () => {
  assert.throws(() => nextWeekday(iso('2024-03-01'), 7), RangeError);
  assert.throws(() => nextWeekday(iso('2024-03-01'), -1), RangeError);
  assert.throws(() => nextWeekday(iso('2024-03-01'), 1.5), RangeError);
});

test('parseArgs handles flags and positionals', () => {
  assert.deepEqual(parseArgs(['2024-03-01', '--weekday', 'fri']), {
    dateText: '2024-03-01',
    weekdayText: 'fri',
    help: false,
    version: false,
  });
  assert.equal(parseArgs(['-h']).help, true);
  assert.equal(parseArgs(['--version']).version, true);
  assert.throws(() => parseArgs(['2024-03-01']), UsageError);
  assert.throws(() => parseArgs(['2024-03-01', '2024-03-02', '-w', 'fri']), UsageError);
  assert.throws(() => parseArgs(['--wat']), UsageError);
});

test('run prints the next date', () => {
  const result = capture(['2024-03-01', '--weekday', 'fri']);
  assert.equal(result.code, 0);
  assert.deepEqual(result.out, ['2024-03-08']);
  assert.deepEqual(result.err, []);
});

test('run accepts full weekday names', () => {
  const result = capture(['2024-03-02', '--weekday', 'Friday']);
  assert.equal(result.code, 0);
  assert.deepEqual(result.out, ['2024-03-08']);
});

test('run prints version', () => {
  const result = capture(['--version']);
  assert.equal(result.code, 0);
  assert.deepEqual(result.out, ['0.1.0']);
});

test('run rejects missing weekday', () => {
  const result = capture(['2024-03-01']);
  assert.equal(result.code, 2);
  assert.equal(result.err[0], 'error: missing --weekday');
});

test('run reports usage failures', () => {
  const badDate = capture(['2024-02-30', '--weekday', 'fri']);
  assert.equal(badDate.code, 2);
  assert.equal(badDate.err[0], 'error: invalid date: 2024-02-30');

  const badWeekday = capture(['2024-03-01', '--weekday', 'nope']);
  assert.equal(badWeekday.code, 2);
  assert.equal(badWeekday.err[0], 'error: invalid weekday: nope');

  const help = capture(['--help']);
  assert.equal(help.code, 0);
  assert.match(help.out[0], /^Usage: nextday/);
});
#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import {
  formatIsoDate,
  nextWeekday,
  parseIsoDate,
  parseWeekday,
} from './weekday.ts';

const VERSION = '0.1.0';

const USAGE = `Usage: nextday <YYYY-MM-DD> --weekday <day>

Find the next occurrence of a weekday after an ISO date.

Options:
  -w, --weekday <day>  weekday name or 3-letter abbreviation
  -h, --help           show this help
  -v, --version        print version`;

export interface CliOptions {
  dateText: string;
  weekdayText: string;
  help: boolean;
  version: boolean;
}

export class UsageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UsageError';
  }
}

export function parseArgs(argv: string[]): CliOptions {
  let dateText = '';
  let weekdayText = '';
  let help = false;
  let version = false;

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--help' || token === '-h') {
      help = true;
      continue;
    }
    if (token === '--version' || token === '-v') {
      version = true;
      continue;
    }
    if (token === '--weekday' || token === '-w') {
      const value = argv[index + 1];
      if (!value || value.startsWith('-')) {
        throw new UsageError('missing weekday value');
      }
      weekdayText = value;
      index += 1;
      continue;
    }
    if (token.startsWith('-')) {
      throw new UsageError(`unknown option: ${token}`);
    }
    if (dateText.length > 0) {
      throw new UsageError('date given more than once');
    }
    dateText = token;
  }

  if (!help && !version) {
    if (dateText.length === 0) {
      throw new UsageError('missing date');
    }
    if (weekdayText.length === 0) {
      throw new UsageError('missing --weekday');
    }
  }

  return { dateText, weekdayText, help, version };
}

export function run(
  argv: string[],
  writeOut: (line: string) => void = console.log,
  writeErr: (line: string) => void = console.error,
): number {
  try {
    const options = parseArgs(argv);
    if (options.help) {
      writeOut(USAGE);
      return 0;
    }
    if (options.version) {
      writeOut(VERSION);
      return 0;
    }

    const date = parseIsoDate(options.dateText);
    if (!date) {
      throw new UsageError(`invalid date: ${options.dateText}`);
    }
    const weekday = parseWeekday(options.weekdayText);
    if (weekday === null) {
      throw new UsageError(`invalid weekday: ${options.weekdayText}`);
    }

    writeOut(formatIsoDate(nextWeekday(date, weekday)));
    return 0;
  } catch (error) {
    if (error instanceof UsageError) {
      writeErr(`error: ${error.message}`);
      writeErr('try --help');
      return 2;
    }
    throw error;
  }
}

export function main(argv: string[] = process.argv.slice(2)): number {
  return run(argv);
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = main();
}
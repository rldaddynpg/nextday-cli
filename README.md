# nextday-cli

Find the next occurrence of a weekday after an ISO date. UTC only, no dependencies.

## Quick start

```sh
node --experimental-strip-types src/nextday.ts 2024-03-01 --weekday fri
# 2024-03-08
```

The date is positional and strictly earlier than the result. A same-day match rolls to the next week.

## Flags

| Flag | Value | Notes |
| --- | --- | --- |
| `--weekday`, `-w` | `mon`..`sun` or full name | required; case-insensitive |
| `--help`, `-h` | none | print usage and exit 0 |
| `--version`, `-v` | none | print version and exit 0 |
| positional | `YYYY-MM-DD` | required unless help/version |

Weekday aliases are the English full name or its first three letters.

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | next date printed |
| `2` | usage, date, or weekday error |

## Samples

```sh
$ node --experimental-strip-types src/nextday.ts 2024-03-01 --weekday fri
2024-03-08

$ node --experimental-strip-types src/nextday.ts 2024-03-07 -w thu
2024-03-14

$ node --experimental-strip-types src/nextday.ts 2024-02-28 -w thu
2024-02-29
```

The final sample crosses a leap day. The tool never returns the input date.

## Rules

- Dates use the proleptic Gregorian calendar in UTC.
- Years are limited to 1000 through 9999.
- Invalid calendar dates fail before weekday lookup.
- Output is always `YYYY-MM-DD`.

## Tests

```sh
node --experimental-strip-types --test tests/nextday.test.ts
```

The suite covers aliases, leap days, year rollover, and CLI exit codes.

## Limits

No timezone conversion, localization, or date arithmetic beyond the next weekday.
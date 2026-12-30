# Changelog

## Unreleased

- Fixed: sorting by count or a summed column now compares numbers numerically instead of as text.
- Fixed: totals are rounded to two decimal places, so `2.125 + 10.25` is shown as `12.38` and not as `12.375`.

## 0.2.0

- Added: `--format markdown` and `--format csv`.
- Added: `--sum` can be given more than once.

## 0.1.0

- The first version: groups, counts and sums as text.

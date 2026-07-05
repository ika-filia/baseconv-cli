# baseconv-cli

Convert integers between bases 2 and 36. Input is parsed as a bigint, so long values do not lose digits. Output can be grouped for eyeballing binary or hex dumps.

## Quick start

```sh
node --experimental-strip-types src/cli.ts 255 --from 10 --to 16
```

```text
ff
```

A longer value with four-digit groups:

```sh
node --experimental-strip-types src/cli.ts 3735928559 --from 10 --to 16 --group 4
```

```text
dead beef
```

## How it works

1. `parseInBase` walks the input from left to right, rejecting any digit that is not valid for the source base.
2. The value is accumulated as a `bigint` so bases and output length do not hit JavaScript number limits.
3. `formatInBase` repeatedly divides by the target base and maps remainders through `0123456789abcdefghijklmnopqrstuvwxyz`.
4. `groupDigits` splits from the right, preserving a leading minus sign.

Spaces and underscores are ignored inside the input. A leading `+` or `-` is accepted.

## Options

| Flag | Default | Purpose |
| --- | --- | --- |
| `-f, --from <base>` | `10` | Input base, 2 through 36 |
| `-t, --to <base>` | `16` | Output base, 2 through 36 |
| `-g, --group <size>` | `4` | Digits per group; `0` disables grouping |
| `--no-group` | off | Same as `--group 0` |
| `-s, --separator <text>` | space | Text placed between groups |
| `-u, --upper` | off | Uppercase output digits |
| `-h, --help` | off | Print usage and exit |

Exit codes: `0` for success or help, `2` for bad input, invalid bases, or invalid flags.

## Examples

Binary with byte-sized groups:

```sh
baseconv 65535 --from 10 --to 2 --group 8
```

```text
1111 1111 1111 1111
```

Base 36 with a custom separator:

```sh
baseconv 123456789 --from 10 --to 36 --separator -
```

```text
21i3v9
```

## Project layout

- `src/baseconv.ts` contains parsing, formatting, and grouping.
- `src/cli.ts` handles flags, help text, output, and exit codes.
- `tests/` holds `node:test` coverage for the library and the command line.
- `package.json` wires the test and check scripts.

## Development

```sh
npm test
npm run check
```

Tests use only `node:test` and `node:assert/strict`. There are no runtime dependencies.

## Limits

Bases are limited to 2 through 36. Fractions, prefixes such as `0x`, and locale-specific separators are not supported. Grouping is cosmetic and happens after conversion.

## License

MIT. See `LICENSE`.

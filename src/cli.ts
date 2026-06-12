import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { BaseError, MAX_BASE, MIN_BASE, convert } from './baseconv.ts';

export interface CliOptions {
  from: number;
  to: number;
  group: number;
  separator: string;
  upper: boolean;
}

const HELP = `baseconv - convert integers between bases ${MIN_BASE} and ${MAX_BASE}

usage: baseconv <number> [options]

options:
  -f, --from <base>       input base (default: 10)
  -t, --to <base>         output base (default: 16)
  -g, --group <size>      group output digits (default: 4)
      --no-group          disable grouping
  -s, --separator <text>  group separator (default: space)
  -u, --upper             uppercase output digits
  -h, --help              show this help
`;

function parseBase(name: string, value: string): number {
  if (!/^\d+$/.test(value)) {
    throw new BaseError(`${name} must be an integer`);
  }
  const base = Number(value);
  if (base < MIN_BASE || base > MAX_BASE) {
    throw new BaseError(`${name} must be from ${MIN_BASE} to ${MAX_BASE}`);
  }
  return base;
}

function parseGroup(value: string): number {
  if (!/^\d+$/.test(value)) {
    throw new BaseError('group must be a non-negative integer');
  }
  return Number(value);
}

export function parseCli(argv: string[]): { help: true } | { help: false; input: string; options: CliOptions } {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      from: { type: 'string', short: 'f', default: '10' },
      to: { type: 'string', short: 't', default: '16' },
      group: { type: 'string', short: 'g', default: '4' },
      'no-group': { type: 'boolean', default: false },
      separator: { type: 'string', short: 's', default: ' ' },
      upper: { type: 'boolean', short: 'u', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    return { help: true };
  }
  if (positionals.length !== 1) {
    throw new BaseError('expected exactly one number');
  }

  const group = values['no-group'] ? 0 : parseGroup(values.group as string);
  return {
    help: false,
    input: positionals[0],
    options: {
      from: parseBase('from', values.from as string),
      to: parseBase('to', values.to as string),
      group,
      separator: values.separator as string,
      upper: values.upper as boolean,
    },
  };
}

export function run(
  argv: string[],
  writeOut: (text: string) => void = (text) => process.stdout.write(text),
  writeErr: (text: string) => void = (text) => process.stderr.write(text),
): number {
  try {
    const parsed = parseCli(argv);
    if (parsed.help) {
      writeOut(HELP);
      return 0;
    }
    const output = convert(parsed.input, parsed.options.from, parsed.options.to, {
      group: parsed.options.group,
      separator: parsed.options.separator,
      upper: parsed.options.upper,
    });
    writeOut(`${output}\n`);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    writeErr(`baseconv: ${message}\n`);
    return 2;
  }
}

export function main(argv = process.argv.slice(2)): void {
  const code = run(argv);
  if (code !== 0) {
    process.exitCode = code;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}

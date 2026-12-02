#!/usr/bin/env node
// eleventy-baseline <command> [options]

import { create } from './commands/create.js';

const COMMANDS = {
	create: { run: create, about: 'Create a new site from a template' }
};

const HELP = `Eleventy Baseline.

Usage:
  npx eleventy-baseline <command> [options]

Commands:
${Object.entries(COMMANDS)
	.map(([name, { about }]) => `  ${name.padEnd(10)}${about}`)
	.join('\n')}

Run a command with --help to see its options.
`;

const [name, ...rest] = process.argv.slice(2);

if (!name || name === '-h' || name === '--help') {
	console.log(HELP);
} else if (COMMANDS[name]) {
	await COMMANDS[name].run(rest);
} else {
	console.error(`There is no command called ${name}.\n\n${HELP}`);
	process.exit(1);
}

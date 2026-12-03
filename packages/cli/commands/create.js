// eleventy-baseline create [folder] [--template name] [--force]
// Copies a template into a new or empty folder and sets the package name.
// With --force it writes into a folder that is not empty and lists the files it overwrote.

import { cpSync, existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const TEMPLATES = {
	quickstart: 'one page and a layout, as in the quickstart docs',
	simple: 'pages, posts, a layout and a stylesheet, as in the tutorial',
	multilingual: 'pages in English and Dutch, with a language switcher',
	minimal:'one HTML page, no layout: for trying Baseline out or reporting a bug'
};
const DEFAULT_TEMPLATE = 'quickstart';
const DEFAULT_FOLDER = 'simple-baseline-site';

const HELP = `Create a new site with Eleventy Baseline.

Usage:
  npm create eleventy-baseline [folder] -- [options]
  npx eleventy-baseline create [folder] [options]

The folder defaults to ${DEFAULT_FOLDER}. It must be new or empty, unless you pass --force.

Options:
  -t, --template <name>  Which template to start from (default: ${DEFAULT_TEMPLATE})
  -f, --force            Write into a folder that is not empty. Files with the same
                         name are overwritten; everything else is left alone
  -h, --help             Show this help

Templates:
${Object.entries(TEMPLATES)
	.map(([name, about]) => `  ${name.padEnd(14)}${about}`)
	.join('\n')}

Example:
  npm create eleventy-baseline my-site -- --template minimal
`;

/**
 * Create a new site from a template.
 * @param {string[]} argv - Arguments after the command name.
 */
export function create(argv) {
	let parsed;
	try {
		parsed = parseArgs({
			args: argv,
			allowPositionals: true,
			options: {
				template: { type: 'string', short: 't' },
				force: { type: 'boolean', short: 'f' },
				help: { type: 'boolean', short: 'h' }
			}
		});
	} catch (err) {
		stop(`${err.message}\n\n${HELP}`);
	}
	if (parsed.values.help) {
		console.log(HELP);
		return;
	}
	if (parsed.positionals.length > 1) {
		stop(`Give one folder name, not ${parsed.positionals.length}.\n\n${HELP}`);
	}

	const template = parsed.values.template ?? DEFAULT_TEMPLATE;
	if (!TEMPLATES[template]) {
		stop(`There is no template called ${template}. Pick one of: ${Object.keys(TEMPLATES).join(', ')}.`);
	}

	const folder = parsed.positionals[0] ?? DEFAULT_FOLDER;
	const target = resolve(folder);
	// A folder with only .git in it counts as empty.
	const existing = existsSync(target) ? readdirSync(target).filter((name) => name !== '.git') : [];
	if (existing.length > 0 && !parsed.values.force) {
		stop(`${folder} is not empty. Pick a new folder name, or pass --force to write into it.`);
	}

	// Today's local date as YYYY-MM-DD, for the sample post.
	const now = new Date();
	const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
		.map((n) => String(n).padStart(2, '0'))
		.join('-');

	// With --force, note which existing files the template is about to overwrite.
	const source = new URL(`../templates/${template}/`, import.meta.url);
	const files = readdirSync(source, { recursive: true });
	const overwritten = files
		.map((file) => (file === 'gitignore' ? '.gitignore' : file).replace('YYYY-MM-DD', today))
		.filter((file) => existsSync(join(target, file)) && statSync(join(target, file)).isFile());

	cpSync(source, target, { recursive: true });

	// npm drops .gitignore from published packages, so the templates ship it without the dot.
	renameSync(join(target, 'gitignore'), join(target, '.gitignore'));

	// The sample post ships as YYYY-MM-DD-hello-world.md, so it is dated the day the site is made.
	for (const file of files) {
		if (basename(file).includes('YYYY-MM-DD')) {
			renameSync(join(target, file), join(target, file.replace('YYYY-MM-DD', today)));
		}
	}

	const pkgPath = join(target, 'package.json');
	const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
	// npm package names are lowercase with no spaces: "My Site" becomes "my-site".
	pkg.name = basename(target).toLowerCase().replaceAll(' ', '-');
	writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

	if (overwritten.length) console.log(`\nOverwritten in ${folder}:\n${overwritten.map((file) => `  ${file}`).join('\n')}`);

	// No cd line when the site was created in the current folder.
	const cd = target === process.cwd() ? '' : `  cd ${folder}\n`;
	console.log(`
Created ${folder} from the ${template} template.

${cd}  npm install
  npm start
`);
}

function stop(message) {
	console.error(message);
	process.exit(1);
}

// Behaviour of the create command, run the way people run it: as a separate process, with no
// terminal attached. Each test gets its own temporary folder.

import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../bin.js', import.meta.url));
const wrapper = fileURLToPath(new URL('../../create-eleventy-baseline/index.js', import.meta.url));
const short = fileURLToPath(new URL('../../eleventy-baseline/index.js', import.meta.url));

let dir;
beforeEach(() => (dir = mkdtempSync(join(tmpdir(), 'eleventy-baseline-'))));
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const run = (file, ...args) => {
	const { status, stdout, stderr } = spawnSync(process.execPath, [file, ...args], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
	return { status, out: stdout + stderr };
};
const cli = (...args) => run(bin, ...args);
const read = (...path) => readFileSync(join(dir, ...path), 'utf8');
const today = () => {
	const now = new Date();
	return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
};

test('no command prints the help', () => {
	const { status, out } = cli();
	assert.equal(status, 0);
	assert.match(out, /Commands:/);
});

test('an unknown command is refused', () => {
	const { status, out } = cli('nope');
	assert.equal(status, 1);
	assert.match(out, /There is no command called nope/);
});

test('create --help prints the help', () => {
	const { status, out } = cli('create', '--help');
	assert.equal(status, 0);
	assert.match(out, /npm create eleventy-baseline \[folder\]/);
	assert.deepEqual(readdirSync(dir), []);
});

test('without options, it creates simple-baseline-site from quickstart', () => {
	const { status, out } = cli('create');
	assert.equal(status, 0);
	assert.match(out, /from the quickstart template/);
	assert.match(out, /cd simple-baseline-site\n/);
	assert.equal(JSON.parse(read('simple-baseline-site', 'package.json')).name, 'simple-baseline-site');
	assert.ok(existsSync(join(dir, 'simple-baseline-site', 'src', 'index.md')));
});

test('--template minimal gives one HTML page with no layout', () => {
	const { status } = cli('create', 'site', '--template', 'minimal');
	assert.equal(status, 0);
	assert.match(read('site', 'src', 'index.html'), /<baseline-head><\/baseline-head>/);
	assert.equal(existsSync(join(dir, 'site', 'src', '_includes')), false);
});

test('-t works too, and the default folder is the same for every template', () => {
	const { status } = cli('create', '-t', 'minimal');
	assert.equal(status, 0);
	assert.ok(existsSync(join(dir, 'simple-baseline-site', 'src', 'index.html')));
});

test('--template multilingual gives a home page per language and no posts', () => {
	const { status } = cli('create', 'site', '-t', 'multilingual');
	assert.equal(status, 0);
	assert.ok(existsSync(join(dir, 'site', 'src', 'content', 'en', 'pages', 'index.md')));
	assert.ok(existsSync(join(dir, 'site', 'src', 'content', 'nl', 'pages', 'index.md')));
	assert.equal(existsSync(join(dir, 'site', 'src', 'content', 'en', 'posts')), false);
});

test('an unknown template is refused', () => {
	const { status, out } = cli('create', 'site', '-t', 'nope');
	assert.equal(status, 1);
	assert.match(out, /There is no template called nope\. Pick one of: quickstart, simple, multilingual, minimal/);
	assert.deepEqual(readdirSync(dir), []);
});

test('the package name follows the folder', () => {
	cli('create', 'my-blog');
	assert.equal(JSON.parse(read('my-blog', 'package.json')).name, 'my-blog');
});

test('the package name is lowercase with no spaces, the folder keeps its name', () => {
	cli('create', 'My Site');
	assert.equal(JSON.parse(read('My Site', 'package.json')).name, 'my-site');
});

test('gitignore is renamed to .gitignore', () => {
	cli('create', 'site');
	assert.ok(existsSync(join(dir, 'site', '.gitignore')));
	assert.equal(existsSync(join(dir, 'site', 'gitignore')), false);
});

test('a second folder name is refused', () => {
	const { status, out } = cli('create', 'one', 'two');
	assert.equal(status, 1);
	assert.match(out, /Give one folder name, not 2/);
	assert.deepEqual(readdirSync(dir), []);
});

test('an unknown option is refused', () => {
	const { status, out } = cli('create', 'site', '--yes');
	assert.equal(status, 1);
	assert.match(out, /Unknown option '--yes'/);
	assert.deepEqual(readdirSync(dir), []);
});

test('a folder that is not empty is refused', () => {
	mkdirSync(join(dir, 'site'));
	writeFileSync(join(dir, 'site', 'README.md'), 'mine');
	const { status, out } = cli('create', 'site');
	assert.equal(status, 1);
	assert.match(out, /site is not empty/);
	assert.equal(existsSync(join(dir, 'site', 'package.json')), false);
});

test('--force writes into it, lists what it overwrote, and leaves the rest alone', () => {
	mkdirSync(join(dir, 'site'));
	writeFileSync(join(dir, 'site', 'README.md'), 'mine');
	writeFileSync(join(dir, 'site', 'package.json'), '{}');
	const { status, out } = cli('create', 'site', '--force');
	assert.equal(status, 0);
	assert.match(out, /Overwritten in site:\n {2}package\.json/);
	assert.doesNotMatch(out, /README\.md/);
	assert.equal(read('site', 'README.md'), 'mine');
	assert.equal(JSON.parse(read('site', 'package.json')).name, 'site');
});

test('-f into a folder with only new files lists nothing', () => {
	mkdirSync(join(dir, 'site'));
	writeFileSync(join(dir, 'site', 'README.md'), 'mine');
	const { status, out } = cli('create', 'site', '-f');
	assert.equal(status, 0);
	assert.doesNotMatch(out, /Overwritten/);
});

test('the sample post is dated today', () => {
	const { status } = cli('create', 'site', '-t', 'simple');
	assert.equal(status, 0);
	const posts = readdirSync(join(dir, 'site', 'src', 'content', 'posts'));
	assert.ok(posts.includes(`${today()}-hello-world.md`));
	assert.equal(posts.some((file) => file.includes('YYYY-MM-DD')), false);
});

test('--force lists the sample post by its dated name', () => {
	mkdirSync(join(dir, 'site', 'src', 'content', 'posts'), { recursive: true });
	writeFileSync(join(dir, 'site', 'src', 'content', 'posts', `${today()}-hello-world.md`), 'mine');
	const { status, out } = cli('create', 'site', '-t', 'simple', '--force');
	assert.equal(status, 0);
	assert.match(out, new RegExp(`${today()}-hello-world\\.md`));
	assert.doesNotMatch(out, /YYYY-MM-DD/);
});

test('in the current folder, the next steps have no cd line', () => {
	const { status, out } = cli('create', '.');
	assert.equal(status, 0);
	assert.doesNotMatch(out, /cd /);
	assert.match(out, /\n {2}npm install\n {2}npm start/);
});

test('a folder with only .git in it counts as empty', () => {
	mkdirSync(join(dir, 'site', '.git'), { recursive: true });
	const { status } = cli('create', 'site');
	assert.equal(status, 0);
	assert.ok(existsSync(join(dir, 'site', 'package.json')));
});

test('an empty folder is fine', () => {
	mkdirSync(join(dir, 'site'));
	const { status } = cli('create', 'site');
	assert.equal(status, 0);
	assert.ok(existsSync(join(dir, 'site', 'package.json')));
});

test('npm create eleventy-baseline does the same as create', () => {
	const { status } = run(wrapper, 'site');
	assert.equal(status, 0);
	assert.ok(existsSync(join(dir, 'site', 'eleventy.config.js')));
});

test('npx eleventy-baseline does the same as the scoped CLI', () => {
	const { status, out } = run(short, 'create', 'site');
	assert.equal(status, 0);
	assert.match(out, /Created site/);
});

test('every template has the versions in versions.json', () => {
	const versions = JSON.parse(readFileSync(new URL('../../../versions.json', import.meta.url), 'utf8'));
	const templates = new URL('../templates/', import.meta.url);
	const wrong = [];
	for (const template of readdirSync(templates)) {
		const { dependencies } = JSON.parse(readFileSync(new URL(`${template}/package.json`, templates), 'utf8'));
		for (const [name, version] of Object.entries(versions)) {
			if (dependencies[name] !== version) wrong.push(`${template}: ${name} is ${dependencies[name]}, versions.json says ${version}`);
		}
	}
	assert.deepEqual(wrong, [], `Run npm run bump:\n${wrong.join('\n')}`);
});

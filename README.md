# Eleventy Baseline CLI

Create a new site with [Eleventy Baseline](https://www.eleventy-baseline.dev/).

## Usage

```bash
npm create eleventy-baseline
```

This creates a folder called `simple-baseline-site` from the `quickstart` template. To choose the folder:

```bash
npm create eleventy-baseline my-site
```

To choose the template:

```bash
npm create eleventy-baseline my-site -- --template minimal
```

The `--` passes the options on to the command instead of to npm.

Then:

```bash
cd my-site
npm install
npm start
```

## Options

| Option | What it does |
| --- | --- |
| `-t`, `--template <name>` | The template to start from. Default: `quickstart`. |
| `-f`, `--force` | Write into a folder that is not empty. Files with the same name are overwritten, everything else is left alone. The overwritten files are listed. |
| `-h`, `--help` | Show the help. |

## Templates

| Template | What you get |
| --- | --- |
| `quickstart` | One page and a layout, as in the [quickstart docs](https://www.eleventy-baseline.dev/docs/introduction/quickstart/). |
| `simple` | Pages, posts, a layout and a stylesheet, as in the [tutorial](https://www.eleventy-baseline.dev/docs/tutorial/simple-baseline-site/). |
| `multilingual` | Pages in English and Dutch, with a language switcher. |
| `minimal` | One HTML page, no layout. For trying Baseline out or reporting a bug. |

## What it does

- Copies the template into the folder.
- Sets the package name from the folder name, in lowercase with spaces as dashes.
- Dates the sample post with today's date, in the `simple` template.
- Prints the next steps.

It does not run `npm install` and does not set up git. The folder must be new or empty, unless you pass `--force`. A folder with only `.git` in it counts as empty, so you can run `git init` first.

To create the site in the folder you are in:

```bash
npm create eleventy-baseline .
```

## Requirements

Node 22 or later.

## Packages

This repo publishes three packages:

| Package | What it is |
| --- | --- |
| `create-eleventy-baseline` | Runs `npm create eleventy-baseline`. |
| `eleventy-baseline` | The short name: `npx eleventy-baseline create`. |
| `@apleasantview/eleventy-baseline` | The code: commands, templates and tests. |

The first two only pass your arguments on to the third.

## Development

```bash
npm install
npm test        # run the tests
npm run check   # copy, install and build every template
npm run bump    # write the versions in versions.json into the templates
```

To release with a new plugin version: edit `versions.json`, run `npm run bump`, then `npm run check`.

## Links

- Docs: [eleventy-baseline.dev](https://www.eleventy-baseline.dev/)
- Plugin: [eleventy-plugin-baseline](https://github.com/apleasantview/eleventy-plugin-baseline)
- Issues: [eleventy-baseline-cli/issues](https://github.com/apleasantview/eleventy-baseline-cli/issues)

## License

MIT

import baseline, { config as baselineConfig } from '@apleasantview/eleventy-plugin-baseline';

const settings = {
	title: 'My Baseline Site',
	url: process.env.BASELINE_URL || (process.env.ELEVENTY_RUN_MODE === 'serve' ? 'http://localhost:8080/' : undefined),
	defaultLanguage: 'en',

	head: {
		meta: [{ name: 'color-scheme', content: 'light dark' }],
		style: [{ content: 'body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 2rem auto; }' }]
	}
};

export default async function (eleventyConfig) {
	await eleventyConfig.addPlugin(
		baseline(settings, {
			head: { showGenerator: true }
		})
	);

	eleventyConfig.addGlobalData('settings', settings);
}

export const config = baselineConfig;

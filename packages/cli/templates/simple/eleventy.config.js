import baseline, { config as baselineConfig } from '@apleasantview/eleventy-plugin-baseline';
import settings from './src/_data/settings.js';

/** @param {import("@11ty/eleventy").UserConfig} eleventyConfig */
export default async function (eleventyConfig) {
	await eleventyConfig.addPlugin(
		baseline(settings, {
			head: { showGenerator: true }
		})
	);

	eleventyConfig.addCollection('posts', (collectionApi) =>
		collectionApi.getFilteredByGlob('src/content/**/posts/*.md')
	);
}

export const config = baselineConfig;

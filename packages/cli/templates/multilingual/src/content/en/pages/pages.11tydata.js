export default {
	permalink: function ({ slug, page }) {
		return `/${this.slugify(slug || page.fileSlug)}/`;
	}
};

export default {
	permalink: function ({ slug, page }) {
		return `/nl/${this.slugify(slug || page.fileSlug)}/`;
	}
};

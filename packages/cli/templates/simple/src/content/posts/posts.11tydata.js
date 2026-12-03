export default {
	layout: 'layouts/post.njk',
	type: 'article',
	permalink: function ({ slug, page }) {
		return `/posts/${this.slugify(slug || page.fileSlug)}/`;
	}
};

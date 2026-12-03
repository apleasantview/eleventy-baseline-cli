export default {
	title: 'My Baseline Site',
	tagline: 'Start building your site',
	url: process.env.BASELINE_URL || (process.env.ELEVENTY_RUN_MODE === 'serve' ? 'http://localhost:8080/' : undefined),
	defaultLanguage: 'en',
	noindex: false,

	head: {
		link: [{ rel: 'stylesheet', href: '/assets/css/index.css' }],
		script: [{ src: '/assets/js/index.js', defer: true }],
		meta: [{ name: 'color-scheme', content: 'light dark' }]
	}
};

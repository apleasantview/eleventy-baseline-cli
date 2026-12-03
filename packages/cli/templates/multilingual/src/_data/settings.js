export default {
	title: 'My Baseline Site',
	tagline: 'Start building your site',
	url: process.env.BASELINE_URL || (process.env.ELEVENTY_RUN_MODE === 'serve' ? 'http://localhost:8080/' : undefined),
	noindex: false,

	defaultLanguage: 'en',
	languages: {
		en: {
			contentDir: 'content/en/',
			locale: 'en',
			languageName: 'English',
			title: 'My Baseline Site',
			tagline: 'Start building your site'
		},
		nl: {
			contentDir: 'content/nl/',
			locale: 'nl',
			languageName: 'Nederlands',
			title: 'Mijn Baseline-site',
			tagline: 'Begin met het bouwen van je site'
		}
	},

	head: {
		link: [{ rel: 'stylesheet', href: '/assets/css/index.css' }],
		script: [{ src: '/assets/js/index.js', defer: true }],
		meta: [{ name: 'color-scheme', content: 'light dark' }]
	}
};

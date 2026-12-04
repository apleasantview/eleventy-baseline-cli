---
title: 'Hello Eleventy Baseline'
slug: 'home'
description: 'A simple site built with Eleventy and Baseline: pages, posts and a layout.'
permalink: '/'
---

You are looking at a page rendered with Eleventy and the Baseline plugin defaults.

Read more [[about | about this site]].

## Latest posts

<ul>
{%- for post in collections.posts | reverse %}
	{%- set published = post.data._pageContext.page.datePublished %}
	<li><a href="{{ post.url }}">{{ post.data.title }}</a> - <time datetime="{{ published }}">{{ published }}</time></li>
{%- endfor %}
</ul>

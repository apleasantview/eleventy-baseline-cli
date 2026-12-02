#!/usr/bin/env node
// npm create eleventy-baseline: the same as eleventy-baseline create.

import { create } from '@apleasantview/eleventy-baseline/create';

await create(process.argv.slice(2));

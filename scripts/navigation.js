'use strict';

const { readFileSync } = require('node:fs');
const { join } = require('node:path');

// Keep Butterfly's scroll handler and its PJAX cleanup. Ignore jitter relative
// to the last accepted position, so several small wheel movements still count.
hexo.extend.generator.register('skyhive-navigation', function () {
  const source = readFileSync(join(this.theme_dir, 'source/js/main.js'), 'utf8');
  const direction = 'const isDown = scrollDirection(currentTop)';
  if (!source.includes(direction)) {
    throw new Error('Butterfly scroll handler changed. Review the navigation deadband.');
  }
  return {
    path: 'js/site-navigation.js',
    data: source.replace(direction, [
      'if (currentTop > 56 && flag && Math.abs(currentTop - initTop) < 4) return',
      direction
    ].join('\n      '))
  };
});

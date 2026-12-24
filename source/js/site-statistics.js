(() => {
  const number = new Intl.NumberFormat('zh-CN');
  const month = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: 'long'
  });
  let observer;

  function formatCount(element, unit) {
    const value = element.textContent.trim();
    const match = /^(\d+(?:\.\d+)?)(k?)$/i.exec(value);
    if (!match) return;
    const count = Number(match[1]) * (match[2] ? 1000 : 1);
    element.textContent = count >= 10000
      ? number.format(Math.round(count / 1000) / 10) + ' 万' + unit
      : number.format(count) + ' ' + unit;
    element.title = (match[2] ? '约 ' : '') + number.format(count) + ' ' + unit;
  }

  function refresh() {
    observer?.disconnect();
    const card = document.querySelector('.card-webinfo');
    if (!card) return;

    const counters = new Map();
    for (const row of card.querySelectorAll('.webinfo-item')) {
      const label = row.querySelector('.item-name');
      const value = row.querySelector('.item-count');
      switch (label.textContent.replace(/[\s:：]/g, '')) {
        case '文章数目':
          formatCount(value, '篇');
          break;
        case '本站总字数':
          formatCount(value, '字');
          break;
        case '运行时间':
          value.title = '已运行 ' + value.textContent;
          label.textContent = '开站时间';
          value.textContent = month.format(new Date(value.dataset.publishdate));
          break;
        case '最后更新时间':
          label.textContent = '站点更新';
          value.textContent = new Date(value.dataset.lastpushdate).toLocaleDateString('zh-CN', {
            timeZone: 'Asia/Shanghai', year: 'numeric', month: 'long', day: 'numeric'
          });
          break;
        case '本站访客数':
          counters.set(value, '人');
          break;
        case '本站总浏览量':
          counters.set(value, '次');
          break;
      }
    }

    // Busuanzi can finish before or after the card is rendered.
    observer = new MutationObserver(records => {
      for (const { target } of records) {
        const element = target.nodeType === Node.TEXT_NODE ? target.parentElement : target;
        if (counters.has(element)) formatCount(element, counters.get(element));
      }
    });
    for (const [element, unit] of counters) {
      if (element.querySelector('i')) element.textContent = '暂无数据';
      formatCount(element, unit);
      observer.observe(element, { childList: true, characterData: true, subtree: true });
    }
  }

  document.addEventListener('DOMContentLoaded', refresh);
  document.addEventListener('pjax:complete', () => queueMicrotask(refresh));
})();

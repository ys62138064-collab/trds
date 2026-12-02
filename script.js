/* ARTLAB 艺研所 · 研究笔记 08
   交互脚本：问卷饼图、进度条、滚动动效、导航与图片预览
   无第三方依赖，可直接部署到 GitHub Pages */

(function () {
  'use strict';

  var PALETTE = {
    blue: '#3366cc',
    red: '#dc3912',
    orange: '#ff9900',
    green: '#109618',
    purple: '#7b61c9'
  };

  /* 每张图表的题目、选项与结论均来自研究原稿 */
  var CHARTS = {
    fig1: {
      num: '图 1',
      title: '刚才的画，对你来说难不难？（认知负荷）',
      note: '27 则回答',
      slices: [
        { label: '很容易', value: 22.2, color: 'blue' },
        { label: '非常难', value: 77.8, color: 'red' }
      ],
      caption: '77.8% 的孩子认为「刚才的画很难」——认知负荷在落笔前就已堆满'
    },
    fig2: {
      num: '图 2',
      title: '今天画草图／开始画的时候，你卡住了吗？（过程机制）',
      note: '27 则回答',
      slices: [
        { label: '很快就开始了', value: 22.2, color: 'blue' },
        { label: '卡住了', value: 77.8, color: 'red' }
      ],
      caption: '77.8% 的比例「卡住了」——技法门槛直接冻结了开始创作的动作'
    },
    fig3: {
      num: '图 3',
      title: '今天你主要从哪裡得到画画的想法？（过程机制）',
      note: '27 则回答',
      slices: [
        { label: '老师的示范', value: 70.4, color: 'blue' },
        { label: '自己想的', value: 14.8, color: 'red' },
        { label: '同学', value: 14.8, color: 'orange' }
      ],
      caption: '70.4% 极度依赖老师的示范——创意尚未发生，动作已被代劳'
    },
    fig4: {
      num: '图 4',
      title: '今天画画时，你脑子里冒出了多少种不同的想法呢？（流畅性）',
      note: '23 则回答',
      slices: [
        { label: '今天超级多', value: 82.6, color: 'blue' },
        { label: '一般般', value: 13.0, color: 'red' },
        { label: '很少', value: 4.4, color: 'orange' }
      ],
      caption: '流畅性 82.6%：想法「超级多」，产出量不再被技法限制'
    },
    fig5: {
      num: '图 5',
      title: '你的想法是各种各样的（比如有房子、有外星人、有海洋）还是都差不多？（变通性）',
      note: '23 则回答',
      slices: [
        { label: '各种各样', value: 78.3, color: 'blue' },
        { label: '差不多', value: 17.4, color: 'red' },
        { label: '都一样', value: 4.3, color: 'orange' }
      ],
      caption: '变通性 78.3%：想法「各种各样」，能跨题材切换而不重复'
    },
    fig6: {
      num: '图 6',
      title: '你觉得你的作品跟 AI 给的例子比起来，够不够特别？（独创性）',
      note: '23 则回答',
      slices: [
        { label: '非常特别', value: 65.2, color: 'blue' },
        { label: '有一点点特别', value: 17.4, color: 'red' },
        { label: '不太特别／差不多', value: 17.4, color: 'orange' }
      ],
      caption: '独创性 65.2%：认为自己的作品与 AI 相比「非常特别」'
    },
    fig7: {
      num: '图 7',
      title: '你有没有给自己的作品添加很多有趣的小细节（比如花纹、小动物、背景故事）？（精致性）',
      note: '23 则回答',
      slices: [
        { label: '加了超多细节', value: 87.0, color: 'blue' },
        { label: '加了一些', value: 13.0, color: 'red' },
        { label: '没加什么细节', value: 0, color: 'orange' }
      ],
      caption: '精致性 87.0%：主动为自己的作品添加许多有趣的小细节'
    },
    fig8: {
      num: '图 8',
      title: '你今天画画的时候，觉得脑子累不累？（认知负荷核心题）',
      note: '22 则回答',
      slices: [
        { label: '一点也不累', value: 72.7, color: 'blue' },
        { label: '有一点点累', value: 22.7, color: 'red' },
        { label: '非常累', value: 2.3, color: 'orange' },
        { label: '还好', value: 2.3, color: 'green' }
      ],
      caption: '72.7% 说「一点也不累」——内在负荷被生成式 AI 显著削弱'
    },
    fig9: {
      num: '图 9',
      title: '你觉得今天的画画任务难不难？（辅助认知负荷题）',
      note: '23 则回答',
      slices: [
        { label: '很容易', value: 69.6, color: 'blue' },
        { label: '有点难', value: 26.1, color: 'red' },
        { label: '非常难', value: 4.3, color: 'orange' }
      ],
      caption: '69.6% 认为画画的任务很容易——门槛与心理压力同时下降'
    },
    fig10: {
      num: '图 10',
      title: '1. 你觉得 AI 工具（生成的图片／动画）好玩吗？',
      note: '21 则回答',
      slices: [
        { label: '好玩', value: 95.2, color: 'blue' },
        { label: '不太好玩', value: 0, color: 'red' },
        { label: '不好玩', value: 4.8, color: 'orange' }
      ],
      caption: '95.2% 觉得 AI「好玩」——新奇效应最直接的证据'
    },
    fig11: {
      num: '图 11',
      title: '4. 如果下次画画，你还会想用 AI 来帮忙吗？',
      note: '21 则回答',
      slices: [
        { label: '很想继续', value: 90.5, color: 'blue' },
        { label: '都可以', value: 0, color: 'red' },
        { label: '不想用了', value: 9.5, color: 'orange' }
      ],
      caption: '90.5% 希望下次继续用 AI 帮忙——使用意愿高度集中'
    },
    fig12: {
      num: '图 12',
      title: '3. 你觉得是你在指挥 AI 画画，还是 AI 在指挥你画？（控制感核心题）',
      note: '21 则回答',
      slices: [
        { label: '我在指挥 AI', value: 76.2, color: 'blue' },
        { label: '我们相互配合', value: 9.5, color: 'red' },
        { label: 'AI 在指挥我', value: 14.3, color: 'orange' }
      ],
      caption: '76.2% 感受到「我在指挥 AI 画画」——能动性目前仍然在场'
    },
    fig13: {
      num: '图 13',
      title: '5.（伦理认知题）如果 AI 帮你生成了一幅很漂亮的画，你觉得这幅画的「小主人」（作者）是谁？',
      note: '21 则回答',
      slices: [
        { label: '是我自己', value: 52.4, color: 'blue' },
        { label: '是 AI', value: 19.0, color: 'red' },
        { label: '是我们俩一起合作完成的', value: 28.6, color: 'orange' }
      ],
      caption: '伦理认知题：如果 AI 帮你生成了一幅很漂亮的画，这幅画的「小主人」是谁？'
    }
  };

  var PIE_START_ANGLE = 90; // 与 Google 表格饼图一致：从 3 点钟方向顺时针起始
  var LABEL_RADIUS = 31;    // 标签距圆心的百分比半径

  function formatPercent(value) {
    return Number(value.toFixed(1)) + '%';
  }

  function buildPie(config) {
    var pie = document.createElement('div');
    pie.className = 'pie';
    pie.setAttribute('role', 'img');
    pie.setAttribute(
      'aria-label',
      config.title + '。' + config.slices
        .filter(function (s) { return s.value > 0; })
        .map(function (s) { return s.label + ' ' + formatPercent(s.value); })
        .join('，')
    );

    var stops = [];
    var cursor = 0;
    var description = [];

    config.slices.forEach(function (slice) {
      if (slice.value <= 0) return;
      var start = cursor;
      cursor += slice.value;
      stops.push(PALETTE[slice.color] + ' ' + start + '% ' + cursor + '%');

      var middle = (start + cursor) / 2;
      var radians = (PIE_START_ANGLE + middle * 3.6) * Math.PI / 180;
      description.push({
        x: 50 + LABEL_RADIUS * Math.sin(radians),
        y: 50 - LABEL_RADIUS * Math.cos(radians),
        text: formatPercent(slice.value),
        visible: slice.value >= 7
      });
    });

    pie.style.background = 'conic-gradient(from ' + PIE_START_ANGLE + 'deg, ' + stops.join(', ') + ')';

    description.forEach(function (item) {
      if (!item.visible) return;
      var label = document.createElement('span');
      label.className = 'slice-label';
      label.textContent = item.text;
      label.style.left = item.x + '%';
      label.style.top = item.y + '%';
      pie.appendChild(label);
    });

    return pie;
  }

  function buildLegend(config) {
    var legend = document.createElement('div');
    legend.className = 'legend';
    config.slices.forEach(function (slice) {
      var item = document.createElement('div');
      item.className = 'legend-item';
      var dot = document.createElement('span');
      dot.className = 'legend-dot';
      dot.style.background = PALETTE[slice.color];
      var text = document.createElement('span');
      text.textContent = slice.label;
      item.appendChild(dot);
      item.appendChild(text);
      legend.appendChild(item);
    });
    return legend;
  }

  function renderChart(host) {
    var key = host.getAttribute('data-chart');
    var config = CHARTS[key];
    if (!config) return;

    var card = document.createElement('article');
    card.className = 'chart-card reveal';

    var title = document.createElement('h3');
    title.className = 'chart-title';
    title.textContent = config.title;

    var note = document.createElement('p');
    note.className = 'chart-note';
    note.textContent = config.note;

    var body = document.createElement('div');
    body.className = 'chart-body';
    body.appendChild(buildPie(config));
    body.appendChild(buildLegend(config));

    var caption = document.createElement('p');
    caption.className = 'chart-caption';
    var num = document.createElement('b');
    num.textContent = config.num;
    caption.appendChild(num);
    caption.appendChild(document.createTextNode(config.caption));

    card.appendChild(title);
    card.appendChild(note);
    card.appendChild(body);
    card.appendChild(caption);
    host.parentNode.replaceChild(card, host);
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-chart]'), renderChart);

  /* ---------- 进入视口时的显现动效 ---------- */
  var revealTargets = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    Array.prototype.forEach.call(revealTargets, function (el) { revealObserver.observe(el); });
  } else {
    Array.prototype.forEach.call(revealTargets, function (el) { el.classList.add('in-view'); });
  }

  /* ---------- 导航高亮 + 回到顶部 ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);
  var backToTop = document.getElementById('back-to-top');
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var offset = window.pageYOffset || document.documentElement.scrollTop;
      var current = null;
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= 140) current = section.id;
      });
      navLinks.forEach(function (link) {
        link.classList.toggle('is-active', current !== null && link.getAttribute('href') === '#' + current);
      });
      backToTop.classList.toggle('is-visible', offset > 600);
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 移动端导航 ---------- */
  var navToggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('primary-nav');

  function setNavOpen(open) {
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
  }

  navToggle.addEventListener('click', function () {
    setNavOpen(navToggle.getAttribute('aria-expanded') !== 'true');
  });

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () { setNavOpen(false); });
  });

  document.addEventListener('click', function (event) {
    if (!nav.contains(event.target) && !navToggle.contains(event.target)) setNavOpen(false);
  });

  /* ---------- 图片预览灯箱 ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImage = document.getElementById('lightbox-image');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxOpen = document.getElementById('lightbox-open');
  var lightboxClose = document.getElementById('lightbox-close');
  var lastTrigger = null;

  function openLightbox(trigger) {
    var src = trigger.getAttribute('data-lightbox');
    if (!src) return;
    lastTrigger = trigger;
    lightboxImage.src = src;
    lightboxImage.alt = trigger.getAttribute('data-caption') || '研究资料图片';
    lightboxCaption.textContent = trigger.getAttribute('data-caption') || '';
    lightboxOpen.href = src;
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open-scroll');
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImage.src = '';
    document.body.classList.remove('lightbox-open-scroll');
    if (lastTrigger) lastTrigger.focus();
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-lightbox]'), function (trigger) {
    trigger.addEventListener('click', function () { openLightbox(trigger); });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (event) {
    if (event.target === lightbox || event.target === lightboxImage.parentNode) closeLightbox();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeLightbox();
      setNavOpen(false);
    }
  });
})();

/* ============================================================
   ARTLAB 研究所 · 研究笔记 05 — 交互脚本
   1. 饼图动画（conic-gradient，滚动进入视口时绘制）
   2. 数字滚动（Hero 统计卡）
   3. 条形图展开动画（Ownership）
   4. 滚动浮现 + 导航高亮 + 移动端菜单
   ============================================================ */

(function () {
  'use strict';

  /* ---------- 工具 ---------- */
  function buildConic(slices, colors, progress) {
    var total = slices.reduce(function (a, b) { return a + b; }, 0);
    var acc = 0;
    var stops = [];
    for (var i = 0; i < slices.length; i++) {
      var start = acc / total * 360 * progress;
      acc += slices[i];
      var end = acc / total * 360 * progress;
      var color = colors[i % colors.length];
      if (i === slices.length - 1) end = 360 * progress;
      if (end > start) stops.push(color + ' ' + start.toFixed(2) + 'deg ' + end.toFixed(2) + 'deg');
    }
    if (!stops.length) return 'conic-gradient(#ccc 0deg 360deg)';
    return 'conic-gradient(' + stops.join(', ') + ')';
  }

  function animatePie(el) {
    var slices = el.dataset.slices.split(',').map(parseFloat);
    var colors = (el.dataset.colors || '#2563eb,#e23d28').split(',');
    var duration = 1100;
    var start = null;

    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.style.background = buildConic(slices, colors, eased);
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        el.style.background = buildConic(slices, colors, 1);
        el.classList.add('drawn');
      }
    }
    requestAnimationFrame(frame);
  }

  function countUp(el) {
    var target = parseFloat(el.dataset.count);
    var suffix = el.dataset.suffix || '';
    var duration = 1400;
    var start = null;
    var decimals = (el.dataset.count.split('.')[1] || '').length;

    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 观察器：浮现 + 触发动画 ---------- */
  var hasIO = 'IntersectionObserver' in window;

  if (!hasIO) {
    // 旧浏览器降级：不做滚动触发，直接呈现最终状态
    document.querySelectorAll('.pie').forEach(animatePie);
    document.querySelectorAll('[data-count]').forEach(countUp);
    document.querySelectorAll('.bar-fill').forEach(function (bar) {
      bar.style.width = bar.dataset.width || '0%';
    });
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('visible'); });
    return;
  }

  var pieObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animatePie(entry.target);
        pieObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.35 });

  var countObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  var barObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.bar-fill').forEach(function (bar) {
          var target = bar.dataset.width || '0%';
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              bar.style.width = target; // 先渲染 width:0，再赋目标值触发 CSS transition
            });
          });
        });
        barObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.pie').forEach(function (el) { pieObserver.observe(el); });
  document.querySelectorAll('[data-count]').forEach(function (el) { countObserver.observe(el); });
  document.querySelectorAll('.ownership-card').forEach(function (el) { barObserver.observe(el); });
  document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });

  /* ---------- 导航高亮 ---------- */
  var navLinks = document.querySelectorAll('.site-nav a');
  var sections = [];
  navLinks.forEach(function (link) {
    var hash = link.getAttribute('href');
    var section = document.querySelector(hash);
    if (section) sections.push({ link: link, section: section });
  });

  var sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function (l) { l.classList.remove('active'); });
        var match = sections.find(function (s) { return s.section === entry.target; });
        if (match) match.link.classList.add('active');
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  sections.forEach(function (s) { sectionObserver.observe(s.section); });

  /* ---------- 移动端菜单 ---------- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('siteNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') nav.classList.remove('open');
    });
  }
})();

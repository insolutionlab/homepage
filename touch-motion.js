/* 폰·태블릿 터치 화면 움직임 · 2026-12-06 소민님 「pc버전에서는 구동이 확인 되는 애니메이션이 모바일에서는 안 되는 것으로 보인다. 모바일 버전도 검수해서 수정 반영해」
   까닭 · 카드 · 타일 · 표지 움직임이 마우스를 올릴 때(:hover)나 마우스 있는 화면((hover:hover))에서만 켜지게 짜여 있어, 마우스가 없는 폰에서는 한 번도 돌지 않았습니다.
   하는 일 · 터치 화면에서 그 규칙을 「화면 가운데 띠에 들어온 카드」(.is-hov) 규칙으로 옮겨 적고, 스크롤로 카드가 가운데에 오면 PC 의 마우스 올림과 같은 움직임이 켜집니다.
   빼는 것 · 단추 · 메뉴 · 흐르는 띠(올리면 멈춤) · 체크 칸 · 메일 고리는 저절로 켜지면 안 되므로 옮기지 않습니다.
   2026-12-07 18:4x 소민님 「모바일 강에서 발견되는 오류 수정하라니까 하나도 안했네」 · 칼럼 카드 「그림 빠지고 뒤판 들어오기」(acc-) 는 마우스 전용으로 두고 옮기지 않음 · 폰에서 가운데 카드마다 그림이 카드 폭만큼 밀려 띠만 남고 설명 줄이 사라졌음
   「애니메이션 제거」(prefers-reduced-motion) 를 켠 기기에서는 사이트의 기존 원칙대로 움직이지 않습니다. */
(function () {
  if (!window.matchMedia || !matchMedia('(hover: none)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var HOSTS = ['tile', 'case', 'ctile', 'cover', 'biz__card', 'way', 'area', 'citem', 'fcard', 'card', 'bk', 'band', 'photo'];
  var SKIP = /(^|[^\w-])(btn|marquee|chk|menu|nav|gnb|direct__mail|way__link|acc-[\w-]+)([^\w-]|$)/;
  function hostOk(host) {
    if (SKIP.test(host)) return false;
    var last = host.split(/[\s>+~]+/).pop() || '';
    var cls = (last.match(/\.[\w-]+/g) || []).map(function (c) { return c.slice(1); });
    return cls.some(function (c) { return HOSTS.indexOf(c) >= 0; });
  }
  function convSel(sel) {
    var res = [];
    sel.split(',').forEach(function (s) {
      s = s.trim();
      if (s.indexOf(':hover') < 0) return;
      if (!hostOk(s.split(':hover')[0].trim())) return;
      res.push(s.split(':hover').join('.is-hov'));
    });
    return res.join(',');
  }
  var css = [];
  function walk(rules, inHoverBlock) {
    var out = [];
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.type === 1) {
        if (r.selectorText.indexOf(':hover') >= 0) {
          var s = convSel(r.selectorText);
          if (s) out.push(s + '{' + r.style.cssText + '}');
        } else if (inHoverBlock && !SKIP.test(' ' + r.selectorText + ' ')) {
          out.push(r.cssText);
        }
      } else if (r.type === 4) {
        var mt = r.media.mediaText;
        if (/hover\s*:\s*none/.test(mt)) continue;
        var hv = /hover\s*:\s*hover/.test(mt);
        var inner = walk(r.cssRules, inHoverBlock || hv);
        if (!inner.length) continue;
        var nm = hv ? mt.replace(/hover\s*:\s*hover/g, 'hover: none') : mt;
        out.push('@media ' + nm + '{' + inner.join('') + '}');
      }
    }
    return out;
  }
  for (var k = 0; k < document.styleSheets.length; k++) {
    try { css = css.concat(walk(document.styleSheets[k].cssRules, false)); } catch (e) {}
  }
  if (!css.length) return;
  var st = document.createElement('style');
  st.setAttribute('data-touch-motion', '');
  st.textContent = css.join('\n');
  document.head.appendChild(st);
  var sel = HOSTS.map(function (h) { return '.' + h; }).join(',');
  var els = [].slice.call(document.querySelectorAll(sel)).filter(function (el) {
    return !el.closest('header,nav,footer,.menu,.gnb') && !SKIP.test(' ' + el.className + ' ');
  });
  if (!els.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (ents) {
    ents.forEach(function (e) { e.target.classList.toggle('is-hov', e.isIntersecting); });
  }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
  els.forEach(function (el) { io.observe(el); });
})();

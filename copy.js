/* 히즈팜 블로그 — 네이버 블로그 붙여넣기용 복사 도구 */
(function () {
  'use strict';

  var titleEl = document.getElementById('copy-title');
  var bodyEl = document.getElementById('copy-body');
  var tagsEl = document.getElementById('copy-tags');
  if (!bodyEl) return;

  function val(el) {
    return el && typeof el.value === 'string' ? el.value.replace(/^\s+|\s+$/g, '') : '';
  }

  function getText(kind) {
    var title = val(titleEl);
    var body = val(bodyEl);
    var tags = val(tagsEl);
    if (kind === 'title') return title;
    if (kind === 'body') return body;
    if (kind === 'tags') return tags;
    var all = title;
    if (body) all += (all ? '\n\n' : '') + body;
    if (tags) all += (all ? '\n\n' : '') + tags;
    return all;
  }

  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-show');
    }, 2800);
  }

  var MESSAGES = {
    title: '제목이 복사됐어요! 네이버 블로그 제목 칸에 붙여넣기 하세요',
    body: '본문이 복사됐어요! 네이버 블로그에 붙여넣기 하세요',
    tags: '해시태그가 복사됐어요! 네이버 블로그 태그 칸에 붙여넣기 하세요',
    all: '제목·본문·해시태그가 복사됐어요! 네이버 블로그에 붙여넣기 하세요'
  };

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.left = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, onDone, onFail) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onDone, function () {
        if (legacyCopy(text)) onDone();
        else onFail();
      });
    } else if (legacyCopy(text)) {
      onDone();
    } else {
      onFail();
    }
  }

  var sheet = document.getElementById('copy-sheet');
  var sheetText = document.getElementById('copy-sheet-text');
  var sheetTitle = document.getElementById('copy-sheet-title');

  function openSheet(text, label) {
    if (!sheet || !sheetText) return;
    sheetText.value = text;
    if (sheetTitle) sheetTitle.textContent = label || '직접 복사용 칸';
    sheet.hidden = false;
    try {
      sheetText.focus();
      sheetText.select();
      sheetText.setSelectionRange(0, text.length);
    } catch (e) { /* noop */ }
  }

  var buttons = document.querySelectorAll('[data-copy]');
  for (var i = 0; i < buttons.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-copy');
        var text = getText(kind);
        if (!text) {
          showToast('복사할 내용이 없어요');
          return;
        }
        copyText(text, function () {
          showToast(MESSAGES[kind] || '복사됐어요! 네이버 블로그에 붙여넣기 하세요');
        }, function () {
          showToast('자동 복사가 안 돼요. 열린 칸을 길게 눌러 직접 복사해 주세요');
          openSheet(text, btn.getAttribute('data-sheet-label') || '직접 복사용 칸');
        });
      });
    })(buttons[i]);
  }

  var manualButtons = document.querySelectorAll('[data-open-sheet]');
  for (var j = 0; j < manualButtons.length; j++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-open-sheet');
        openSheet(getText(kind), btn.getAttribute('data-sheet-label') || '직접 복사용 칸');
        if (sheet) sheet.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    })(manualButtons[j]);
  }

  var closeBtn = document.getElementById('copy-sheet-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      if (sheet) sheet.hidden = true;
    });
  }
})();

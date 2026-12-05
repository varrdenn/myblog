// ========== 阅读进度条 ==========
document.addEventListener('DOMContentLoaded', function () {
    var bar = document.createElement('div');
    bar.id = 'reading-progress';
    document.body.appendChild(bar);

    var winHeight, docHeight, maxScroll;

    function recalc() {
        winHeight = window.innerHeight;
        docHeight = document.documentElement.scrollHeight;
        maxScroll = docHeight - winHeight;
    }

    function updateProgress() {
        if (maxScroll <= 0) recalc();
        var scrolled = window.scrollY || document.documentElement.scrollTop;
        var pct = maxScroll > 0 ? Math.min((scrolled / maxScroll) * 100, 100) : 0;
        bar.style.width = pct + '%';
    }

    recalc();
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', function () { recalc(); updateProgress(); });
});

// ========== 标签页切换标题 ==========
document.addEventListener('DOMContentLoaded', function () {
    var originTitle = document.title || document.querySelector('title')?.textContent || '';
    var restoreTimer;

    document.addEventListener('visibilitychange', function () {
        clearTimeout(restoreTimer);
        if (document.hidden) {
            document.title = '\u667a\u6167\u6811\u4e0a\u667a\u6167\u679c \uD83C\uDF33';
        } else {
            document.title = '\u667a\u6167\u6811\u4e0b\u4f60\u548c\u6211 \uD83C\uDF1F';
            restoreTimer = setTimeout(function () {
                document.title = originTitle;
            }, 2000);
        }
    });
});

// ========== Candy 点击特效 ==========
;(function () {
    var colors = ['#2d96bd', '#55bde2', '#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff'];
    var emojis = ['\uD83C\uDF6C', '\uD83C\uDF6D', '\u2728', '\uD83D\uDCAB', '\u2B50', '\uD83C\uDF1F'];
    var MAX = 20;

    // 注入 keyframes 一次
    var style = document.createElement('style');
    style.textContent = '@keyframes candyFall{0%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,80px) scale(0.3)}}';
    document.head.appendChild(style);

    document.addEventListener('click', function (e) {
        var candies = document.getElementsByClassName('candy-click');
        while (candies.length >= MAX) { candies[0].remove(); }

        var span = document.createElement('span');
        span.className = 'candy-click';
        span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        span.style.cssText = [
            'position:fixed;z-index:9999;pointer-events:none',
            'left:' + e.clientX + 'px',
            'top:' + e.clientY + 'px',
            'font-size:' + (14 + Math.random() * 16) + 'px',
            'color:' + colors[Math.floor(Math.random() * colors.length)],
            'transform:translate(-50%,-50%)',
            'animation:candyFall 1s ease-out forwards'
        ].join(';');
        document.body.appendChild(span);

        setTimeout(function () { span.remove(); }, 1000);
    });
})();
// ========== 站点运行时间 ==========
document.addEventListener('DOMContentLoaded', function () {
    var el = document.getElementById('run-time');
    if (!el) return;

    var startTime = new Date('01/01/2025 19:37:10');

    function pad(n) { return n < 10 ? '0' + n : n; }

    function runtime() {
        var now = new Date();
        var diff = now - startTime;
        var days = Math.floor(diff / (24 * 3600 * 1000));
        var hours = Math.floor((diff % (24 * 3600 * 1000)) / (3600 * 1000));
        var minutes = Math.floor((diff % (3600 * 1000)) / (60 * 1000));
        var seconds = Math.floor((diff % (60 * 1000)) / 1000);
        el.innerHTML = '\u672c\u7ad9\u5df2\u8fd0\u884c <i class="far fa-clock fa-fw"></i> '
            + pad(days) + ' \u5929 '
            + pad(hours) + ' \u65f6 '
            + pad(minutes) + ' \u5206 '
            + pad(seconds) + ' \u79d2';
    }

    runtime();
    setInterval(runtime, 1000);
});

// ========== 文章目录：稳定追踪当前章节并保持在可视区域 ==========
document.addEventListener('DOMContentLoaded', function () {
    var tocContent = document.getElementById('toc-content-auto');
    if (!tocContent) return;

    var updateTimer = 0;

    function updateTocNavigation() {
        // LoveIt moves the generated TOC into this container after page init.
        var tocLinks = tocContent.querySelectorAll('a[href^="#"]');
        var firstLink = tocLinks[0];
        var headings = document.querySelectorAll('.single .content > h2, .single .content > h3, .single .content > h4, .single .content > h5, .single .content > h6');
        if (!headings.length || !tocLinks.length) return;

        var headerHeight = document.getElementById('header-desktop')?.offsetHeight || 0;
        var activationLine = headerHeight + 34;
        var activeIndex = 0;

        Array.prototype.some.call(headings, function (heading, index) {
            if (heading.getBoundingClientRect().top <= activationLine) {
                activeIndex = index;
                return false;
            }
            return true;
        });

        // Hugo outputs headings and TOC links in the same document order.
        var activeLink = tocLinks[activeIndex] || firstLink;
        if (!activeLink) return;

        Array.prototype.forEach.call(tocContent.querySelectorAll('a.active'), function (link) {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
        });
        Array.prototype.forEach.call(tocContent.querySelectorAll('.has-active'), function (item) {
            item.classList.remove('has-active');
        });

        activeLink.classList.add('active');
        activeLink.setAttribute('aria-current', 'location');

        var parent = activeLink.parentElement;
        while (parent && parent !== tocContent) {
            parent.classList.add('has-active');
            parent = parent.parentElement?.parentElement;
        }

        var activeRect = activeLink.getBoundingClientRect();
        var contentRect = tocContent.getBoundingClientRect();
        var edgePadding = 18;

        if (activeRect.top < contentRect.top + edgePadding) {
            tocContent.scrollTop += activeRect.top - contentRect.top - edgePadding;
        } else if (activeRect.bottom > contentRect.bottom - edgePadding) {
            tocContent.scrollTop += activeRect.bottom - contentRect.bottom + edgePadding;
        }
    }

    function scheduleTocUpdate() {
        clearTimeout(updateTimer);
        // Run after LoveIt's own scroll handler so its cleanup cannot win the frame.
        updateTimer = setTimeout(updateTocNavigation, 90);
    }

    window.addEventListener('scroll', scheduleTocUpdate, { passive: true });
    window.addEventListener('resize', scheduleTocUpdate);
    setTimeout(updateTocNavigation, 180);
});

// ========== 隐藏与页头标题重复的正文一级标题 ==========
document.addEventListener('DOMContentLoaded', function () {
    var pageTitle = document.querySelector('.single > .single-title');
    var contentTitle = document.querySelector('.single .content > h1');
    if (!pageTitle || !contentTitle) return;

    var normalize = function (text) {
        return (text || '').replace(/\s+/g, ' ').trim();
    };

    if (normalize(pageTitle.textContent) === normalize(contentTitle.textContent)) {
        contentTitle.classList.add('content-title-duplicate');
    }
});

// ========== 右侧目录避开固定音乐播放器 ==========
document.addEventListener('DOMContentLoaded', function () {
    var toc = document.getElementById('toc-auto');
    if (!toc) return;

    var player = document.querySelector('.aplayer.aplayer-fixed');
    if (!player) return;

    var updateTimer = 0;

    function updateTocPlayerClearance() {
        if (window.matchMedia('(max-width: 1080px)').matches) {
            toc.style.removeProperty('max-height');
            return;
        }

        var playerBody = player.querySelector('.aplayer-body');
        var playerList = player.querySelector('.aplayer-list');
        if (!playerBody) return;

        var bodyRect = playerBody.getBoundingClientRect();
        var listRect = playerList ? playerList.getBoundingClientRect() : null;
        var playerTop = bodyRect.top;

        if (listRect && listRect.width > 0 && listRect.height > 0) {
            playerTop = Math.min(playerTop, listRect.top);
        }

        var headerHeight = document.getElementById('header-desktop')?.offsetHeight || 56;
        var tocTop = headerHeight + 20;
        var musicClearance = window.innerHeight - playerTop + 20;
        var availableHeight = Math.floor(window.innerHeight - tocTop - musicClearance);

        toc.style.maxHeight = Math.max(120, availableHeight) + 'px';
    }

    function scheduleTocPlayerUpdate() {
        clearTimeout(updateTimer);
        updateTimer = setTimeout(updateTocPlayerClearance, 40);
    }

    new MutationObserver(scheduleTocPlayerUpdate).observe(player, {
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style']
    });

    window.addEventListener('resize', scheduleTocPlayerUpdate);
    setTimeout(updateTocPlayerClearance, 180);
});

/* preview-renderer.js — Renders the JWM desktop simulation */

'use strict';

var JwmPreviewRenderer = {

  _mode: 'normal',
  _clockTimer: null,

  init: function () {
    JwmEvents.on('preview:refresh', function (state) {
      JwmPreviewRenderer.render(state);
    });
  },

  /* Full render — called on theme changes. Preserves window positions. */
  render: function (state) {
    var $canvas = $('#jwm-preview');
    if (!$canvas.length) return;

    this._applyThemeVars($canvas, state);
    this._applyDecorationsClass($canvas, state);
    this._renderDesktop($canvas, state);
    this._renderTray($canvas, state);
    this._renderWindows($canvas, state);
    this._renderBehaviorPanel($canvas, state);

    // Re-apply current mode overlays without touching windows
    $canvas.find('.jwm-menu, .jwm-popup, .focus-ring').remove();
    if (this._mode === 'menus')  this._showMenus($canvas, state);
    if (this._mode === 'popups') this._showPopup($canvas);
    if (this._mode === 'states') this._showAllStates($canvas);

    this._startClock(state);
  },

  /* Switch overlay mode without touching windows at all */
  setMode: function (mode) {
    this._mode = mode;
    var $canvas = $('#jwm-preview');
    var state   = JwmState.get();

    $canvas.find('.jwm-menu, .jwm-popup, .focus-ring').remove();

    // Only re-apply CSS vars + overlays — windows are NOT touched
    this._applyThemeVars($canvas, state);
    this._applyDecorationsClass($canvas, state);
    this._renderBehaviorPanel($canvas, state);

    if (mode === 'menus')  this._showMenus($canvas, state);
    if (mode === 'popups') this._showPopup($canvas);
    if (mode === 'states') this._showAllStates($canvas);
  },

  /* ── Internal renderers ── */

  _applyThemeVars: function ($canvas, state) {
    var ws   = state.windowStyle      || {};
    var ts   = state.trayStyle        || {};
    var tbs  = state.trayButtonStyle  || {};
    var tls  = state.taskListStyle    || {};
    var ps   = state.pagerStyle       || {};
    var ms   = state.menuStyle        || {};
    var cs   = state.clockStyle       || {};
    var pops = state.popupStyle       || {};
    var ds   = state.desktops         || {};
    var wa   = ws.active              || {};
    var tlsa = tls.active             || {};
    var tlsm = tls.minimized          || {};
    var tbsa = tbs.active             || {};
    var psa  = ps.active              || {};
    var msa  = ms.active              || {};

    $canvas[0].style.cssText = [
      '--win-active-bg:'          + (wa.background   || '#0077CC'),
      '--win-active-fg:'          + (wa.foreground    || '#FFFFFF'),
      '--win-inactive-bg:'        + (ws.background    || '#555555'),
      '--win-inactive-fg:'        + (ws.foreground    || '#CCCCCC'),
      '--win-border-w:'           + (ws.width         || '2') + 'px',
      '--win-border-color:'       + (ws.outline       || '#000'),
      '--win-corner:'             + (ws.corner        || '0') + 'px',
      '--win-title-h:'            + (ws.height        || '22') + 'px',
      '--win-opacity:'            + (ws.opacity       || '1'),
      '--tray-bg:'                + (ts.background    || '#333'),
      '--tray-outline:'           + (ts.outline       || '#111'),
      '--tray-h:28px',
      '--traybtn-bg:'             + (tbs.background   || '#3a3a3a'),
      '--traybtn-fg:'             + (tbs.foreground   || '#fff'),
      '--traybtn-outline:'        + (tbs.outline      || '#222'),
      '--traybtn-active-bg:'      + (tbsa.background  || '#0077cc'),
      '--traybtn-active-fg:'      + (tbsa.foreground  || '#fff'),
      '--tasklist-bg:'            + (tls.background   || '#3a3a3a'),
      '--tasklist-fg:'            + (tls.foreground   || '#fff'),
      '--tasklist-outline:'       + (tls.outline      || '#222'),
      '--tasklist-active-bg:'     + (tlsa.background  || '#555'),
      '--tasklist-active-fg:'     + (tlsa.foreground  || '#fff'),
      '--tasklist-active-outline:'+ (tlsa.outline     || '#0077cc'),
      '--tasklist-min-bg:'        + (tlsm.background  || '#222'),
      '--tasklist-min-fg:'        + (tlsm.foreground  || '#888'),
      '--pager-bg:'               + (ps.background    || '#2a2a2a'),
      '--pager-fg:'               + (ps.foreground    || '#aaa'),
      '--pager-outline:'          + (ps.outline       || '#111'),
      '--pager-active-bg:'        + (psa.background   || '#004488'),
      '--pager-active-fg:'        + (psa.foreground   || '#fff'),
      '--menu-bg:'                + (ms.background    || '#2e2e2e'),
      '--menu-fg:'                + (ms.foreground    || '#ddd'),
      '--menu-outline:'           + (ms.outline       || '#111'),
      '--menu-active-bg:'         + (msa.background   || '#0077cc'),
      '--menu-active-fg:'         + (msa.foreground   || '#fff'),
      '--clock-bg:'               + (cs.background    || ts.background || '#2a2a2a'),
      '--clock-fg:'               + (cs.foreground    || ts.foreground || '#fff'),
      '--clock-outline:'          + (ts.outline       || '#111'),
      '--popup-bg:'               + (pops.background  || '#ffffcc'),
      '--popup-fg:'               + (pops.foreground  || '#111'),
      '--popup-outline:'          + (pops.outline     || '#999')
    ].join(';') + ';';
  },

  _applyDecorationsClass: function ($canvas, state) {
    var ws = state.windowStyle || {};
    $canvas.removeClass('preview-motif preview-flat preview-border preview-title preview-lined preview-plain');
    $canvas.addClass('preview-' + (ws.decorations || 'motif'));
  },

  _renderDesktop: function ($canvas, state) {
    var $desk = $canvas.find('#jwm-desktop');
    if (!$desk.length) {
      $desk = $('<div id="jwm-desktop"></div>').prependTo($canvas);
    }
    var ds = state.desktops || {};
    var bg = ds.background;
    var bgCss;
    if (bg && bg.type === 'gradient' && bg.value && bg.value.indexOf(':') !== -1) {
      bgCss = 'linear-gradient(135deg,' + bg.value.replace(':', ',') + ')';
    } else if (bg && bg.value) {
      bgCss = bg.value;
    } else {
      bgCss = '#111';
    }
    $desk.css('background', bgCss);
  },

  _renderTray: function ($canvas, state) {
    $canvas.find('.jwm-tray').remove();
    var trays = state.trays || [];
    if (!trays.length) trays = [{ items: [], y: '-1', layout: 'horizontal' }];

    trays.forEach(function (tray) {
      var isBottom = !tray.y || parseInt(tray.y) < 0 || tray.y === '-1';
      var $tray = $('<div class="jwm-tray ' + (isBottom ? 'tray-bottom' : 'tray-top') + '"></div>');
      (tray.items || []).forEach(function (item) {
        $tray.append(JwmPreviewRenderer._buildTrayItemEl(item, state));
      });
      $canvas.append($tray);
    });
  },

  _buildTrayItemEl: function (item, state) {
    var t = item.type;
    if (t === 'traybutton') {
      return $('<div class="tray-btn jwm-clickable" data-tray-action="' + JwmUtils.escapeHtml(item.action || '') + '">' +
        JwmUtils.escapeHtml(item.label || '?') + '</div>');
    }
    if (t === 'spacer') {
      return $('<div class="tray-spacer" style="width:' + (parseInt(item.width) || 4) + 'px"></div>');
    }
    if (t === 'tasklist') {
      var $tl = $('<div class="tray-tasklist"></div>');
      JwmSampleDesktop.taskListItems.forEach(function (task) {
        $tl.append($('<div class="task-item task-' + task.state + '" data-win-id="' + task.id + '">' +
          JwmUtils.escapeHtml(task.title) + '</div>'));
      });
      return $tl;
    }
    if (t === 'pager') {
      var $pg = $('<div class="tray-pager"></div>');
      var names = (state.desktops && state.desktops.desktops) ?
        state.desktops.desktops :
        JwmSampleDesktop.desktopNames.map(function (n, i) { return { name: n, id: i }; });
      var labeled = item.labeled === 'true';
      names.forEach(function (d, idx) {
        var $pd = $('<div class="pager-desktop' + (idx === JwmSampleDesktop.activeDesktop ? ' pager-active' : '') +
          '" data-desk="' + idx + '">' + (labeled ? JwmUtils.escapeHtml(d.name || String(idx + 1)) : '') + '</div>');
        if (idx === JwmSampleDesktop.activeDesktop) {
          $pd.append('<div class="pager-mini-win" style="left:20%;top:20%;width:40%;height:40%"></div>');
          $pd.append('<div class="pager-mini-win" style="left:50%;top:40%;width:35%;height:35%"></div>');
        }
        $pg.append($pd);
      });
      return $pg;
    }
    if (t === 'dock') {
      var $dock = $('<div class="tray-dock"></div>');
      JwmSampleDesktop.dockIcons.forEach(function (ic) {
        $dock.append('<div class="dock-icon" style="background:' + JwmUtils.escapeHtml(ic.color) + '" title="' + JwmUtils.escapeHtml(ic.label) + '"></div>');
      });
      return $dock;
    }
    if (t === 'clock') {
      var fmt = item.format || '%H:%M';
      return $('<div class="tray-clock" id="preview-clock">' + JwmUtils.escapeHtml(JwmUtils.formatTime(fmt)) + '</div>');
    }
    if (t === 'swallow') {
      return $('<div class="tray-swallow" title="' + JwmUtils.escapeHtml(item.name || 'swallow') + '">SW</div>');
    }
    return $('<span></span>');
  },

  /* Smart window render: update existing windows in-place, only create/remove as needed */
  _renderWindows: function ($canvas, state) {
    var ws     = state.windowStyle || {};
    var corner = (ws.corner || '0') + 'px';

    // Hide windows that became minimized; show/update others
    JwmSampleDesktop.windows.forEach(function (win) {
      var $existing = $canvas.find('#' + win.id);

      if (win.state === 'minimized') {
        $existing.hide();
        return;
      }

      if ($existing.length) {
        // Window already in DOM — only update visual properties, preserve position/size
        $existing
          .removeClass('win-active win-inactive win-shaded win-normal')
          .addClass('win-' + win.state)
          .css('border-radius', corner);

        var $body = $existing.find('.win-body');
        if (win.state === 'shaded') {
          $body.hide();
        } else {
          $body.show();
        }
        return;
      }

      // Window not yet in DOM — create it at stored position
      JwmPreviewRenderer._createWindow(win, corner, $canvas);
    });

    // Remove DOM windows that no longer exist in sample data
    $canvas.find('.jwm-window').each(function () {
      var id = $(this).attr('id');
      var inData = JwmSampleDesktop.windows.some(function (w) { return w.id === id; });
      if (!inData) $(this).remove();
    });
  },

  /* Create a single window element and append it */
  _createWindow: function (win, corner, $canvas) {
    var isShaded = win.state === 'shaded';
    var $win = $(
      '<div class="jwm-window win-' + win.state + '" id="' + win.id + '">' +
        '<div class="win-titlebar">' +
          '<div class="win-menu-btn" title="Window menu">≡</div>' +
          '<div class="win-title">' + JwmUtils.escapeHtml(win.title) + '</div>' +
          '<div class="win-buttons">' +
            '<div class="win-btn win-btn-min" title="Minimize">_</div>' +
            '<div class="win-btn win-btn-max" title="Maximize">□</div>' +
            '<div class="win-btn win-btn-close" title="Close">×</div>' +
          '</div>' +
        '</div>' +
        '<div class="win-body" style="background:' + JwmUtils.escapeHtml(win.bodyBg || '#eee') + '">' +
          '<div class="win-body-content">' + (win.bodyContent || '') + '</div>' +
        '</div>' +
      '</div>'
    );
    $win.css({
      left:         win.x + 'px',
      top:          win.y + 'px',
      width:        win.w + 'px',
      height:       isShaded ? 'auto' : win.h + 'px',
      borderRadius: corner
    });
    if (isShaded) $win.find('.win-body').hide();
    $canvas.append($win);
  },

  _renderBehaviorPanel: function ($canvas, state) {
    $canvas.find('#preview-behavior-panel').remove();
    var other = state.other || {};
    var $bp = $(
      '<div id="preview-behavior-panel">' +
        '<h6>Comportamento</h6>' +
        '<div class="bprop"><span>Foco</span><span class="bval">'   + JwmUtils.escapeHtml(other.focusModel || '-') + '</span></div>' +
        '<div class="bprop"><span>Snap</span><span class="bval">'   + JwmUtils.escapeHtml((other.snapMode   && other.snapMode.value)   || '-') + '</span></div>' +
        '<div class="bprop"><span>Move</span><span class="bval">'   + JwmUtils.escapeHtml((other.moveMode   && other.moveMode.value)   || '-') + '</span></div>' +
        '<div class="bprop"><span>Resize</span><span class="bval">' + JwmUtils.escapeHtml((other.resizeMode && other.resizeMode.value) || '-') + '</span></div>' +
      '</div>'
    );
    $canvas.append($bp);
  },

  _showMenus: function ($canvas, state) {
    $canvas.find('.jwm-menu').remove();
    var $menu = $('<div class="jwm-menu" style="left:4px;bottom:32px;"></div>');
    var items = (state.rootMenus && state.rootMenus.length) ? state.rootMenus[0].items : [];
    items.forEach(function (item) {
      if (item.type === 'separator') {
        $menu.append('<div class="menu-separator"></div>');
      } else if (item.type === 'menu' || item.type === 'submenu') {
        var $mi = $('<div class="menu-item">' +
          '<div class="menu-icon"></div>' +
          '<span class="menu-label">' + JwmUtils.escapeHtml(item.label || '') + '</span>' +
          '<span class="menu-arrow">▶</span>' +
        '</div>');
        if (item.items && item.items.length) {
          var $sub = $('<div class="jwm-menu jwm-submenu"></div>');
          item.items.forEach(function (si) {
            $sub.append('<div class="menu-item"><div class="menu-icon"></div><span class="menu-label">' + JwmUtils.escapeHtml(si.label || '') + '</span></div>');
          });
          $sub.find('.menu-item').first().addClass('menu-item-active');
          $mi.append($sub);
        }
        $menu.append($mi);
      } else {
        $menu.append('<div class="menu-item"><div class="menu-icon"></div><span class="menu-label">' + JwmUtils.escapeHtml(item.label || item.type) + '</span></div>');
      }
    });
    $canvas.append($menu);
  },

  _showPopup: function ($canvas) {
    $canvas.find('.jwm-popup').remove();
    $canvas.append('<div class="jwm-popup" style="right:80px;bottom:34px;">' +
      JwmUtils.escapeHtml(JwmSampleDesktop.popupText) + '</div>');
  },

  _showAllStates: function ($canvas) {
    $canvas.find('.focus-ring').remove();
    var $activeWin = $canvas.find('.win-active').first();
    if ($activeWin.length) {
      var pos = $activeWin.position();
      $canvas.append('<div class="focus-ring" style="left:' + (pos.left - 2) + 'px;top:' + (pos.top - 2) + 'px;width:' + ($activeWin.outerWidth() + 4) + 'px;height:' + ($activeWin.outerHeight() + 4) + 'px;"></div>');
    }
  },

  _startClock: function (state) {
    clearInterval(this._clockTimer);
    var fmt = '%H:%M';
    (state.trays || []).forEach(function (tray) {
      (tray.items || []).forEach(function (item) {
        if (item.type === 'clock') fmt = item.format || '%H:%M';
      });
    });
    var f = fmt;
    this._clockTimer = setInterval(function () {
      $('#preview-clock').text(JwmUtils.formatTime(f));
    }, 10000);
  }
};

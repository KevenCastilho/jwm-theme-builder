/* preview-interactions.js — Handles user interactions within the preview */

'use strict';

var JwmPreviewInteractions = {

  _dragging:  null,   // jQuery window element being dragged
  _dragOffX:  0,      // mouse offset from window left edge (within preview)
  _dragOffY:  0,      // mouse offset from window top edge (within preview)
  _didMove:   false,  // distinguish click from drag

  init: function () {
    this._bindWindowInteractions();
    this._bindTrayInteractions();
    this._bindMenuInteractions();
    this._bindModeButtons();
  },

  /* ── Window interactions ── */

  _bindWindowInteractions: function () {
    var self    = this;
    var $canvas = $('#preview-canvas-wrap');

    /* Activate window on click (only if we didn't actually drag) */
    $canvas.on('mousedown', '.jwm-window', function (e) {
      if ($(e.target).closest('.win-btn, .win-menu-btn').length) return;
      var $win = $(this);
      var id   = $win.attr('id');

      // Bring to front and mark active immediately
      var maxZ = 20;
      $('#jwm-preview .jwm-window').each(function () {
        maxZ = Math.max(maxZ, parseInt($(this).css('z-index') || 0) || 0);
      });
      $win.css('z-index', maxZ + 1);

      // Update active/inactive classes
      $('#jwm-preview .jwm-window').each(function () {
        var wid     = $(this).attr('id');
        var matched = wid === id;
        $(this)
          .removeClass('win-active win-inactive')
          .addClass(matched ? 'win-active' : 'win-inactive');
        JwmSampleDesktop.windows.forEach(function (w) {
          if (w.id === wid) {
            w.state = matched ? 'active' : (w.state === 'shaded' ? 'shaded' : 'inactive');
          }
        });
      });

      // Update tasklist highlight
      $('.task-item').removeClass('task-active').addClass('task-inactive');
      $('[data-win-id="task-' + id + '"]').removeClass('task-inactive').addClass('task-active');
    });

    /* Window buttons */
    $canvas.on('click', '.win-btn-min', function (e) {
      e.stopPropagation();
      var $win = $(this).closest('.jwm-window');
      var id   = $win.attr('id');
      $win.fadeOut(150);
      JwmSampleDesktop.windows.forEach(function (w) {
        if (w.id === id) w.state = 'minimized';
      });
      JwmSampleDesktop.taskListItems.forEach(function (t) {
        if (t.id === 'task-' + id) t.state = 'minimized';
      });
      // Update tasklist in-place
      $('[data-win-id="task-' + id + '"]')
        .removeClass('task-active task-inactive')
        .addClass('task-minimized');
      JwmNotifications.info('Janela minimizada (simulação).');
    });

    $canvas.on('click', '.win-btn-max', function (e) {
      e.stopPropagation();
      var $win     = $(this).closest('.jwm-window');
      var $preview = $('#jwm-preview');
      if ($win.data('maximized')) {
        $win.css({
          left:   $win.data('ox'),
          top:    $win.data('oy'),
          width:  $win.data('ow'),
          height: $win.data('oh')
        });
        $win.data('maximized', false);
      } else {
        $win.data('ox', $win.css('left'))
            .data('oy', $win.css('top'))
            .data('ow', $win.css('width'))
            .data('oh', $win.css('height'));
        $win.css({
          left:   0,
          top:    0,
          width:  $preview.width(),
          height: $preview.height() - 32
        });
        $win.data('maximized', true);
      }
    });

    $canvas.on('click', '.win-btn-close', function (e) {
      e.stopPropagation();
      var $win = $(this).closest('.jwm-window');
      var id   = $win.attr('id');
      $win.fadeOut(200, function () { $(this).remove(); });
      JwmSampleDesktop.windows = JwmSampleDesktop.windows.filter(function (w) { return w.id !== id; });
      JwmNotifications.info('Janela fechada (simulação).');
    });

    /* ── Drag — corrected formula ──
     *
     * dragOffX/Y = distance from the window's CSS top-left to where the mouse
     * clicked, measured within the #jwm-preview coordinate system.
     *
     * On each mousemove:
     *   newLeft = (mouseX relative to preview) - dragOffX
     *
     * This is mathematically correct and produces zero jump on the first move.
     */
    $canvas.on('mousedown', '.win-titlebar', function (e) {
      if ($(e.target).closest('.win-btn, .win-menu-btn').length) return;

      var $win     = $(this).closest('.jwm-window');
      var $preview = $('#jwm-preview');
      var pOff     = $preview.offset();

      // Mouse position relative to the preview container
      var mouseRelX = e.pageX - pOff.left;
      var mouseRelY = e.pageY - pOff.top;

      // Current CSS position of the window (already relative to #jwm-preview)
      var winLeft   = parseInt($win.css('left'))  || 0;
      var winTop    = parseInt($win.css('top'))   || 0;

      self._dragging = $win;
      self._dragOffX = mouseRelX - winLeft;
      self._dragOffY = mouseRelY - winTop;
      self._didMove  = false;

      $win.addClass('dragging').css('will-change', 'left, top');
      $preview.addClass('drag-active');
      e.preventDefault();
    });

    $(document).on('mousemove.preview', function (e) {
      if (!self._dragging) return;

      var $preview = $('#jwm-preview');
      var pOff     = $preview.offset();
      var pW       = $preview.width();
      var pH       = $preview.height();
      var winW     = self._dragging.outerWidth();
      var winH     = self._dragging.outerHeight();

      var newX = e.pageX - pOff.left - self._dragOffX;
      var newY = e.pageY - pOff.top  - self._dragOffY;

      // Clamp within preview bounds
      newX = Math.max(0, Math.min(newX, pW - winW));
      newY = Math.max(0, Math.min(newY, pH - winH - 2));

      self._dragging.css({ left: newX, top: newY });
      self._didMove = true;
    });

    $(document).on('mouseup.preview', function () {
      if (!self._dragging) return;

      // Persist final position back into sample data so re-renders keep it
      var id      = self._dragging.attr('id');
      var winData = JwmSampleDesktop.windows.find(function (w) { return w.id === id; });
      if (winData) {
        winData.x = parseInt(self._dragging.css('left')) || 0;
        winData.y = parseInt(self._dragging.css('top'))  || 0;
      }

      self._dragging.removeClass('dragging').css('will-change', '');
      $('#jwm-preview').removeClass('drag-active');
      self._dragging = null;
    });
  },

  /* ── Tray interactions ── */

  _bindTrayInteractions: function () {
    var $canvas = $('#preview-canvas-wrap');

    // Pager click — just update highlight, no re-render
    $canvas.on('click', '.pager-desktop', function () {
      var idx = parseInt($(this).data('desk')) || 0;
      JwmSampleDesktop.activeDesktop = idx;
      $('.pager-desktop').removeClass('pager-active');
      $(this).addClass('pager-active');
    });

    // Tasklist click
    $canvas.on('click', '.task-item', function () {
      var taskId  = $(this).data('win-id');
      // taskId is like "task-win-terminal", win.id is "win-terminal"
      var winId   = taskId.replace(/^task-/, '');
      var winData = JwmSampleDesktop.windows.find(function (w) { return w.id === winId; });
      if (!winData) return;

      if (winData.state === 'minimized') {
        winData.state = 'active';
        var $win = $('#' + winId);
        if ($win.length) {
          $win.fadeIn(150);
        } else {
          // Re-create window (it was removed from DOM)
          var state  = JwmState.get();
          var ws     = state.windowStyle || {};
          var corner = (ws.corner || '0') + 'px';
          JwmPreviewRenderer._createWindow(winData, corner, $('#jwm-preview'));
        }
        // Update tasklist item
        $(this).removeClass('task-minimized task-inactive').addClass('task-active');
        JwmSampleDesktop.taskListItems.forEach(function (t) {
          if (t.id === taskId) t.state = 'active';
        });
        JwmNotifications.info('Janela restaurada (simulação).');
      } else {
        // Bring to front
        var $win = $('#' + winId);
        if ($win.length) {
          var maxZ = 20;
          $('#jwm-preview .jwm-window').each(function () {
            maxZ = Math.max(maxZ, parseInt($(this).css('z-index') || 0) || 0);
          });
          $win.css('z-index', maxZ + 1);
          $('#jwm-preview .jwm-window').not($win)
            .removeClass('win-active').addClass('win-inactive');
          $win.removeClass('win-inactive').addClass('win-active');
          winData.state = 'active';
        }
        $('.task-item').removeClass('task-active').addClass('task-inactive');
        $(this).removeClass('task-inactive').addClass('task-active');
      }
    });

    // TrayButton click (JWM menu button, show-desktop, etc.)
    $canvas.on('click', '.tray-btn', function () {
      var action = $(this).data('tray-action') || '';
      if (action === 'showdesktop') {
        var anyVisible = $('#jwm-preview .jwm-window:visible').length > 0;
        if (anyVisible) {
          $('#jwm-preview .jwm-window').fadeOut(150);
          JwmNotifications.info('Mostrar área de trabalho (simulação).');
        } else {
          // Restore all non-minimized windows
          JwmSampleDesktop.windows.forEach(function (w) {
            if (w.state !== 'minimized') $('#' + w.id).fadeIn(150);
          });
        }
      } else if (action.startsWith('root:')) {
        // Toggle menu overlay without touching windows
        var $menu = $('#jwm-preview .jwm-menu');
        if ($menu.length) {
          $menu.fadeOut(120, function () { $(this).remove(); });
          $('.preview-mode-btn[data-mode="menus"]').removeClass('active');
          $('.preview-mode-btn[data-mode="normal"]').addClass('active');
          JwmPreviewRenderer._mode = 'normal';
        } else {
          JwmPreviewRenderer.setMode('menus');
          $('.preview-mode-btn').removeClass('active');
          $('.preview-mode-btn[data-mode="menus"]').addClass('active');
        }
      } else if (action.startsWith('exec:')) {
        JwmNotifications.info('exec: não executado no browser (simulação).');
      }
    });

    // Clock click
    $canvas.on('click', '.tray-clock', function () {
      JwmNotifications.info('Relógio clicado (simulação).');
    });

    // Tooltip on task items
    $canvas.on('mouseenter', '.task-item, .tray-btn', function () {
      var text = $(this).text() || $(this).attr('title') || '';
      if (!text) return;
      $('#jwm-preview .jwm-popup').remove();
      var $pop = $('<div class="jwm-popup">' + JwmUtils.escapeHtml(text.trim()) + '</div>');
      var pos  = $(this).position();
      $pop.css({ left: pos.left, bottom: 34 });
      $('#jwm-preview .jwm-tray').before($pop);
    });

    $canvas.on('mouseleave', '.task-item, .tray-btn', function () {
      $('#jwm-preview .jwm-popup').remove();
    });
  },

  /* ── Menu interactions ── */

  _bindMenuInteractions: function () {
    var $canvas = $('#preview-canvas-wrap');

    $canvas.on('click', '.menu-item', function (e) {
      e.stopPropagation();
      $('.menu-item').removeClass('menu-item-active');
      $(this).addClass('menu-item-active');
    });

    // Click on desktop background closes menu
    $canvas.on('click', '#jwm-desktop', function () {
      $('#jwm-preview .jwm-menu').fadeOut(100, function () { $(this).remove(); });
      if (JwmPreviewRenderer._mode === 'menus') {
        JwmPreviewRenderer._mode = 'normal';
        $('.preview-mode-btn').removeClass('active');
        $('.preview-mode-btn[data-mode="normal"]').addClass('active');
      }
    });
  },

  /* ── Preview mode toolbar ── */

  _bindModeButtons: function () {
    $(document).on('click', '.preview-mode-btn', function () {
      var mode = $(this).data('mode');
      $('.preview-mode-btn').removeClass('active');
      $(this).addClass('active');
      JwmPreviewRenderer.setMode(mode);
    });
  }
};

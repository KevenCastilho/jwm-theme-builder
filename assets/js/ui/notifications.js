/* notifications.js — Toast notification system */

'use strict';

var JwmNotifications = {

  _container: null,

  init: function () {
    this._container = $('#notifications-container');
    if (!this._container.length) {
      this._container = $('<div id="notifications-container"></div>').appendTo('body');
    }
  },

  show: function (message, type, duration) {
    type     = type     || 'info';
    duration = duration || JwmConstants.TOAST_DURATION_MS;

    var iconMap = {
      success: 'icon-check',
      error:   'icon-x',
      warn:    'icon-alert-triangle',
      info:    'icon-code'
    };

    var icon = iconMap[type] || 'icon-code';
    var toast = $(
      '<div class="jwm-toast toast-' + JwmUtils.escapeHtml(type) + '">' +
        '<i class="icon ' + icon + '" aria-hidden="true"></i>' +
        '<span>' + JwmUtils.escapeHtml(message) + '</span>' +
      '</div>'
    );

    this._container.append(toast);

    // Animate in
    requestAnimationFrame(function () {
      toast.addClass('show');
    });

    // Auto-remove
    var self = this;
    setTimeout(function () {
      self._hide(toast);
    }, duration);
  },

  success: function (msg) { this.show(msg, 'success'); },
  error:   function (msg) { this.show(msg, 'error', 4000); },
  warn:    function (msg) { this.show(msg, 'warn'); },
  info:    function (msg) { this.show(msg, 'info'); },

  _hide: function (toast) {
    toast.addClass('hiding');
    setTimeout(function () { toast.remove(); }, 220);
  }
};

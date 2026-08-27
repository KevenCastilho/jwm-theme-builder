/* tooltips.js — Bootstrap tooltip initialization and help icon management */

'use strict';

var JwmTooltips = {

  init: function () {
    this._initAll();
    // Re-initialize on DOM mutations (dynamic content)
    JwmEvents.on('form:refresh', function () {
      setTimeout(function () { JwmTooltips._initAll(); }, 100);
    });
    JwmEvents.on('accordion:rendered', function () {
      setTimeout(function () { JwmTooltips._initAll(); }, 100);
    });
  },

  _initAll: function () {
    // Dispose existing tooltips to avoid duplicates
    $('[data-bs-toggle="tooltip"]').each(function () {
      var existing = bootstrap.Tooltip.getInstance(this);
      if (existing) existing.dispose();
    });

    // Init Bootstrap tooltips
    $('[data-bs-toggle="tooltip"]').each(function () {
      new bootstrap.Tooltip(this, {
        placement:  $(this).data('bs-placement') || 'top',
        trigger:    'hover focus',
        html:       false,
        delay:      { show: 400, hide: 100 }
      });
    });
  },

  buildHelpIcon: function (helpText, placement) {
    if (!helpText) return '';
    placement = placement || 'top';
    var safe = JwmUtils.escapeHtml(helpText);
    return '<i class="icon icon-help-circle help-icon" tabindex="0" role="img" aria-label="Help" ' +
           'data-bs-toggle="tooltip" data-bs-placement="' + placement + '" title="' + safe + '"></i>';
  },

  destroyAll: function () {
    $('[data-bs-toggle="tooltip"]').each(function () {
      var t = bootstrap.Tooltip.getInstance(this);
      if (t) t.dispose();
    });
  }
};

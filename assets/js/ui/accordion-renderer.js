/* accordion-renderer.js — Builds the left panel accordion from schema */

'use strict';

var JwmAccordionRenderer = {

  init: function () {
    this._render();
    JwmEvents.on('form:refresh', function () {
      JwmAccordionRenderer._updateAllFields();
    });
  },

  _render: function () {
    var $container = $('#accordion-container');
    $container.empty();

    var $acc = $('<div class="accordion" id="main-accordion"></div>');

    JwmSchema.accordions.forEach(function (acc, idx) {
      var $item = JwmAccordionRenderer._buildAccordionItem(acc, idx);
      $acc.append($item);
    });

    $container.append($acc);
    JwmEvents.emit('accordion:rendered');
  },

  _buildAccordionItem: function (acc, idx) {
    var collapseId = acc.id + '-body';
    var isFirst = idx === 0;

    var $item = $('<div class="accordion-item" data-keywords="' + JwmUtils.escapeHtml(acc.keywords || '') + '" data-acc-id="' + acc.id + '"></div>');

    var $btn = $(
      '<h2 class="accordion-header">' +
        '<button class="accordion-button' + (isFirst ? '' : ' collapsed') + '" type="button" ' +
          'data-bs-toggle="collapse" data-bs-target="#' + collapseId + '" ' +
          'aria-expanded="' + (isFirst ? 'true' : 'false') + '" ' +
          'aria-controls="' + collapseId + '">' +
          '<i class="icon acc-icon ' + JwmUtils.escapeHtml(acc.icon || 'icon-settings') + '" aria-hidden="true"></i>' +
          JwmUtils.escapeHtml(acc.label) +
        '</button>' +
      '</h2>'
    );

    var $collapse = $(
      '<div id="' + collapseId + '" class="accordion-collapse collapse' + (isFirst ? ' show' : '') + '">' +
        '<div class="accordion-body" id="body-' + acc.id + '"></div>' +
      '</div>'
    );

    $item.append($btn).append($collapse);

    // Build body content when first opened (lazy)
    var built = isFirst;
    if (isFirst) {
      JwmFormBuilder.buildSection(acc.id, $collapse.find('.accordion-body'));
    }

    $collapse.on('show.bs.collapse', function () {
      if (!built) {
        JwmFormBuilder.buildSection(acc.id, $(this).find('.accordion-body'));
        built = true;
        JwmTooltips._initAll();
      }
    });

    return $item;
  },

  _updateAllFields: function () {
    // Update all rendered fields from state
    $('[data-path]').each(function () {
      var $el   = $(this);
      var path  = $el.data('path');
      var val   = JwmState.get(path);
      if (val === undefined || val === null) return;
      if ($el.is('input[type="checkbox"]')) {
        $el.prop('checked', val === 'true' || val === true);
      } else if ($el.is('input[type="range"]')) {
        $el.val(val);
        $el.closest('.range-with-value').find('.range-val').text(val);
      } else if ($el.is('input[type="color"]')) {
        if (JwmUtils.isValidHexColor(val)) $el.val(val);
      } else {
        $el.val(val);
      }
    });
  },

  filterAccordions: function (query) {
    if (!query) {
      $('.accordion-item').removeClass('search-hidden search-visible');
      return;
    }
    var q = query.toLowerCase();
    $('.accordion-item').each(function () {
      var keywords = ($(this).data('keywords') || '').toLowerCase();
      var label    = $(this).find('.accordion-button').text().toLowerCase();
      var matches  = keywords.indexOf(q) !== -1 || label.indexOf(q) !== -1;
      // Also check rendered field labels
      if (!matches) {
        $(this).find('.field-label').each(function () {
          if ($(this).text().toLowerCase().indexOf(q) !== -1) { matches = true; return false; }
        });
      }
      $(this).toggleClass('search-hidden', !matches).toggleClass('search-visible', matches);
    });
  }
};

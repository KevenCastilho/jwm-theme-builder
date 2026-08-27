/* font-picker.js — Font field with presets and optional Local Font Access API */

'use strict';

var JwmFontPicker = {

  _localFonts: null,
  _permissionGranted: false,

  init: function () {
    this._tryLoadLocalFonts();
  },

  _tryLoadLocalFonts: function () {
    if (!window.queryLocalFonts) {
      $('#local-font-status').text('Seu navegador não suporta listagem de fontes locais. Digite o nome manualmente.');
      return;
    }
    // Don't auto-request permission; wait for user action
    $('#btn-load-local-fonts').on('click', function () {
      JwmFontPicker._requestLocalFonts();
    }).show();
  },

  _requestLocalFonts: function () {
    if (!window.queryLocalFonts) return;
    window.queryLocalFonts().then(function (fonts) {
      var names = [];
      fonts.forEach(function (f) {
        if (names.indexOf(f.family) === -1) names.push(f.family);
      });
      names.sort();
      JwmFontPicker._localFonts = names;
      JwmFontPicker._permissionGranted = true;
      JwmFontPicker._populateLocalFontSelects(names);
      JwmNotifications.success('Loaded ' + names.length + ' local fonts.');
    }).catch(function (e) {
      JwmNotifications.warn('Could not load local fonts: ' + e.message);
      $('#local-font-status').text('Permissão negada ou API indisponível. Digite o nome manualmente.');
    });
  },

  _populateLocalFontSelects: function (names) {
    $('.font-local-select').each(function () {
      var sel = $(this);
      var current = sel.data('current') || '';
      sel.empty().append('<option value="">— selecione —</option>');
      names.forEach(function (name) {
        var opt = $('<option>').val(name + '-12').text(name);
        if (current && current.startsWith(name)) opt.prop('selected', true);
        sel.append(opt);
      });
    });
  },

  buildFontField: function (id, value, helpText) {
    var presets = JwmConstants.FONT_PRESETS;
    var presetsHtml = presets.map(function (p) {
      return '<option value="' + JwmUtils.escapeHtml(p) + '">' + JwmUtils.escapeHtml(p) + '</option>';
    }).join('');

    return (
      '<div class="field-group">' +
        '<label class="field-label" for="' + id + '">' +
          'Fonte ' + JwmTooltips.buildHelpIcon(helpText) +
        '</label>' +
        '<div class="field-row">' +
          '<select class="jwm-select font-preset-sel" data-target="' + id + '">' +
            '<option value="">— preset —</option>' + presetsHtml +
          '</select>' +
          '<input type="text" id="' + id + '" class="jwm-input font-input" value="' + JwmUtils.escapeHtml(value || '') + '" placeholder="Ex: Sans-12:bold">' +
        '</div>' +
      '</div>'
    );
  },

  bindPresetSelect: function ($container) {
    $container.on('change', '.font-preset-sel', function () {
      var val    = $(this).val();
      var target = $(this).data('target');
      if (val && target) {
        $('#' + target).val(val).trigger('input');
      }
      $(this).val('');
    });
  }
};

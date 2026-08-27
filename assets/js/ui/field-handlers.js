/* field-handlers.js — Binds form field change events to state updates */

'use strict';

var JwmFieldHandlers = {

  init: function () {
    this._bindGlobal();
  },

  _bindGlobal: function () {
    // Bind on config-panel so it covers both accordion-container and basic-panel
    var panel = $('#config-panel');

    // Generic input/select/textarea change
    panel.on('change input', '.jwm-input[data-path], .jwm-select[data-path], .jwm-textarea[data-path]', function () {
      var path  = $(this).data('path');
      var val   = $(this).val();
      JwmFieldHandlers._updateField(path, val, this);
    });

    // Switch / checkbox for boolean fields
    panel.on('change', '.jwm-bool-check[data-path]', function () {
      var path = $(this).data('path');
      var val  = $(this).is(':checked') ? 'true' : 'false';
      JwmState.set(path, val);
      JwmEvents.emit('state:changed');
    });

    // Range input — live update value display
    panel.on('input', 'input[type="range"][data-path]', function () {
      var val = $(this).val();
      $(this).closest('.range-with-value').find('.range-val').text(val);
      var path = $(this).data('path');
      JwmState.set(path, val);
      JwmEvents.emit('state:changed');
    });

    // Color picker + text sync
    panel.on('input change', '.color-picker[data-sync]', function () {
      var syncId = $(this).data('sync');
      $('#' + syncId).val($(this).val());
      var path = $('#' + syncId).data('path');
      if (path) {
        JwmState.set(path, $(this).val());
        JwmEvents.emit('state:changed');
      }
    });

    panel.on('input change', '.color-text[data-path]', function () {
      var val  = $(this).val();
      var path = $(this).data('path');
      var r    = JwmValidator.validateColorOrGradient(val);
      JwmFieldHandlers._showFieldError(this, r);
      if (r.valid) {
        // Update linked color picker if exists
        var pickerId = $(this).data('picker');
        if (pickerId && JwmUtils.isValidHexColor(val)) {
          $('#' + pickerId).val(val);
        }
        JwmState.set(path, val);
        JwmEvents.emit('state:changed');
      }
    });

    // Gradient toggle
    panel.on('click', '.gradient-toggle', function () {
      $(this).closest('.color-field-wrap').find('.gradient-fields').toggle();
    });

    // Font preset select
    JwmFontPicker.bindPresetSelect(panel);

    // Font input changes
    panel.on('input', '.font-input[data-path]', function () {
      var path = $(this).data('path');
      var val  = $(this).val();
      JwmState.set(path, val);
      JwmEvents.emit('state:changed');
    });
  },

  _updateField: function (path, val, el) {
    if (!path) return;

    var r = JwmFieldHandlers._runValidation(path, val);
    JwmFieldHandlers._showFieldError(el, r);

    if (r.valid || r.warn) {
      JwmState.set(path, val);
      JwmEvents.emit('state:changed');
    }
  },

  _runValidation: function (path, val) {
    // Run named validators based on path
    if (path.indexOf('opacity') !== -1) return JwmValidator.validateOpacity(val);
    if (path === 'rootMenus.onroot')    return JwmValidator.validateOnroot(val);

    var namedRule = JwmValidator.rules[path];
    if (namedRule) return JwmValidator.validateField(path, val);

    return { valid: true };
  },

  _showFieldError: function (el, result) {
    var $el   = $(el);
    var $err  = $el.closest('.field-group').find('.field-error');
    if (result.valid) {
      $el.removeClass('is-invalid');
      $err.removeClass('visible').text('');
    } else {
      $el.addClass('is-invalid');
      $err.addClass('visible').text(result.msg || 'Invalid value.');
    }
  }
};

/* modal-editor.js — XML editor modal management */

'use strict';

var JwmModalEditor = {

  _currentXml: '',
  _isValid: true,
  _mode: 'edit',
  _debounceTimer: null,

  init: function () {
    this._bindEvents();
    JwmEvents.on('xml:updated', function (xml) {
      JwmModalEditor._currentXml = xml;
      if ($('#xml-editor-modal').hasClass('show')) {
        JwmModalEditor._updateDisplay(xml);
      }
    });
  },

  _bindEvents: function () {
    var self = this;

    // Open modal
    $('#btn-open-xml').on('click', function () {
      self._currentXml = JwmXmlBuilder.build(JwmState.get());
      self._openModal();
    });

    // Close
    $('#xml-editor-modal').on('hidden.bs.modal', function () {
      JwmTooltips._initAll();
    });

    // Tab switching
    $(document).on('click', '.editor-tab', function () {
      var mode = $(this).data('mode');
      self._switchMode(mode);
    });

    // XML textarea input
    $(document).on('input', '#xml-textarea', function () {
      clearTimeout(self._debounceTimer);
      self._debounceTimer = setTimeout(function () {
        self._onXmlEdited($('#xml-textarea').val());
      }, JwmConstants.EDITOR_DEBOUNCE_MS);
      self._updateLineCount($('#xml-textarea').val());
    });

    // Download button
    $(document).on('click', '#btn-modal-download', function () {
      JwmDownload.downloadXml(self._currentXml);
    });

    // Copy button
    $(document).on('click', '#btn-modal-copy', function () {
      JwmDownload.copyToClipboard(self._currentXml);
    });

    // Apply XML manually
    $(document).on('click', '#btn-apply-xml', function () {
      self._onXmlEdited($('#xml-textarea').val(), true);
    });
  },

  _openModal: function () {
    this._updateDisplay(this._currentXml);
    var modal = new bootstrap.Modal(document.getElementById('xml-editor-modal'));
    modal.show();
  },

  _updateDisplay: function (xml) {
    this._currentXml = xml;
    $('#xml-textarea').val(xml);
    this._updateHighlight(xml);
    this._updateLineCount(xml);
    this._setValid(true, '');
  },

  _updateHighlight: function (xml) {
    var highlighted = hljs.highlight(xml, { language: 'xml' }).value;
    $('#xml-code-block').html(highlighted);
  },

  _updateLineCount: function (xml) {
    var lines = xml.split('\n').length;
    $('#xml-line-count').text(lines + ' linhas');
  },

  _onXmlEdited: function (xmlText, force) {
    var parser = new DOMParser();
    var doc = parser.parseFromString(xmlText, 'application/xml');
    var errs = doc.getElementsByTagName('parsererror');
    if (errs.length > 0) {
      var msg = errs[0].textContent.split('\n')[0];
      this._setValid(false, msg);
      return;
    }
    var result = JwmXmlParser.parse(xmlText);
    if (!result.ok) {
      this._setValid(false, result.error);
      return;
    }
    this._setValid(true, '');
    this._currentXml = xmlText;
    if (this._mode === 'view' || force) {
      this._updateHighlight(xmlText);
    }
    JwmEvents.emit('xml:parsed', result.state);
  },

  _setValid: function (valid, msg) {
    this._isValid = valid;
    var $ind = $('#xml-valid-indicator');
    var $err = $('#xml-error-msg');
    $ind.removeClass('valid invalid');
    if (valid) {
      $ind.addClass('valid').html('<i class="icon icon-check" aria-hidden="true"></i> XML válido');
      $err.text('');
    } else {
      $ind.addClass('invalid').html('<i class="icon icon-x" aria-hidden="true"></i> Erro XML');
      $err.text(msg || 'XML inválido');
    }
  },

  _switchMode: function (mode) {
    this._mode = mode;
    $('.editor-tab').removeClass('active');
    $('.editor-tab[data-mode="' + mode + '"]').addClass('active');
    if (mode === 'edit') {
      $('#xml-edit-pane').show();
      $('#xml-view-pane').hide();
    } else {
      $('#xml-edit-pane').hide();
      $('#xml-view-pane').show();
      this._updateHighlight($('#xml-textarea').val());
    }
  }
};

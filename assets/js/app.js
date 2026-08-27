/* app.js — Application bootstrap */

'use strict';

$(function () {

  /* ── 1. Initial state ── */
  var savedState = JwmStorage.load();
  JwmState.init(savedState || JwmDefaultTheme.get());

  /* ── 2. Init subsystems ── */
  JwmNotifications.init();
  JwmTooltips.init();
  JwmFontPicker.init();
  JwmSyncEngine.init();
  JwmAccordionRenderer.init();
  JwmFormBuilder.init && JwmFormBuilder.init();
  JwmPreviewRenderer.init();
  JwmPreviewInteractions.init();
  JwmModalEditor.init();
  JwmFieldHandlers.init();

  /* ── 3. Footer year ── */
  $('#footer-year').text(JwmUtils.nowYear());

  /* ── 4. Mode management ── */
  var _currentMode = 'basic';

  function _applyMode(mode) {
    _currentMode = mode;

    // Toggle pill buttons
    $('#mode-btn-basic').toggleClass('active', mode === 'basic');
    $('#mode-btn-advanced').toggleClass('active', mode === 'advanced');

    if (mode === 'basic') {
      // Show basic panel + download area, hide advanced elements
      $('#basic-panel').css('display', 'flex');
      $('#basic-download-area').css('display', 'block');
      $('#accordion-container').hide();
      $('#panel-search-bar').hide();
      $('#panel-xml-btn-area').hide();
      // Render basic form (always re-render to get fresh state)
      JwmBasicMode.render();
    } else {
      // Show advanced panel, hide basic elements
      $('#basic-panel').hide();
      $('#basic-download-area').hide();
      $('#accordion-container').css('display', 'block');
      $('#panel-search-bar').css('display', 'block');
      $('#panel-xml-btn-area').css('display', 'block');
    }
  }

  // Start in basic mode
  _applyMode('basic');

  // Mode pill clicks
  $('#mode-pill').on('click', '.mode-pill-btn', function () {
    var mode = $(this).data('mode');
    if (mode !== _currentMode) _applyMode(mode);
  });

  // Refresh basic panel when state changes externally (import, reset)
  JwmEvents.on('form:refresh', function () {
    if (_currentMode === 'basic') {
      JwmBasicMode.refreshFields();
    }
  });

  /* ── 5. Header actions ── */
  $('#btn-reset').on('click', function () {
    if (!confirm('Resetar para o tema padrão? Alterações não salvas serão perdidas.')) return;
    JwmStorage.clear();
    JwmState.init(JwmDefaultTheme.get());
    JwmSyncEngine.triggerRebuild();
    if (_currentMode === 'basic') {
      JwmBasicMode.render();
    } else {
      JwmAccordionRenderer._render();
    }
    JwmNotifications.info('Tema resetado para o padrão.');
  });

  $('#btn-import-xml').on('click', function () {
    var $input = $('<input type="file" accept=".jwmrc,.xml,application/xml,text/xml">');
    $input.on('change', function () {
      var file = this.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (e) {
        var text   = e.target.result;
        var result = JwmXmlParser.parse(text);
        if (!result.ok) {
          JwmNotifications.error('Falha ao importar: ' + result.error);
          return;
        }
        JwmEvents.emit('xml:parsed', result.state);
        if (_currentMode === 'basic') {
          JwmBasicMode.render();
        } else {
          JwmAccordionRenderer._render();
        }
        JwmNotifications.success('Arquivo importado com sucesso.');
      };
      reader.readAsText(file);
    });
    $input.trigger('click');
  });

  $('#btn-download').on('click', function () {
    var xml = JwmXmlBuilder.build(JwmState.get());
    // Basic mode: download directly without validation dialogs
    var skipValidation = (_currentMode === 'basic');
    JwmDownload.downloadXml(xml, null, skipValidation);
  });

  // Basic mode red download button (bottom of basic panel)
  $('#config-panel').on('click', '#btn-basic-download', function () {
    var xml = JwmXmlBuilder.build(JwmState.get());
    JwmDownload.downloadXml(xml, null, true); // always skip validation in basic mode
  });

  /* ── 6. Search (advanced mode) ── */
  var doSearch = JwmUtils.debounce(function () {
    var q = $('#search-input').val().trim();
    JwmAccordionRenderer.filterAccordions(q);
  }, 200);

  $('#search-input').on('input', doSearch);

  /* ── 6. Panel resize handle ── */
  var resizing = false;
  var startX, startW;

  $('#panel-resize-handle').on('mousedown', function (e) {
    resizing = true;
    startX   = e.pageX;
    startW   = parseInt($('#config-panel').width());
    $('body').css('cursor', 'col-resize').css('user-select', 'none');
    e.preventDefault();
  });

  $(document).on('mousemove', function (e) {
    if (!resizing) return;
    var newW = startW + (e.pageX - startX);
    newW = Math.max(260, Math.min(480, newW));
    $('#config-panel').css('width', newW + 'px');
  });

  $(document).on('mouseup', function () {
    if (resizing) {
      resizing = false;
      $('body').css('cursor', '').css('user-select', '');
    }
  });

  /* ── 7. Initial build ── */
  JwmSyncEngine.triggerRebuild();

  /* ── 8. Keyboard shortcuts ── */
  $(document).on('keydown', function (e) {
    // Ctrl+Shift+X → open XML editor
    if (e.ctrlKey && e.shiftKey && e.key === 'X') {
      e.preventDefault();
      $('#btn-open-xml').trigger('click');
    }
    // Ctrl+S → download
    if (e.ctrlKey && e.key === 's') {
      e.preventDefault();
      $('#btn-download').trigger('click');
    }
    // Escape → close modal if open
    if (e.key === 'Escape') {
      var modal = bootstrap.Modal.getInstance(document.getElementById('xml-editor-modal'));
      if (modal) modal.hide();
    }
  });

  /* ── 9. Theme loaded notification ── */
  if (savedState) {
    JwmNotifications.info('Tema carregado do armazenamento local.');
  } else {
    JwmNotifications.info('JWM Theme Builder pronto. Edite as configurações e visualize em tempo real.');
  }

});

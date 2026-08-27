/* basic-mode.js — Simplified Basic mode form for everyday JWM customization */

'use strict';

var JwmBasicMode = {

  /* ── Public API ── */

  render: function () {
    var $panel = $('#basic-panel');
    $panel.empty();

    var s = JwmState.get();

    var html = '';
    html += this._card('icon-monitor', 'Aparência das janelas',  this._buildWindows(s));
    html += this._card('icon-layout',  'Barra de tarefas',       this._buildTray(s));
    html += this._card('icon-menu',    'Menus',                  this._buildMenus(s));
    html += this._card('icon-layout',  'Área de trabalho',       this._buildDesktop(s));
    html += this._card('icon-type',    'Fontes',                 this._buildFonts(s));

    $panel.html(html);
    JwmFontPicker.bindPresetSelect($panel);
    JwmTooltips._initAll();
  },

  refreshFields: function () {
    var $panel = $('#basic-panel');
    if (!$panel.is(':visible')) return;
    $panel.find('[data-path]').each(function () {
      var $el  = $(this);
      var path = $el.data('path');
      var val  = JwmState.get(path);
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

  /* ── Card wrapper ── */

  _card: function (icon, title, bodyHtml) {
    return (
      '<div class="basic-card">' +
        '<div class="basic-card-header">' +
          '<i class="icon ' + icon + '" aria-hidden="true"></i>' +
          '<span>' + JwmUtils.escapeHtml(title) + '</span>' +
        '</div>' +
        '<div class="basic-card-body">' + bodyHtml + '</div>' +
      '</div>'
    );
  },

  /* ── Section builders ── */

  _buildWindows: function (s) {
    var ws = s.windowStyle || {};
    var a  = ws.active || {};
    var F  = JwmFormBuilder;
    var html = '';
    html += F._select('Decorações',          'b-ws-dec',    'windowStyle.decorations',        ws.decorations, JwmConstants.DECORATIONS, JwmHelpTexts.windowStyle.decorations);
    html += F._labeledText('Largura da borda (px)', 'b-ws-w', 'windowStyle.width',          ws.width, '4', JwmHelpTexts.windowStyle.width);
    html += F._labeledText('Altura do título (px)',  'b-ws-h', 'windowStyle.height',         ws.height, '22', JwmHelpTexts.windowStyle.height);
    html += F._labeledText('Arredondamento (px)',    'b-ws-c', 'windowStyle.corner',         ws.corner, '0', JwmHelpTexts.windowStyle.corner);
    html += F._sectionTitle('Janela inativa');
    html += F._colorField('Cor de texto',  'b-ws-fg',   'windowStyle.foreground',        ws.foreground, JwmHelpTexts.windowStyle.foreground);
    html += F._colorField('Cor de fundo',  'b-ws-bg',   'windowStyle.background',        ws.background, JwmHelpTexts.windowStyle.background, true);
    html += F._sectionTitle('Janela ativa');
    html += F._colorField('Cor de texto',  'b-ws-afg',  'windowStyle.active.foreground', a.foreground, JwmHelpTexts.windowStyle.active_fg);
    html += F._colorField('Cor de fundo',  'b-ws-abg',  'windowStyle.active.background', a.background, JwmHelpTexts.windowStyle.active_bg, true);
    return html;
  },

  _buildTray: function (s) {
    var ts  = s.trayStyle     || {};
    var tls = s.taskListStyle || {};
    var tbs = s.trayButtonStyle || {};
    var tlsA = tls.active || {};
    var tbsA = tbs.active || {};
    var F   = JwmFormBuilder;
    var html = '';
    html += F._sectionTitle('Aparência da barra');
    html += F._colorField('Cor de fundo',  'b-ts-bg',  'trayStyle.background',              ts.background, null, true);
    html += F._colorField('Cor de texto',  'b-ts-fg',  'trayStyle.foreground',              ts.foreground);
    html += F._sectionTitle('Lista de tarefas');
    html += F._colorField('Fundo ativo',   'b-tls-abg','taskListStyle.active.background',   tlsA.background, null, true);
    html += F._colorField('Texto ativo',   'b-tls-afg','taskListStyle.active.foreground',   tlsA.foreground);
    html += F._colorField('Botão ativo — fundo', 'b-tbs-abg','trayButtonStyle.active.background', tbsA.background, null, true);
    return html;
  },

  _buildMenus: function (s) {
    var ms  = s.menuStyle  || {};
    var ps  = s.popupStyle || {};
    var msA = ms.active    || {};
    var F   = JwmFormBuilder;
    var html = '';
    html += F._sectionTitle('Menu');
    html += F._colorField('Cor de fundo',     'b-ms-bg',   'menuStyle.background',         ms.background, null, true);
    html += F._colorField('Cor de texto',     'b-ms-fg',   'menuStyle.foreground',         ms.foreground);
    html += F._colorField('Item ativo — fundo','b-ms-abg', 'menuStyle.active.background',  msA.background, null, true);
    html += F._colorField('Item ativo — texto','b-ms-afg', 'menuStyle.active.foreground',  msA.foreground);
    html += F._sectionTitle('Popup / tooltip');
    html += F._colorField('Cor de fundo',     'b-ps-bg',   'popupStyle.background',        ps.background, null, true);
    html += F._colorField('Cor de texto',     'b-ps-fg',   'popupStyle.foreground',        ps.foreground);
    html += F._labeledText('Atraso (ms)',      'b-ps-del',  'popupStyle.delay',             ps.delay, '600', JwmHelpTexts.popupStyle.delay);
    return html;
  },

  _buildDesktop: function (s) {
    var ds = s.desktops || {};
    var bg = ds.background || {};
    var F  = JwmFormBuilder;
    var html = '';
    html += F._labeledText('Colunas de desktops', 'b-ds-w', 'desktops.width',  ds.width,  '4', JwmHelpTexts.desktops.width);
    html += F._labeledText('Linhas de desktops',  'b-ds-h', 'desktops.height', ds.height, '1', JwmHelpTexts.desktops.height);
    html += F._sectionTitle('Plano de fundo');
    html += F._select('Tipo', 'b-ds-bgt', 'desktops.background.type',  bg.type,  JwmConstants.BG_TYPES, JwmHelpTexts.desktops.bgType);
    html += F._labeledText('Valor (cor ou caminho)', 'b-ds-bgv', 'desktops.background.value', bg.value, '#111111', JwmHelpTexts.desktops.bgValue);
    return html;
  },

  _buildFonts: function (s) {
    var ws  = s.windowStyle  || {};
    var ts  = s.trayStyle    || {};
    var tls = s.taskListStyle|| {};
    var ms  = s.menuStyle    || {};
    var cs  = s.clockStyle   || {};
    var F   = JwmFormBuilder;
    var html = '';
    html += '<div class="callout-info">As fontes usam o formato JWM: <code>Família-tamanho:estilo</code>. Ex: <code>Sans-12:bold</code></div>';
    html += F._labeledText('Janela',       'b-f-win',  'windowStyle.font',   ws.font,  'Sans-12:bold');
    html += F._labeledText('Barra de tarefas','b-f-tray','trayStyle.font',   ts.font,  'Sans-11');
    html += F._labeledText('Lista de tarefas','b-f-tls', 'taskListStyle.font',tls.font,'Sans-11');
    html += F._labeledText('Menu',         'b-f-menu', 'menuStyle.font',     ms.font,  'Sans-12');
    html += F._labeledText('Relógio',      'b-f-clock','clockStyle.font',    cs.font,  'Sans-11');
    return html;
  }

};

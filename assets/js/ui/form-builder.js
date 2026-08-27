/* form-builder.js — Generates HTML for each accordion section */

'use strict';

var JwmFormBuilder = {

  buildSection: function (accId, $body) {
    $body.empty();
    var s  = JwmState.get();
    var fn = JwmFormBuilder._builders[accId];
    if (fn) fn(s, $body);
    else    $body.html('<p class="text-muted small">Em desenvolvimento.</p>');
    JwmFontPicker.bindPresetSelect($body);
  },

  /* ── Field builders ── */

  _field: function (id, label, inputHtml, helpText, errorHtml) {
    var help = helpText ? JwmTooltips.buildHelpIcon(helpText) : '';
    return (
      '<div class="field-group">' +
        '<label class="field-label" for="' + id + '">' + JwmUtils.escapeHtml(label) + help + '</label>' +
        inputHtml +
        (errorHtml || '') +
        '<div class="field-error"></div>' +
      '</div>'
    );
  },

  _text: function (id, path, value, placeholder, helpText) {
    var inp = '<input type="text" id="' + id + '" class="jwm-input" data-path="' + path + '" ' +
              'value="' + JwmUtils.escapeHtml(String(value || '')) + '" ' +
              'placeholder="' + JwmUtils.escapeHtml(placeholder || '') + '">';
    return JwmFormBuilder._field(id, id, inp, helpText);
  },

  _labeledText: function (label, id, path, value, placeholder, helpText) {
    var inp = '<input type="text" id="' + id + '" class="jwm-input" data-path="' + path + '" ' +
              'value="' + JwmUtils.escapeHtml(String(value || '')) + '" ' +
              'placeholder="' + JwmUtils.escapeHtml(placeholder || '') + '">';
    return JwmFormBuilder._field(id, label, inp, helpText);
  },

  _select: function (label, id, path, value, options, helpText) {
    var opts = options.map(function (o) {
      var v = typeof o === 'object' ? o.value : o;
      var l = typeof o === 'object' ? o.label : o;
      return '<option value="' + JwmUtils.escapeHtml(v) + '"' + (v === value ? ' selected' : '') + '>' + JwmUtils.escapeHtml(l) + '</option>';
    }).join('');
    var inp = '<select id="' + id + '" class="jwm-select" data-path="' + path + '">' + opts + '</select>';
    return JwmFormBuilder._field(id, label, inp, helpText);
  },

  _colorField: function (label, id, path, value, helpText, allowGradient) {
    var hexVal = JwmUtils.isValidHexColor(value) ? value : '#888888';
    var pickerId = id + '-picker';
    var isGrad = value && value.indexOf(':') !== -1;
    var html = (
      '<div class="color-field-wrap">' +
        '<input type="color" id="' + pickerId + '" class="color-picker" data-sync="' + id + '" value="' + JwmUtils.escapeHtml(hexVal) + '">' +
        '<input type="text" id="' + id + '" class="jwm-input color-text" data-path="' + path + '" data-picker="' + pickerId + '" ' +
          'value="' + JwmUtils.escapeHtml(value || '') + '" placeholder="' + (allowGradient ? '#color or color1:color2' : '#RRGGBB') + '">' +
        (allowGradient ? '<span class="gradient-toggle" title="Toggle gradient">↕</span>' : '') +
      '</div>' +
      (allowGradient && isGrad ?
        '<div class="gradient-fields" style="display:flex">' +
          '<span class="sep-label">Gradiente: </span>' +
          '<span class="small text-muted">use "cor1:cor2" no campo acima</span>' +
        '</div>' : '') +
      (allowGradient && !isGrad ? '<div class="gradient-fields" style="display:none"></div>' : '')
    );
    return JwmFormBuilder._field(id, label, html, helpText);
  },

  _range: function (label, id, path, value, min, max, step, helpText) {
    step = step || 1;
    var inp = (
      '<div class="range-with-value">' +
        '<input type="range" id="' + id + '" class="jwm-input" data-path="' + path + '" ' +
          'value="' + (value || min) + '" min="' + min + '" max="' + max + '" step="' + step + '">' +
        '<span class="range-val">' + JwmUtils.escapeHtml(String(value || min)) + '</span>' +
      '</div>'
    );
    return JwmFormBuilder._field(id, label, inp, helpText);
  },

  _bool: function (label, id, path, value, helpText) {
    var checked = value === 'true' || value === true ? 'checked' : '';
    var inp = (
      '<label class="jwm-check-wrap" for="' + id + '">' +
        '<input type="checkbox" id="' + id + '" class="jwm-bool-check" data-path="' + path + '" ' + checked + '>' +
        '<span>' + JwmUtils.escapeHtml(label) + '</span>' +
        (helpText ? JwmTooltips.buildHelpIcon(helpText) : '') +
      '</label>'
    );
    return '<div class="field-group">' + inp + '</div>';
  },

  _sectionTitle: function (text) {
    return '<div class="field-label" style="margin:8px 0 4px;font-weight:700;color:var(--clr-text-hi);font-size:11px;text-transform:uppercase;letter-spacing:.05em;">' + JwmUtils.escapeHtml(text) + '</div>';
  },

  _styleBlock: function (prefix, style, path, showActiveColor) {
    style = style || {};
    var active = style.active || {};
    var html = '';
    html += JwmFormBuilder._colorField('Cor de texto',  prefix + '-fg',     path + '.foreground', style.foreground, JwmHelpTexts.styles.foreground);
    html += JwmFormBuilder._colorField('Cor de fundo',  prefix + '-bg',     path + '.background', style.background, JwmHelpTexts.styles.background, true);
    html += JwmFormBuilder._colorField('Contorno',      prefix + '-out',    path + '.outline',    style.outline,    JwmHelpTexts.styles.outline);
    html += JwmFormBuilder._labeledText('Fonte',        prefix + '-font',   path + '.font',       style.font,       'Sans-12:bold', JwmHelpTexts.styles.font);
    html += JwmFormBuilder._range('Opacidade', prefix + '-op', path + '.opacity', style.opacity, 0, 1, 0.01, JwmHelpTexts.styles.opacity);
    if (showActiveColor !== false) {
      html += JwmFormBuilder._sectionTitle('Estado Ativo');
      html += JwmFormBuilder._colorField('Ativo — texto',   prefix + '-a-fg',  path + '.active.foreground', active.foreground, JwmHelpTexts.styles.active_fg);
      html += JwmFormBuilder._colorField('Ativo — fundo',   prefix + '-a-bg',  path + '.active.background', active.background, JwmHelpTexts.styles.active_bg, true);
      html += JwmFormBuilder._colorField('Ativo — contorno',prefix + '-a-out', path + '.active.outline',    active.outline,    JwmHelpTexts.styles.active_out);
    }
    return html;
  },

  /* ── Section builders ── */
  _builders: {

    'acc-general': function (s, $body) {
      var g = s.general || {};
      var html = JwmFormBuilder._sectionTitle('Arquivo');
      html += JwmFormBuilder._bool('Incluir comentário XML de cabeçalho', 'g-comment', 'general.includeComment', g.includeComment, JwmHelpTexts.general.includeComment);
      html += JwmFormBuilder._sectionTitle('Includes');
      html += '<div id="includes-list"></div>';
      html += '<button class="add-item-btn" id="btn-add-include"><i class="icon icon-plus"></i> Adicionar Include</button>';
      html += JwmFormBuilder._sectionTitle('XML adicional (preservado)');
      html += '<div class="field-group"><textarea class="jwm-textarea" id="extra-xml" data-path="general.additionalXml" rows="4" placeholder="<!-- xml extra -->">' + JwmUtils.escapeHtml(g.additionalXml || '') + '</textarea></div>';
      $body.html(html);

      // Render includes
      JwmFormBuilder._renderIncludes(s.includes || [], $body.find('#includes-list'));

      // Add include
      $body.find('#btn-add-include').on('click', function () {
        var includes = JwmState.get('includes') || [];
        includes.push({ id: JwmUtils.uid(), path: '' });
        JwmState.set('includes', includes);
        JwmFormBuilder._renderIncludes(includes, $body.find('#includes-list'));
        JwmEvents.emit('state:changed');
      });
    },

    'acc-rootmenus': function (s, $body) {
      var menus = s.rootMenus || [];
      var html = '<div id="rootmenus-container"></div>';
      html += '<button class="add-item-btn" id="btn-add-menu"><i class="icon icon-plus"></i> Adicionar RootMenu</button>';
      $body.html(html);
      JwmFormBuilder._renderRootMenus(menus, $body.find('#rootmenus-container'));

      $body.find('#btn-add-menu').on('click', function () {
        var menus2 = JwmState.get('rootMenus') || [];
        var n = menus2.length + 1;
        menus2.push({ id: JwmUtils.uid(), onroot: '12', label: 'Menu ' + n, labeled: 'false', height: '', dynamic: '', items: [] });
        JwmState.set('rootMenus', menus2);
        JwmFormBuilder._renderRootMenus(menus2, $body.find('#rootmenus-container'));
        JwmEvents.emit('state:changed');
      });
    },

    'acc-trays': function (s, $body) {
      var trays = s.trays || [];
      var html = '<div id="trays-container"></div>';
      html += '<button class="add-item-btn" id="btn-add-tray"><i class="icon icon-plus"></i> Adicionar Tray</button>';
      $body.html(html);
      JwmFormBuilder._renderTrays(trays, $body.find('#trays-container'));

      $body.find('#btn-add-tray').on('click', function () {
        var trays2 = JwmState.get('trays') || [];
        trays2.push({ id: JwmUtils.uid(), x: '0', y: '-1', width: '0', height: '0', autohide: 'off', layout: 'horizontal', layer: 'above', halign: 'fixed', valign: 'fixed', screen: '0', delay: '', items: [] });
        JwmState.set('trays', trays2);
        JwmFormBuilder._renderTrays(trays2, $body.find('#trays-container'));
        JwmEvents.emit('state:changed');
      });
    },

    'acc-windows': function (s, $body) {
      var ws = s.windowStyle || {};
      var ib = s.iconButtons || {};
      var html = JwmFormBuilder._sectionTitle('Decoração e dimensões');
      html += JwmFormBuilder._select('Decorações', 'ws-dec', 'windowStyle.decorations', ws.decorations, JwmConstants.DECORATIONS, JwmHelpTexts.windowStyle.decorations);
      html += JwmFormBuilder._select('Mostrar cliente (delimiters)', 'ws-showclient', 'windowStyle.showclient', ws.showclient, ['true','false'], JwmHelpTexts.windowStyle.showclient);
      html += JwmFormBuilder._labeledText('Delimitadores', 'ws-delim', 'windowStyle.delimiters', ws.delimiters, '()', JwmHelpTexts.windowStyle.delimiters);
      html += JwmFormBuilder._labeledText('Largura da borda (px)', 'ws-width', 'windowStyle.width', ws.width, '4', JwmHelpTexts.windowStyle.width);
      html += JwmFormBuilder._labeledText('Altura do título (px)', 'ws-height', 'windowStyle.height', ws.height, '22', JwmHelpTexts.windowStyle.height);
      html += JwmFormBuilder._labeledText('Arredondamento (px)', 'ws-corner', 'windowStyle.corner', ws.corner, '0', JwmHelpTexts.windowStyle.corner);
      html += JwmFormBuilder._sectionTitle('Cores (inativo)');
      html += JwmFormBuilder._colorField('Cor de texto', 'ws-fg', 'windowStyle.foreground', ws.foreground, JwmHelpTexts.windowStyle.foreground);
      html += JwmFormBuilder._colorField('Cor de fundo', 'ws-bg', 'windowStyle.background', ws.background, JwmHelpTexts.windowStyle.background, true);
      html += JwmFormBuilder._colorField('Contorno', 'ws-out', 'windowStyle.outline', ws.outline);
      html += JwmFormBuilder._range('Opacidade', 'ws-op', 'windowStyle.opacity', ws.opacity, 0, 1, 0.01, JwmHelpTexts.windowStyle.opacity);
      html += JwmFormBuilder._labeledText('Fonte do título', 'ws-font', 'windowStyle.font', ws.font, 'Sans-12:bold', JwmHelpTexts.windowStyle.font);
      html += JwmFormBuilder._sectionTitle('Cores (ativo)');
      var a = ws.active || {};
      html += JwmFormBuilder._colorField('Ativo — texto',   'ws-a-fg',  'windowStyle.active.foreground', a.foreground, JwmHelpTexts.windowStyle.active_fg);
      html += JwmFormBuilder._colorField('Ativo — fundo',   'ws-a-bg',  'windowStyle.active.background', a.background, JwmHelpTexts.windowStyle.active_bg, true);
      html += JwmFormBuilder._colorField('Ativo — contorno','ws-a-out', 'windowStyle.active.outline',    a.outline,    JwmHelpTexts.windowStyle.active_out);
      html += JwmFormBuilder._range('Ativo — opacidade', 'ws-a-op', 'windowStyle.active.opacity', a.opacity, 0, 1, 0.01);
      html += JwmFormBuilder._sectionTitle('Ícones de botão');
      html += JwmFormBuilder._labeledText('ButtonClose', 'ib-close', 'iconButtons.buttonClose', ib.buttonClose, '/path/icon.png');
      html += JwmFormBuilder._labeledText('ButtonMax',   'ib-max',   'iconButtons.buttonMax',   ib.buttonMax,   '/path/icon.png');
      html += JwmFormBuilder._labeledText('ButtonMin',   'ib-min',   'iconButtons.buttonMin',   ib.buttonMin,   '/path/icon.png');
      html += JwmFormBuilder._labeledText('ButtonMenu',  'ib-menu',  'iconButtons.buttonMenu',  ib.buttonMenu,  '/path/icon.png');
      html += JwmFormBuilder._labeledText('DefaultIcon', 'ib-dicon', 'iconButtons.defaultIcon', ib.defaultIcon, '/path/icon.png');
      $body.html(html);
    },

    'acc-traystyles': function (s, $body) {
      var ts  = s.trayStyle    || {};
      var tbs = s.trayButtonStyle || {};
      var tls = s.taskListStyle  || {};
      var html = JwmFormBuilder._sectionTitle('TrayStyle');
      html += JwmFormBuilder._select('Decorações', 'ts-dec', 'trayStyle.decorations', ts.decorations, [{ value: '', label: '(herdar)' }, ...JwmConstants.DECORATIONS.map(v => ({ value: v, label: v }))]);
      html += JwmFormBuilder._styleBlock('ts', ts, 'trayStyle');
      html += JwmFormBuilder._sectionTitle('TrayButtonStyle');
      html += JwmFormBuilder._styleBlock('tbs', tbs, 'trayButtonStyle');
      html += JwmFormBuilder._sectionTitle('TaskListStyle');
      html += JwmFormBuilder._select('Decorações', 'tls-dec', 'taskListStyle.decorations', tls.decorations, [{ value: '', label: '(herdar)' }, ...JwmConstants.DECORATIONS.map(v => ({ value: v, label: v }))], JwmHelpTexts.taskListStyle.decorations);
      html += JwmFormBuilder._select('Grupo', 'tls-group', 'taskListStyle.group', tls.group, ['true','false'], JwmHelpTexts.taskListStyle.group);
      html += JwmFormBuilder._select('Lista', 'tls-list', 'taskListStyle.list', tls.list, ['all','desktop'], JwmHelpTexts.taskListStyle.list);
      html += JwmFormBuilder._select('Mostrar Kill', 'tls-kill', 'taskListStyle.showkill', tls.showkill, ['true','false'], JwmHelpTexts.taskListStyle.showkill);
      html += JwmFormBuilder._styleBlock('tls', tls, 'taskListStyle');
      html += JwmFormBuilder._sectionTitle('TaskList — Minimizado');
      var tmin = tls.minimized || {};
      html += JwmFormBuilder._colorField('Minimizado — texto', 'tls-m-fg', 'taskListStyle.minimized.foreground', tmin.foreground);
      html += JwmFormBuilder._colorField('Minimizado — fundo', 'tls-m-bg', 'taskListStyle.minimized.background', tmin.background, null, true);
      $body.html(html);
    },

    'acc-menustyles': function (s, $body) {
      var ms  = s.menuStyle  || {};
      var ps  = s.popupStyle || {};
      var html = JwmFormBuilder._sectionTitle('MenuStyle');
      html += JwmFormBuilder._select('Decorações', 'ms-dec', 'menuStyle.decorations', ms.decorations, [{ value: '', label: '(herdar)' }, ...JwmConstants.DECORATIONS.map(v => ({ value: v, label: v }))]);
      html += JwmFormBuilder._styleBlock('ms', ms, 'menuStyle');
      html += JwmFormBuilder._sectionTitle('PopupStyle (tooltips)');
      html += JwmFormBuilder._labeledText('Atraso (ms)', 'ps-delay', 'popupStyle.delay', ps.delay, '600', JwmHelpTexts.popupStyle.delay);
      html += JwmFormBuilder._colorField('Cor de texto',  'ps-fg',  'popupStyle.foreground', ps.foreground);
      html += JwmFormBuilder._colorField('Cor de fundo',  'ps-bg',  'popupStyle.background', ps.background, null, true);
      html += JwmFormBuilder._colorField('Contorno',      'ps-out', 'popupStyle.outline',    ps.outline);
      html += JwmFormBuilder._labeledText('Fonte', 'ps-font', 'popupStyle.font', ps.font, 'Sans-12');
      $body.html(html);
    },

    'acc-pager': function (s, $body) {
      var ps = s.pagerStyle || {};
      var ds = s.desktops   || {};
      var html = JwmFormBuilder._sectionTitle('PagerStyle');
      html += JwmFormBuilder._colorField('Cor do texto', 'pgs-text', 'pagerStyle.text', ps.text, JwmHelpTexts.pagerStyle.text);
      html += JwmFormBuilder._colorField('Cor dos desktops', 'pgs-fg', 'pagerStyle.foreground', ps.foreground);
      html += JwmFormBuilder._colorField('Fundo do pager', 'pgs-bg', 'pagerStyle.background', ps.background, null, true);
      html += JwmFormBuilder._colorField('Contorno', 'pgs-out', 'pagerStyle.outline', ps.outline);
      html += JwmFormBuilder._labeledText('Fonte', 'pgs-font', 'pagerStyle.font', ps.font, 'Sans-10');
      html += JwmFormBuilder._sectionTitle('Desktop ativo');
      var pa = ps.active || {};
      html += JwmFormBuilder._colorField('Ativo — fundo', 'pgs-a-bg', 'pagerStyle.active.background', pa.background, null, true);
      html += JwmFormBuilder._colorField('Ativo — texto', 'pgs-a-fg', 'pagerStyle.active.foreground', pa.foreground);
      html += JwmFormBuilder._sectionTitle('Desktops');
      html += JwmFormBuilder._labeledText('Colunas', 'ds-width',  'desktops.width',  ds.width,  '4', JwmHelpTexts.desktops.width);
      html += JwmFormBuilder._labeledText('Linhas',  'ds-height', 'desktops.height', ds.height, '1', JwmHelpTexts.desktops.height);
      var bg = ds.background || {};
      html += JwmFormBuilder._select('Tipo de fundo', 'ds-bgtype', 'desktops.background.type', bg.type, JwmConstants.BG_TYPES, JwmHelpTexts.desktops.bgType);
      html += JwmFormBuilder._labeledText('Valor do fundo', 'ds-bgval', 'desktops.background.value', bg.value, '#111111', JwmHelpTexts.desktops.bgValue);
      html += JwmFormBuilder._sectionTitle('Nomes dos desktops');
      html += '<div id="desktops-list"></div>';
      html += '<button class="add-item-btn" id="btn-add-desktop"><i class="icon icon-plus"></i> Adicionar desktop</button>';
      $body.html(html);
      JwmFormBuilder._renderDesktops(ds.desktops || [], $body.find('#desktops-list'));

      $body.find('#btn-add-desktop').on('click', function () {
        var dd = JwmState.get('desktops') || {};
        dd.desktops = dd.desktops || [];
        dd.desktops.push({ id: JwmUtils.uid(), name: 'Desktop ' + (dd.desktops.length + 1) });
        JwmState.set('desktops', dd);
        JwmFormBuilder._renderDesktops(dd.desktops, $body.find('#desktops-list'));
        JwmEvents.emit('state:changed');
      });
    },

    'acc-fonts': function (s, $body) {
      var allFonts = {
        'Janela': s.windowStyle && s.windowStyle.font,
        'Tray': s.trayStyle && s.trayStyle.font,
        'Task list': s.taskListStyle && s.taskListStyle.font,
        'Menu': s.menuStyle && s.menuStyle.font,
        'Clock': s.clockStyle && s.clockStyle.font,
        'Pager': s.pagerStyle && s.pagerStyle.font,
        'Popup': s.popupStyle && s.popupStyle.font
      };
      var fontPaths = ['windowStyle.font','trayStyle.font','taskListStyle.font','menuStyle.font','clockStyle.font','pagerStyle.font','popupStyle.font'];
      var labels    = ['Janela','Tray','Task list','Menu','Clock','Pager','Popup'];
      var html = '<div class="callout-info">Edite individualmente em cada seção, ou use esta visão rápida.</div>';
      labels.forEach(function (lbl, i) {
        var path = fontPaths[i];
        var val  = JwmState.get(path) || '';
        html += JwmFormBuilder._labeledText(lbl, 'font-' + i, path, val, 'Sans-12');
      });
      $body.html(html);
    },

    'acc-colors': function (s, $body) {
      var html = '<div class="callout-info">Visão rápida de todas as cores. Edite individualmente nas seções.</div>';
      var colorFields = [
        { label: 'Janela inativa — fg',   path: 'windowStyle.foreground' },
        { label: 'Janela inativa — bg',   path: 'windowStyle.background', grad: true },
        { label: 'Janela ativa — fg',     path: 'windowStyle.active.foreground' },
        { label: 'Janela ativa — bg',     path: 'windowStyle.active.background', grad: true },
        { label: 'Tray — bg',             path: 'trayStyle.background', grad: true },
        { label: 'Tray — fg',             path: 'trayStyle.foreground' },
        { label: 'Tray botão ativo — bg', path: 'trayButtonStyle.active.background', grad: true },
        { label: 'Menu — bg',             path: 'menuStyle.background', grad: true },
        { label: 'Menu ativo — bg',       path: 'menuStyle.active.background', grad: true },
        { label: 'Popup — bg',            path: 'popupStyle.background', grad: true }
      ];
      colorFields.forEach(function (cf, i) {
        var val = JwmState.get(cf.path) || '';
        html += JwmFormBuilder._colorField(cf.label, 'qc-' + i, cf.path, val, null, cf.grad);
      });
      $body.html(html);
    },

    'acc-groups': function (s, $body) {
      var groups = s.groups || [];
      var html = '<div id="groups-container"></div>';
      html += '<button class="add-item-btn" id="btn-add-group"><i class="icon icon-plus"></i> Adicionar Group</button>';
      $body.html(html);
      JwmFormBuilder._renderGroups(groups, $body.find('#groups-container'));
      $body.find('#btn-add-group').on('click', function () {
        var g = JwmState.get('groups') || [];
        g.push({ id: JwmUtils.uid(), names: [''], classes: [''], options: [] });
        JwmState.set('groups', g);
        JwmFormBuilder._renderGroups(g, $body.find('#groups-container'));
        JwmEvents.emit('state:changed');
      });
    },

    'acc-keybindings': function (s, $body) {
      var kbs = s.keyBindings || [];
      var html = '<table class="table table-sm table-dark" style="font-size:11px;">' +
        '<thead><tr><th>Máscara</th><th>Tecla</th><th>Ação</th><th></th></tr></thead>' +
        '<tbody id="kb-tbody"></tbody></table>';
      html += '<button class="add-item-btn" id="btn-add-kb"><i class="icon icon-plus"></i> Adicionar Key</button>';
      $body.html(html);
      JwmFormBuilder._renderKeyBindings(kbs, $body.find('#kb-tbody'));
      $body.find('#btn-add-kb').on('click', function () {
        var kbs2 = JwmState.get('keyBindings') || [];
        kbs2.push({ id: JwmUtils.uid(), mask: '', key: '', keycode: '', action: '' });
        JwmState.set('keyBindings', kbs2);
        JwmFormBuilder._renderKeyBindings(kbs2, $body.find('#kb-tbody'));
        JwmEvents.emit('state:changed');
      });
    },

    'acc-mousebindings': function (s, $body) {
      var mbs = s.mouseBindings || [];
      var html = '<table class="table table-sm table-dark" style="font-size:11px;">' +
        '<thead><tr><th>Context</th><th>Btn</th><th>Máscara</th><th>Ação</th><th></th></tr></thead>' +
        '<tbody id="mb-tbody"></tbody></table>';
      html += '<button class="add-item-btn" id="btn-add-mb"><i class="icon icon-plus"></i> Adicionar Mouse</button>';
      $body.html(html);
      JwmFormBuilder._renderMouseBindings(mbs, $body.find('#mb-tbody'));
      $body.find('#btn-add-mb').on('click', function () {
        var mbs2 = JwmState.get('mouseBindings') || [];
        mbs2.push({ id: JwmUtils.uid(), context: 'root', button: '1', mask: '', action: '' });
        JwmState.set('mouseBindings', mbs2);
        JwmFormBuilder._renderMouseBindings(mbs2, $body.find('#mb-tbody'));
        JwmEvents.emit('state:changed');
      });
    },

    'acc-behavior': function (s, $body) {
      var o = s.other || {};
      var sm = o.snapMode || {};
      var mm = o.moveMode || {};
      var rm = o.resizeMode || {};
      var html = JwmFormBuilder._sectionTitle('Foco');
      html += JwmFormBuilder._select('Modelo de foco', 'o-focus', 'other.focusModel', o.focusModel, JwmConstants.FOCUS_MODELS, JwmHelpTexts.other.focusModel);
      html += JwmFormBuilder._sectionTitle('Duplo clique');
      html += JwmFormBuilder._labeledText('Velocidade (ms)', 'o-dcs', 'other.doubleClickSpeed', o.doubleClickSpeed, '400', JwmHelpTexts.other.doubleClickSpeed);
      html += JwmFormBuilder._labeledText('Delta (px)',      'o-dcd', 'other.doubleClickDelta', o.doubleClickDelta, '2',   JwmHelpTexts.other.doubleClickDelta);
      html += JwmFormBuilder._sectionTitle('Snap');
      html += JwmFormBuilder._select('Modo snap', 'o-snap', 'other.snapMode.value', sm.value, JwmConstants.SNAP_MODES, JwmHelpTexts.other.snapMode);
      html += JwmFormBuilder._labeledText('Distância snap (px)', 'o-snapd', 'other.snapMode.distance', sm.distance, '10', JwmHelpTexts.other.snapDistance);
      html += JwmFormBuilder._sectionTitle('Mover janelas');
      html += JwmFormBuilder._select('Modo mover', 'o-mm', 'other.moveMode.value', mm.value, JwmConstants.MOVE_MODES, JwmHelpTexts.other.moveMode);
      html += JwmFormBuilder._labeledText('Máscara (A=Alt)', 'o-mmask', 'other.moveMode.mask', mm.mask, 'A', JwmHelpTexts.other.moveMask);
      html += JwmFormBuilder._select('Coordenadas', 'o-mcoord', 'other.moveMode.coordinates', mm.coordinates, JwmConstants.MOVE_COORDS, JwmHelpTexts.other.moveCoords);
      html += JwmFormBuilder._labeledText('Delay troca desktop (ms)', 'o-mdel', 'other.moveMode.delay', mm.delay, '1000', JwmHelpTexts.other.moveDelay);
      html += JwmFormBuilder._sectionTitle('Redimensionar janelas');
      html += JwmFormBuilder._select('Modo resize', 'o-rm', 'other.resizeMode.value', rm.value, JwmConstants.RESIZE_MODES, JwmHelpTexts.other.resizeMode);
      html += JwmFormBuilder._select('Coordenadas', 'o-rcoord', 'other.resizeMode.coordinates', rm.coordinates, JwmConstants.RESIZE_COORDS, JwmHelpTexts.other.resizeCoords);
      $body.html(html);
    },

    'acc-lifecycle': function (s, $body) {
      var o = s.other || {};
      var html = JwmFormBuilder._sectionTitle('Comandos de lifecycle');
      html += JwmFormBuilder._labeledText('StartupCommand', 'lc-startup',  'other.startupCommand',  o.startupCommand,  '', JwmHelpTexts.other.startupCommand);
      html += JwmFormBuilder._labeledText('RestartCommand', 'lc-restart',  'other.restartCommand',  o.restartCommand,  '', JwmHelpTexts.other.restartCommand);
      html += JwmFormBuilder._labeledText('ShutdownCommand','lc-shutdown', 'other.shutdownCommand', o.shutdownCommand, '', JwmHelpTexts.other.shutdownCommand);
      html += JwmFormBuilder._sectionTitle('IconPath');
      html += '<div id="icon-paths-list"></div>';
      html += '<button class="add-item-btn" id="btn-add-iconpath"><i class="icon icon-plus"></i> Adicionar IconPath</button>';
      $body.html(html);
      JwmFormBuilder._renderIconPaths(s.iconPaths || [], $body.find('#icon-paths-list'));
      $body.find('#btn-add-iconpath').on('click', function () {
        var ips = JwmState.get('iconPaths') || [];
        ips.push('');
        JwmState.set('iconPaths', ips);
        JwmFormBuilder._renderIconPaths(ips, $body.find('#icon-paths-list'));
        JwmEvents.emit('state:changed');
      });
    },

    'acc-preview': function (s, $body) {
      var html = (
        '<div class="callout-info">Use os botões da barra de preview para alternar modos.</div>' +
        JwmFormBuilder._sectionTitle('Exportação') +
        '<div class="field-group">' +
          '<button class="btn-jwm btn-primary" id="acc-btn-download"><i class="icon icon-download"></i> Baixar .jwmrc</button>' +
        '</div>' +
        '<div class="field-group">' +
          '<button class="btn-jwm" id="acc-btn-copy"><i class="icon icon-copy"></i> Copiar XML</button>' +
        '</div>' +
        JwmFormBuilder._sectionTitle('Validação') +
        '<div id="acc-validation-result"></div>'
      );
      $body.html(html);

      $body.find('#acc-btn-download').on('click', function () {
        var xml = JwmXmlBuilder.build(JwmState.get());
        JwmDownload.downloadXml(xml);
      });

      $body.find('#acc-btn-copy').on('click', function () {
        var xml = JwmXmlBuilder.build(JwmState.get());
        JwmDownload.copyToClipboard(xml);
      });
    }
  },

  /* ── Repeatable item renderers ── */

  _renderIncludes: function (includes, $container) {
    $container.empty();
    includes.forEach(function (inc, i) {
      var $row = $(
        '<div class="repeatable-item">' +
          '<input type="text" class="jwm-input" data-list="includes" data-idx="' + i + '" data-field="path" value="' + JwmUtils.escapeHtml(inc.path || '') + '" placeholder="/path/to/file.jwmrc" style="flex:1">' +
          '<button class="btn-jwm btn-danger btn-sm" data-del-list="includes" data-del-idx="' + i + '"><i class="icon icon-trash-2"></i></button>' +
        '</div>'
      );
      $container.append($row);
    });
    $container.off('input.list change.list').on('input.list', '[data-list]', function () {
      JwmFormBuilder._updateListItem($(this));
    });
    $container.off('click.del').on('click.del', '[data-del-list]', function () {
      var list = $(this).data('del-list');
      var idx  = parseInt($(this).data('del-idx'));
      var arr  = JwmState.get(list) || [];
      arr.splice(idx, 1);
      JwmState.set(list, arr);
      JwmFormBuilder._renderIncludes(arr, $container);
      JwmEvents.emit('state:changed');
    });
  },

  _renderIconPaths: function (paths, $container) {
    $container.empty();
    paths.forEach(function (p, i) {
      var $row = $(
        '<div class="repeatable-item">' +
          '<input type="text" class="jwm-input" data-list="iconPaths" data-idx="' + i + '" data-field="_direct" value="' + JwmUtils.escapeHtml(p || '') + '" placeholder="/usr/share/pixmaps" style="flex:1">' +
          '<button class="btn-jwm btn-danger btn-sm" data-del-list="iconPaths" data-del-idx="' + i + '"><i class="icon icon-trash-2"></i></button>' +
        '</div>'
      );
      $container.append($row);
    });
    $container.off('input.list').on('input.list', '[data-list]', function () {
      var idx = parseInt($(this).data('idx'));
      var arr = JwmState.get('iconPaths') || [];
      arr[idx] = $(this).val();
      JwmState.set('iconPaths', arr);
      JwmEvents.emit('state:changed');
    });
    $container.off('click.del').on('click.del', '[data-del-list]', function () {
      var idx = parseInt($(this).data('del-idx'));
      var arr = JwmState.get('iconPaths') || [];
      arr.splice(idx, 1);
      JwmState.set('iconPaths', arr);
      JwmFormBuilder._renderIconPaths(arr, $container);
      JwmEvents.emit('state:changed');
    });
  },

  _renderDesktops: function (desktops, $container) {
    $container.empty();
    desktops.forEach(function (d, i) {
      var $row = $(
        '<div class="repeatable-item">' +
          '<span class="badge-jwm">' + (i+1) + '</span>' +
          '<input type="text" class="jwm-input" data-list="desktops.desktops" data-idx="' + i + '" data-field="name" value="' + JwmUtils.escapeHtml(d.name || '') + '" placeholder="Desktop ' + (i+1) + '" style="flex:1">' +
          '<button class="btn-jwm btn-danger btn-sm" data-del-desk="' + i + '"><i class="icon icon-trash-2"></i></button>' +
        '</div>'
      );
      $container.append($row);
    });
    $container.off('input.list').on('input.list', '[data-list]', function () {
      JwmFormBuilder._updateListItem($(this));
    });
    $container.off('click.del').on('click.del', '[data-del-desk]', function () {
      var idx = parseInt($(this).data('del-desk'));
      var ds = JwmState.get('desktops') || {};
      ds.desktops = ds.desktops || [];
      ds.desktops.splice(idx, 1);
      JwmState.set('desktops', ds);
      JwmFormBuilder._renderDesktops(ds.desktops, $container);
      JwmEvents.emit('state:changed');
    });
  },

  _renderRootMenus: function (menus, $container) {
    $container.empty();
    menus.forEach(function (menu, mi) {
      var $card = $(
        '<div class="item-card">' +
          '<div class="item-card-header">' +
            '<span class="item-title">RootMenu "' + JwmUtils.escapeHtml(menu.label || '') + '" (' + menu.onroot + ')</span>' +
            '<div class="item-actions">' +
              '<button class="btn-jwm btn-danger btn-sm" data-del-menu="' + mi + '"><i class="icon icon-trash-2"></i></button>' +
            '</div>' +
          '</div>' +
          '<div class="item-card-body" id="menu-body-' + mi + '">' +
            JwmFormBuilder._labeledText('onroot (botões)', 'rm-onroot-' + mi, 'rootMenus.' + mi + '.onroot', menu.onroot, '12', JwmHelpTexts.rootMenu.onroot) +
            JwmFormBuilder._labeledText('Label', 'rm-label-' + mi, 'rootMenus.' + mi + '.label', menu.label, 'JWM') +
            '<div class="field-group"><label class="field-label">Itens do menu</label>' +
              '<div id="menu-items-' + mi + '"></div>' +
              '<button class="add-item-btn" data-add-menu-item="' + mi + '"><i class="icon icon-plus"></i> Adicionar item</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
      $container.append($card);
      JwmFormBuilder._renderMenuItems(menu.items || [], mi, $container.find('#menu-items-' + mi));
    });

    $container.on('click', '[data-del-menu]', function () {
      var idx = parseInt($(this).data('del-menu'));
      var m = JwmState.get('rootMenus') || [];
      m.splice(idx, 1);
      JwmState.set('rootMenus', m);
      JwmFormBuilder._renderRootMenus(m, $container);
      JwmEvents.emit('state:changed');
    });

    $container.on('click', '[data-add-menu-item]', function () {
      var mi = parseInt($(this).data('add-menu-item'));
      var m = JwmState.get('rootMenus') || [];
      if (!m[mi]) return;
      m[mi].items = m[mi].items || [];
      m[mi].items.push({ id: JwmUtils.uid(), type: 'program', label: 'Novo', icon: '', tooltip: '', command: '' });
      JwmState.set('rootMenus', m);
      JwmFormBuilder._renderMenuItems(m[mi].items, mi, $container.find('#menu-items-' + mi));
      JwmEvents.emit('state:changed');
    });
  },

  _renderMenuItems: function (items, mi, $container) {
    $container.empty();
    var types = [
      { value: 'program', label: 'Program' }, { value: 'menu', label: 'Submenu' },
      { value: 'dynamic', label: 'Dynamic' }, { value: 'separator', label: 'Separator' },
      { value: 'restart', label: 'Restart' }, { value: 'exit', label: 'Exit' }
    ];
    var typeOpts = types.map(function (t) {
      return '<option value="' + t.value + '">' + t.label + '</option>';
    }).join('');

    items.forEach(function (item, ii) {
      var isSep = item.type === 'separator';
      var $row = $(
        '<div class="repeatable-item" style="flex-direction:column;gap:4px;">' +
          '<div style="display:flex;gap:4px;align-items:center;">' +
            '<select class="jwm-select" style="width:90px;flex-shrink:0;" data-menu-item-path="rootMenus.' + mi + '.items.' + ii + '.type">' + typeOpts + '</select>' +
            (isSep ? '' : '<input type="text" class="jwm-input" placeholder="Label" data-menu-item-path="rootMenus.' + mi + '.items.' + ii + '.label" value="' + JwmUtils.escapeHtml(item.label || '') + '">') +
            '<button class="btn-jwm btn-danger btn-sm" data-del-item="' + ii + '" data-del-menu="' + mi + '"><i class="icon icon-trash-2"></i></button>' +
          '</div>' +
          (isSep ? '' :
            '<input type="text" class="jwm-input" placeholder="Command / submenu" data-menu-item-path="rootMenus.' + mi + '.items.' + ii + '.command" value="' + JwmUtils.escapeHtml(item.command || '') + '">'
          ) +
        '</div>'
      );
      $row.find('select').val(item.type);
      $container.append($row);
    });

    $container.on('change input', '[data-menu-item-path]', function () {
      var path = $(this).data('menu-item-path');
      JwmState.set(path, $(this).val());
      JwmEvents.emit('state:changed');
    });

    $container.on('click', '[data-del-item]', function () {
      var ii  = parseInt($(this).data('del-item'));
      var mi2 = parseInt($(this).data('del-menu'));
      var m   = JwmState.get('rootMenus') || [];
      if (m[mi2]) m[mi2].items.splice(ii, 1);
      JwmState.set('rootMenus', m);
      JwmFormBuilder._renderMenuItems(m[mi2].items, mi2, $container);
      JwmEvents.emit('state:changed');
    });
  },

  _renderTrays: function (trays, $container) {
    $container.empty();
    trays.forEach(function (tray, ti) {
      var $card = $(
        '<div class="item-card">' +
          '<div class="item-card-header">' +
            '<span class="item-title">Tray #' + (ti+1) + ' (' + (tray.autohide || 'off') + ', ' + (tray.layout || 'horizontal') + ')</span>' +
            '<div class="item-actions">' +
              '<button class="btn-jwm btn-danger btn-sm" data-del-tray="' + ti + '"><i class="icon icon-trash-2"></i></button>' +
            '</div>' +
          '</div>' +
          '<div class="item-card-body">' +
            '<div class="field-row">' +
              JwmFormBuilder._labeledText('X', 'tr-x-' + ti, 'trays.' + ti + '.x', tray.x, '0', JwmHelpTexts.tray.x) +
              JwmFormBuilder._labeledText('Y', 'tr-y-' + ti, 'trays.' + ti + '.y', tray.y, '-1', JwmHelpTexts.tray.y) +
            '</div>' +
            '<div class="field-row">' +
              JwmFormBuilder._labeledText('Largura', 'tr-w-' + ti, 'trays.' + ti + '.width',  tray.width,  '0', JwmHelpTexts.tray.width) +
              JwmFormBuilder._labeledText('Altura',  'tr-h-' + ti, 'trays.' + ti + '.height', tray.height, '0', JwmHelpTexts.tray.height) +
            '</div>' +
            JwmFormBuilder._select('AutoHide', 'tr-ah-' + ti, 'trays.' + ti + '.autohide', tray.autohide, JwmConstants.AUTOHIDES, JwmHelpTexts.tray.autohide) +
            JwmFormBuilder._select('Layout',   'tr-ly-' + ti, 'trays.' + ti + '.layout',   tray.layout,   JwmConstants.LAYOUTS,   JwmHelpTexts.tray.layout) +
            JwmFormBuilder._select('Layer',    'tr-la-' + ti, 'trays.' + ti + '.layer',    tray.layer,    JwmConstants.LAYERS,    JwmHelpTexts.tray.layer) +
            '<div class="field-group"><label class="field-label">Itens da Tray</label>' +
              '<div id="tray-items-' + ti + '"></div>' +
              '<button class="add-item-btn" data-add-tray-item="' + ti + '"><i class="icon icon-plus"></i> Adicionar item</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
      $container.append($card);
      JwmFormBuilder._renderTrayItems(tray.items || [], ti, $container.find('#tray-items-' + ti));
    });

    $container.on('click', '[data-del-tray]', function () {
      var idx = parseInt($(this).data('del-tray'));
      var t   = JwmState.get('trays') || [];
      t.splice(idx, 1);
      JwmState.set('trays', t);
      JwmFormBuilder._renderTrays(t, $container);
      JwmEvents.emit('state:changed');
    });

    $container.on('click', '[data-add-tray-item]', function () {
      var ti = parseInt($(this).data('add-tray-item'));
      var t  = JwmState.get('trays') || [];
      if (!t[ti]) return;
      t[ti].items = t[ti].items || [];
      t[ti].items.push({ id: JwmUtils.uid(), type: 'traybutton', label: 'Btn', icon: '', popup: '', action: '', buttons: [] });
      JwmState.set('trays', t);
      JwmFormBuilder._renderTrayItems(t[ti].items, ti, $container.find('#tray-items-' + ti));
      JwmEvents.emit('state:changed');
    });
  },

  _renderTrayItems: function (items, ti, $container) {
    $container.empty();
    var types = ['clock','dock','pager','spacer','swallow','tasklist','traybutton'];
    var typeOpts = types.map(function (t) { return '<option value="' + t + '">' + t + '</option>'; }).join('');

    items.forEach(function (item, ii) {
      var $row = $(
        '<div class="repeatable-item" style="flex-direction:column;gap:4px;">' +
          '<div style="display:flex;gap:4px;align-items:center;">' +
            '<select class="jwm-select" style="width:90px;flex-shrink:0;" data-ti-path="trays.' + ti + '.items.' + ii + '.type">' + typeOpts + '</select>' +
            JwmFormBuilder._renderTrayItemExtraInline(item, ti, ii) +
            '<button class="btn-jwm btn-danger btn-sm" data-del-ti="' + ii + '" data-del-ti-tray="' + ti + '"><i class="icon icon-trash-2"></i></button>' +
          '</div>' +
        '</div>'
      );
      $row.find('select').val(item.type);
      $container.append($row);
    });

    $container.on('change input', '[data-ti-path]', function () {
      var path = $(this).data('ti-path');
      JwmState.set(path, $(this).val());
      JwmEvents.emit('state:changed');
    });

    $container.on('click', '[data-del-ti]', function () {
      var ii  = parseInt($(this).data('del-ti'));
      var ti2 = parseInt($(this).data('del-ti-tray'));
      var t   = JwmState.get('trays') || [];
      if (t[ti2]) t[ti2].items.splice(ii, 1);
      JwmState.set('trays', t);
      JwmFormBuilder._renderTrayItems(t[ti2] ? t[ti2].items : [], ti2, $container);
      JwmEvents.emit('state:changed');
    });
  },

  _renderTrayItemExtraInline: function (item, ti, ii) {
    var t = item.type;
    var p = 'trays.' + ti + '.items.' + ii;
    if (t === 'traybutton') return '<input class="jwm-input" placeholder="label" data-ti-path="' + p + '.label" value="' + JwmUtils.escapeHtml(item.label || '') + '" style="width:80px"><input class="jwm-input" placeholder="action" data-ti-path="' + p + '.action" value="' + JwmUtils.escapeHtml(item.action || '') + '" style="flex:1">';
    if (t === 'clock')      return '<input class="jwm-input" placeholder="format" data-ti-path="' + p + '.format" value="' + JwmUtils.escapeHtml(item.format || '%H:%M') + '" style="flex:1">';
    if (t === 'swallow')    return '<input class="jwm-input" placeholder="name" data-ti-path="' + p + '.name" value="' + JwmUtils.escapeHtml(item.name || '') + '" style="flex:1">';
    if (t === 'spacer')     return '<input class="jwm-input" placeholder="width" data-ti-path="' + p + '.width" value="' + JwmUtils.escapeHtml(item.width || '4') + '" style="width:60px">';
    return '<span class="small text-muted" style="flex:1">' + t + '</span>';
  },

  _renderGroups: function (groups, $container) {
    $container.empty();
    groups.forEach(function (grp, gi) {
      var $card = $(
        '<div class="item-card">' +
          '<div class="item-card-header">' +
            '<span class="item-title">Group #' + (gi+1) + '</span>' +
            '<button class="btn-jwm btn-danger btn-sm" data-del-grp="' + gi + '"><i class="icon icon-trash-2"></i></button>' +
          '</div>' +
          '<div class="item-card-body">' +
            '<div class="field-group"><label class="field-label">Name (regex)</label>' +
              '<input type="text" class="jwm-input" data-grp="' + gi + '" data-grp-field="names.0" placeholder=".*terminal.*" value="' + JwmUtils.escapeHtml((grp.names && grp.names[0]) || '') + '">' +
            '</div>' +
            '<div class="field-group"><label class="field-label">Class (regex)</label>' +
              '<input type="text" class="jwm-input" data-grp="' + gi + '" data-grp-field="classes.0" placeholder="XTerm" value="' + JwmUtils.escapeHtml((grp.classes && grp.classes[0]) || '') + '">' +
            '</div>' +
            '<div class="field-group"><label class="field-label">Opções</label>' +
              '<div id="grp-opts-' + gi + '">' + JwmFormBuilder._renderGroupOptions(grp.options || [], gi) + '</div>' +
              '<button class="add-item-btn" data-add-grp-opt="' + gi + '"><i class="icon icon-plus"></i> Opção</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
      $container.append($card);
    });

    $container.on('input change', '[data-grp]', function () {
      var gi    = parseInt($(this).data('grp'));
      var field = $(this).data('grp-field');
      var val   = $(this).val();
      var g     = JwmState.get('groups') || [];
      if (!g[gi]) return;
      var parts = field.split('.');
      if (parts.length === 2) {
        g[gi][parts[0]] = g[gi][parts[0]] || [];
        g[gi][parts[0]][parseInt(parts[1])] = val;
      }
      JwmState.set('groups', g);
      JwmEvents.emit('state:changed');
    });

    $container.on('click', '[data-del-grp]', function () {
      var idx = parseInt($(this).data('del-grp'));
      var g   = JwmState.get('groups') || [];
      g.splice(idx, 1);
      JwmState.set('groups', g);
      JwmFormBuilder._renderGroups(g, $container);
      JwmEvents.emit('state:changed');
    });

    $container.on('click', '[data-add-grp-opt]', function () {
      var gi = parseInt($(this).data('add-grp-opt'));
      var g  = JwmState.get('groups') || [];
      if (!g[gi]) return;
      g[gi].options = g[gi].options || [];
      g[gi].options.push({ id: 'sticky', value: '' });
      JwmState.set('groups', g);
      $container.find('#grp-opts-' + gi).html(JwmFormBuilder._renderGroupOptions(g[gi].options, gi));
      JwmEvents.emit('state:changed');
    });

    $container.on('change', '[data-grp-opt-id]', function () {
      var gi  = parseInt($(this).data('grp'));
      var oi  = parseInt($(this).data('grp-opt-id'));
      var g   = JwmState.get('groups') || [];
      if (g[gi] && g[gi].options[oi]) g[gi].options[oi].id = $(this).val();
      JwmState.set('groups', g);
      JwmEvents.emit('state:changed');
    });
  },

  _renderGroupOptions: function (opts, gi) {
    var knownOpts = JwmConstants.GROUP_OPTIONS.map(function (o) {
      return '<option value="' + o.id + '">' + o.label + '</option>';
    }).join('');
    return opts.map(function (opt, oi) {
      return '<div class="field-row" style="margin-bottom:3px;">' +
        '<select class="jwm-select" data-grp="' + gi + '" data-grp-opt-id="' + oi + '">' + knownOpts + '</select>' +
        '<input class="jwm-input" placeholder="valor" style="width:70px" value="' + JwmUtils.escapeHtml(opt.value || '') + '">' +
      '</div>';
    }).join('') || '<span class="small text-muted">Nenhuma opção</span>';
  },

  _renderKeyBindings: function (kbs, $tbody) {
    $tbody.empty();
    var allActions = JwmConstants.KEY_ACTIONS.map(function (a) { return '<option value="' + a + '">' + a + '</option>'; }).join('');
    kbs.forEach(function (kb, i) {
      var $tr = $(
        '<tr>' +
          '<td><input type="text" class="jwm-input" style="width:50px" data-kb-path="keyBindings.' + i + '.mask" value="' + JwmUtils.escapeHtml(kb.mask || '') + '" placeholder="A"></td>' +
          '<td><input type="text" class="jwm-input" style="width:60px" data-kb-path="keyBindings.' + i + '.key" value="' + JwmUtils.escapeHtml(kb.key || '') + '" placeholder="F4"></td>' +
          '<td><select class="jwm-select" data-kb-path="keyBindings.' + i + '.action">' + allActions + '</select></td>' +
          '<td><button class="btn-jwm btn-danger btn-sm" data-del-kb="' + i + '"><i class="icon icon-trash-2"></i></button></td>' +
        '</tr>'
      );
      $tr.find('select').val(kb.action);
      $tbody.append($tr);
    });
    $tbody.on('input change', '[data-kb-path]', function () {
      JwmState.set($(this).data('kb-path'), $(this).val());
      JwmEvents.emit('state:changed');
    });
    $tbody.on('click', '[data-del-kb]', function () {
      var idx = parseInt($(this).data('del-kb'));
      var k   = JwmState.get('keyBindings') || [];
      k.splice(idx, 1);
      JwmState.set('keyBindings', k);
      JwmFormBuilder._renderKeyBindings(k, $tbody);
      JwmEvents.emit('state:changed');
    });
  },

  _renderMouseBindings: function (mbs, $tbody) {
    $tbody.empty();
    var contexts = JwmConstants.MOUSE_CONTEXTS.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');
    mbs.forEach(function (mb, i) {
      var $tr = $(
        '<tr>' +
          '<td><select class="jwm-select" data-mb-path="mouseBindings.' + i + '.context">' + contexts + '</select></td>' +
          '<td><input type="text" class="jwm-input" style="width:36px" data-mb-path="mouseBindings.' + i + '.button" value="' + JwmUtils.escapeHtml(mb.button || '1') + '"></td>' +
          '<td><input type="text" class="jwm-input" style="width:36px" data-mb-path="mouseBindings.' + i + '.mask" value="' + JwmUtils.escapeHtml(mb.mask || '') + '" placeholder="A"></td>' +
          '<td><input type="text" class="jwm-input" data-mb-path="mouseBindings.' + i + '.action" value="' + JwmUtils.escapeHtml(mb.action || '') + '" placeholder="move"></td>' +
          '<td><button class="btn-jwm btn-danger btn-sm" data-del-mb="' + i + '"><i class="icon icon-trash-2"></i></button></td>' +
        '</tr>'
      );
      $tr.find('select').val(mb.context);
      $tbody.append($tr);
    });
    $tbody.on('input change', '[data-mb-path]', function () {
      JwmState.set($(this).data('mb-path'), $(this).val());
      JwmEvents.emit('state:changed');
    });
    $tbody.on('click', '[data-del-mb]', function () {
      var idx = parseInt($(this).data('del-mb'));
      var m   = JwmState.get('mouseBindings') || [];
      m.splice(idx, 1);
      JwmState.set('mouseBindings', m);
      JwmFormBuilder._renderMouseBindings(m, $tbody);
      JwmEvents.emit('state:changed');
    });
  },

  _updateListItem: function ($el) {
    var path  = $el.data('list');
    var idx   = parseInt($el.data('idx'));
    var field = $el.data('field');
    var val   = $el.val();
    var arr   = JwmState.get(path);
    if (!arr) return;
    if (typeof arr[idx] === 'object') arr[idx][field] = val;
    else arr[idx] = val;
    JwmState.set(path, arr);
    JwmEvents.emit('state:changed');
  }
};

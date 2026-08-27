/* xml-parser.js — Converts XML text into application state */

'use strict';

var JwmXmlParser = {

  parse: function (xmlText) {
    var parser = new DOMParser();
    var doc = parser.parseFromString(xmlText, 'application/xml');
    var errors = doc.getElementsByTagName('parsererror');
    if (errors.length > 0) {
      return { ok: false, error: errors[0].textContent.split('\n')[0] };
    }
    var root = doc.documentElement;
    if (root.tagName !== 'JWM') {
      return { ok: false, error: 'Root element must be <JWM>.' };
    }

    var state = {};

    // General
    state.general = {
      includeComment: true,
      additionalXml: ''
    };

    // Root Menus
    state.rootMenus = [];
    Array.from(root.children).forEach(function (el) {
      if (el.tagName === 'RootMenu') {
        state.rootMenus.push(JwmXmlParser._parseRootMenu(el));
      }
    });

    // Includes
    state.includes = [];
    Array.from(root.querySelectorAll(':scope > Include')).forEach(function (el) {
      state.includes.push({ id: JwmUtils.uid(), path: el.textContent.trim() });
    });

    // Trays
    state.trays = [];
    Array.from(root.querySelectorAll(':scope > Tray')).forEach(function (el) {
      state.trays.push(JwmXmlParser._parseTray(el));
    });

    // Window Style
    var wsEl = root.querySelector(':scope > WindowStyle');
    if (wsEl) state.windowStyle = JwmXmlParser._parseWindowStyle(wsEl);

    // Tray Style
    var tsEl = root.querySelector(':scope > TrayStyle');
    if (tsEl) state.trayStyle = JwmXmlParser._parseStyleBlock(tsEl, ['decorations']);

    // TaskList Style
    var tlsEl = root.querySelector(':scope > TaskListStyle');
    if (tlsEl) state.taskListStyle = JwmXmlParser._parseTaskListStyle(tlsEl);

    // TrayButton Style
    var tbsEl = root.querySelector(':scope > TrayButtonStyle');
    if (tbsEl) state.trayButtonStyle = JwmXmlParser._parseStyleBlock(tbsEl, []);

    // Clock Style
    var csEl = root.querySelector(':scope > ClockStyle');
    if (csEl) state.clockStyle = JwmXmlParser._parseClockStyle(csEl);

    // Pager Style
    var psEl = root.querySelector(':scope > PagerStyle');
    if (psEl) state.pagerStyle = JwmXmlParser._parsePagerStyle(psEl);

    // Menu Style
    var msEl = root.querySelector(':scope > MenuStyle');
    if (msEl) state.menuStyle = JwmXmlParser._parseStyleBlock(msEl, ['decorations']);

    // Popup Style
    var popEl = root.querySelector(':scope > PopupStyle');
    if (popEl) state.popupStyle = JwmXmlParser._parsePopupStyle(popEl);

    // Icon paths
    state.iconPaths = [];
    Array.from(root.querySelectorAll(':scope > IconPath')).forEach(function (el) {
      state.iconPaths.push(el.textContent.trim());
    });

    // Icon buttons
    state.iconButtons = {};
    var ibMap = { ButtonClose:'buttonClose', ButtonMax:'buttonMax', ButtonMaxActive:'buttonMaxActive',
                  ButtonMenu:'buttonMenu', ButtonMin:'buttonMin', DefaultIcon:'defaultIcon' };
    Object.keys(ibMap).forEach(function (tag) {
      var el = root.querySelector(':scope > ' + tag);
      if (el) state.iconButtons[ibMap[tag]] = el.textContent.trim();
    });

    // Desktops
    var dEl = root.querySelector(':scope > Desktops');
    if (dEl) state.desktops = JwmXmlParser._parseDesktops(dEl);

    // Other settings
    state.other = JwmXmlParser._parseOtherSettings(root);

    // Groups
    state.groups = [];
    Array.from(root.querySelectorAll(':scope > Group')).forEach(function (el) {
      state.groups.push(JwmXmlParser._parseGroup(el));
    });

    // Key bindings
    state.keyBindings = [];
    Array.from(root.querySelectorAll(':scope > Key')).forEach(function (el) {
      state.keyBindings.push({
        id:      JwmUtils.uid(),
        mask:    el.getAttribute('mask') || '',
        key:     el.getAttribute('key') || '',
        keycode: el.getAttribute('keycode') || '',
        action:  el.textContent.trim()
      });
    });

    // Mouse bindings
    state.mouseBindings = [];
    Array.from(root.querySelectorAll(':scope > Mouse')).forEach(function (el) {
      state.mouseBindings.push({
        id:      JwmUtils.uid(),
        context: el.getAttribute('context') || '',
        button:  el.getAttribute('button') || '',
        mask:    el.getAttribute('mask') || '',
        action:  el.textContent.trim()
      });
    });

    return { ok: true, state: state };
  },

  _parseRootMenu: function (el) {
    return {
      id:      JwmUtils.uid(),
      onroot:  el.getAttribute('onroot') || '12',
      label:   el.getAttribute('label') || 'JWM',
      labeled: el.getAttribute('labeled') || 'false',
      height:  el.getAttribute('height') || '',
      dynamic: el.getAttribute('dynamic') || '',
      items:   JwmXmlParser._parseMenuItems(el)
    };
  },

  _parseMenuItems: function (parent) {
    var items = [];
    Array.from(parent.children).forEach(function (el) {
      var tag = el.tagName;
      if (tag === 'Separator') {
        items.push({ id: JwmUtils.uid(), type: 'separator' });
      } else if (tag === 'Program') {
        items.push({ id: JwmUtils.uid(), type: 'program',
          label: el.getAttribute('label') || '', icon: el.getAttribute('icon') || '',
          tooltip: el.getAttribute('tooltip') || '', command: el.textContent.trim() });
      } else if (tag === 'Menu') {
        items.push({ id: JwmUtils.uid(), type: 'menu',
          label: el.getAttribute('label') || '', icon: el.getAttribute('icon') || '',
          tooltip: el.getAttribute('tooltip') || '', height: el.getAttribute('height') || '',
          labeled: el.getAttribute('labeled') || '',
          items: JwmXmlParser._parseMenuItems(el) });
      } else if (tag === 'Dynamic') {
        items.push({ id: JwmUtils.uid(), type: 'dynamic',
          label: el.getAttribute('label') || '', icon: el.getAttribute('icon') || '',
          tooltip: el.getAttribute('tooltip') || '', command: el.textContent.trim() });
      } else if (tag === 'Restart') {
        items.push({ id: JwmUtils.uid(), type: 'restart', label: el.getAttribute('label') || 'Restart',
          icon: el.getAttribute('icon') || '', tooltip: el.getAttribute('tooltip') || '' });
      } else if (tag === 'Exit') {
        items.push({ id: JwmUtils.uid(), type: 'exit', label: el.getAttribute('label') || 'Exit',
          icon: el.getAttribute('icon') || '', tooltip: el.getAttribute('tooltip') || '',
          confirm: el.getAttribute('confirm') || 'true', command: el.textContent.trim() });
      } else {
        var simpleMap = { Stick:'stick', Maximize:'maximize', Minimize:'minimize', Shade:'shade',
          Move:'move', Resize:'resize', Kill:'kill', Close:'close', Desktops:'desktops', SendTo:'sendto' };
        if (simpleMap[tag]) {
          items.push({ id: JwmUtils.uid(), type: simpleMap[tag],
            label: el.getAttribute('label') || '', icon: el.getAttribute('icon') || '',
            tooltip: el.getAttribute('tooltip') || '', command: el.textContent.trim() });
        }
      }
    });
    return items;
  },

  _parseTray: function (el) {
    var items = [];
    Array.from(el.children).forEach(function (child) {
      var tag = child.tagName;
      if (tag === 'Clock') {
        var btns = [];
        Array.from(child.querySelectorAll('Button')).forEach(function (b) {
          btns.push({ mask: b.getAttribute('mask') || '123', action: b.textContent.trim() });
        });
        items.push({ id: JwmUtils.uid(), type: 'clock',
          format: child.getAttribute('format') || '%I:%M %p', zone: child.getAttribute('zone') || '',
          width: child.getAttribute('width') || '', height: child.getAttribute('height') || '',
          buttons: btns });
      } else if (tag === 'Dock') {
        items.push({ id: JwmUtils.uid(), type: 'dock',
          spacing: child.getAttribute('spacing') || '0', width: child.getAttribute('width') || '0' });
      } else if (tag === 'Pager') {
        items.push({ id: JwmUtils.uid(), type: 'pager', labeled: child.getAttribute('labeled') || 'false' });
      } else if (tag === 'Spacer') {
        items.push({ id: JwmUtils.uid(), type: 'spacer',
          width: child.getAttribute('width') || '0', height: child.getAttribute('height') || '0' });
      } else if (tag === 'Swallow') {
        items.push({ id: JwmUtils.uid(), type: 'swallow',
          name: child.getAttribute('name') || '', width: child.getAttribute('width') || '0',
          height: child.getAttribute('height') || '0', command: child.textContent.trim() });
      } else if (tag === 'TaskList') {
        items.push({ id: JwmUtils.uid(), type: 'tasklist',
          maxwidth: child.getAttribute('maxwidth') || '', labeled: child.getAttribute('labeled') || 'true',
          height: child.getAttribute('height') || '' });
      } else if (tag === 'TrayButton') {
        var tbtns = [];
        Array.from(child.querySelectorAll('Button')).forEach(function (b) {
          tbtns.push({ mask: b.getAttribute('mask') || '123', action: b.textContent.trim() });
        });
        var tbAction = tbtns.length ? '' : child.textContent.trim();
        items.push({ id: JwmUtils.uid(), type: 'traybutton',
          label: child.getAttribute('label') || '', icon: child.getAttribute('icon') || '',
          popup: child.getAttribute('popup') || '', action: tbAction, buttons: tbtns });
      }
    });
    return {
      id: JwmUtils.uid(),
      x: el.getAttribute('x') || '', y: el.getAttribute('y') || '',
      width: el.getAttribute('width') || '0', height: el.getAttribute('height') || '0',
      autohide: el.getAttribute('autohide') || 'off', layout: el.getAttribute('layout') || 'horizontal',
      layer: el.getAttribute('layer') || 'above', halign: el.getAttribute('halign') || 'fixed',
      valign: el.getAttribute('valign') || 'fixed', screen: el.getAttribute('screen') || '0',
      delay: el.getAttribute('delay') || '', items: items
    };
  },

  _parseWindowStyle: function (el) {
    var ws = {
      decorations: el.getAttribute('decorations') || 'motif',
      showclient: el.getAttribute('showclient') || 'false',
      delimiters: el.getAttribute('delimiters') || '()',
      font: '', width: '', height: '', corner: '',
      foreground: '', background: '', opacity: '', outline: '',
      active: { foreground: '', background: '', opacity: '', outline: '' }
    };
    var g = function (tag) { var e = el.querySelector(':scope > ' + tag); return e ? e.textContent.trim() : ''; };
    ws.font = g('Font'); ws.width = g('Width'); ws.height = g('Height'); ws.corner = g('Corner');
    ws.foreground = g('Foreground'); ws.background = g('Background'); ws.opacity = g('Opacity'); ws.outline = g('Outline');
    var aEl = el.querySelector(':scope > Active');
    if (aEl) {
      var ag = function (tag) { var e = aEl.querySelector(':scope > ' + tag); return e ? e.textContent.trim() : ''; };
      ws.active = { foreground: ag('Foreground'), background: ag('Background'), opacity: ag('Opacity'), outline: ag('Outline') };
    }
    return ws;
  },

  _parseStyleBlock: function (el, attrKeys) {
    var style = {};
    attrKeys.forEach(function (k) { style[k] = el.getAttribute(k) || ''; });
    var g = function (tag) { var e = el.querySelector(':scope > ' + tag); return e ? e.textContent.trim() : ''; };
    style.font = g('Font'); style.foreground = g('Foreground'); style.background = g('Background');
    style.outline = g('Outline'); style.opacity = g('Opacity');
    var aEl = el.querySelector(':scope > Active');
    if (aEl) {
      var ag = function (tag) { var e = aEl.querySelector(':scope > ' + tag); return e ? e.textContent.trim() : ''; };
      style.active = { foreground: ag('Foreground'), background: ag('Background'), outline: ag('Outline') };
    }
    return style;
  },

  _parseTaskListStyle: function (el) {
    var style = JwmXmlParser._parseStyleBlock(el, ['decorations', 'group', 'list', 'showkill']);
    var minEl = el.querySelector(':scope > Minimized');
    if (minEl) {
      var mg = function (tag) { var e = minEl.querySelector(':scope > ' + tag); return e ? e.textContent.trim() : ''; };
      style.minimized = { foreground: mg('Foreground'), background: mg('Background'), outline: mg('Outline') };
    }
    return style;
  },

  _parseClockStyle: function (el) {
    var g = function (tag) { var e = el.querySelector(':scope > ' + tag); return e ? e.textContent.trim() : ''; };
    return { font: g('Font'), foreground: g('Foreground'), background: g('Background') };
  },

  _parsePagerStyle: function (el) {
    var g = function (tag) { var e = el.querySelector(':scope > ' + tag); return e ? e.textContent.trim() : ''; };
    var style = { font: g('Font'), foreground: g('Foreground'), background: g('Background'),
                  outline: g('Outline'), text: g('Text') };
    var aEl = el.querySelector(':scope > Active');
    if (aEl) {
      var ag = function (tag) { var e = aEl.querySelector(':scope > ' + tag); return e ? e.textContent.trim() : ''; };
      style.active = { foreground: ag('Foreground'), background: ag('Background') };
    }
    return style;
  },

  _parsePopupStyle: function (el) {
    var g = function (tag) { var e = el.querySelector(':scope > ' + tag); return e ? e.textContent.trim() : ''; };
    var enabled = el.getAttribute('enabled') || 'true';
    var opts = { all: false, button: false, clock: false, menu: false, pager: false, task: false };
    if (enabled === 'true') { opts.all = true; }
    else if (enabled !== 'false') {
      enabled.split(',').forEach(function (v) { v = v.trim(); if (opts.hasOwnProperty(v)) opts[v] = true; });
    }
    return { font: g('Font'), outline: g('Outline'), foreground: g('Foreground'), background: g('Background'),
             delay: el.getAttribute('delay') || '600', enabledOptions: opts };
  },

  _parseDesktops: function (el) {
    var ds = { width: el.getAttribute('width') || '4', height: el.getAttribute('height') || '1',
               desktops: [] };
    var bgEl = el.querySelector(':scope > Background');
    if (bgEl) ds.background = { type: bgEl.getAttribute('type') || 'solid', value: bgEl.textContent.trim() };
    Array.from(el.querySelectorAll(':scope > Desktop')).forEach(function (d) {
      var item = { id: JwmUtils.uid(), name: d.getAttribute('name') || '' };
      var dbg = d.querySelector(':scope > Background');
      if (dbg) item.background = { type: dbg.getAttribute('type') || 'solid', value: dbg.textContent.trim() };
      ds.desktops.push(item);
    });
    return ds;
  },

  _parseOtherSettings: function (root) {
    var g = function (tag) { var e = root.querySelector(':scope > ' + tag); return e ? e.textContent.trim() : ''; };
    var other = {
      doubleClickSpeed: g('DoubleClickSpeed'),
      doubleClickDelta: g('DoubleClickDelta'),
      focusModel: g('FocusModel'),
      startupCommand: g('StartupCommand'),
      restartCommand: g('RestartCommand'),
      shutdownCommand: g('ShutdownCommand')
    };
    var smEl = root.querySelector(':scope > SnapMode');
    if (smEl) other.snapMode = { value: smEl.textContent.trim(), distance: smEl.getAttribute('distance') || '' };
    var mmEl = root.querySelector(':scope > MoveMode');
    if (mmEl) other.moveMode = { value: mmEl.textContent.trim(), mask: mmEl.getAttribute('mask') || 'A',
      coordinates: mmEl.getAttribute('coordinates') || 'screen', delay: mmEl.getAttribute('delay') || '1000' };
    var rmEl = root.querySelector(':scope > ResizeMode');
    if (rmEl) other.resizeMode = { value: rmEl.textContent.trim(), coordinates: rmEl.getAttribute('coordinates') || 'screen' };
    return other;
  },

  _parseGroup: function (el) {
    var names = [], classes = [], options = [];
    Array.from(el.children).forEach(function (child) {
      if (child.tagName === 'Name')   names.push(child.textContent.trim());
      if (child.tagName === 'Class')  classes.push(child.textContent.trim());
      if (child.tagName === 'Option') {
        var text = child.textContent.trim();
        var colonIdx = text.indexOf(':');
        if (colonIdx === -1) options.push({ id: text, value: '' });
        else options.push({ id: text.slice(0, colonIdx), value: text.slice(colonIdx + 1) });
      }
    });
    return { id: JwmUtils.uid(), names: names, classes: classes, options: options };
  }
};

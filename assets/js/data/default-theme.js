/* default-theme.js — Default JWM configuration state */

'use strict';

var JwmDefaultTheme = {

  get: function () {
    return {
      general: {
        includeComment: true,
        additionalXml: ''
      },

      includes: [],

      rootMenus: [
        {
          id: '_rm1',
          onroot: '12',
          label: 'JWM',
          labeled: 'false',
          height: '',
          dynamic: '',
          items: [
            { id: '_mi1', type: 'program', label: 'Terminal', icon: 'utilities-terminal', tooltip: '', command: 'xterm' },
            {
              id: '_mi2', type: 'menu', label: 'Applications', icon: 'folder', tooltip: '', height: '', labeled: '',
              items: [
                { id: '_mi3', type: 'program', label: 'Browser', icon: 'web-browser', tooltip: '', command: 'firefox' },
                { id: '_mi4', type: 'program', label: 'Text Editor', icon: 'text-editor', tooltip: '', command: 'xedit' },
                { id: '_mi5', type: 'program', label: 'File Manager', icon: 'system-file-manager', tooltip: '', command: 'pcmanfm' }
              ]
            },
            {
              id: '_mi6', type: 'menu', label: 'Utilities', icon: 'applications-utilities', tooltip: '', height: '', labeled: '',
              items: [
                { id: '_mi7', type: 'program', label: 'Calculator', icon: 'accessories-calculator', tooltip: '', command: 'xcalc' },
                { id: '_mi8', type: 'program', label: 'Screenshot', icon: 'applets-screenshooter', tooltip: '', command: 'scrot' }
              ]
            },
            { id: '_mi9', type: 'separator' },
            { id: '_mi10', type: 'restart', label: 'Restart', icon: '', tooltip: '', command: '' },
            { id: '_mi11', type: 'exit', label: 'Exit', icon: '', tooltip: '', confirm: 'true', command: '' }
          ]
        }
      ],

      trays: [
        {
          id: '_t1',
          x: '0', y: '-1',
          width: '0', height: '0',
          autohide: 'off',
          layout: 'horizontal',
          layer: 'above',
          halign: 'fixed', valign: 'fixed',
          screen: '0', delay: '',
          items: [
            { id: '_ti1', type: 'traybutton', label: 'JWM', icon: '', popup: '', action: 'root:1', buttons: [] },
            { id: '_ti2', type: 'spacer', width: '2', height: '0' },
            { id: '_ti3', type: 'traybutton', label: '\u25a1', icon: '', popup: 'Show Desktop', action: 'showdesktop', buttons: [] },
            { id: '_ti4', type: 'spacer', width: '2', height: '0' },
            { id: '_ti5', type: 'pager', labeled: 'true' },
            { id: '_ti6', type: 'tasklist', maxwidth: '256', labeled: 'true', height: '' },
            { id: '_ti7', type: 'swallow', name: 'xclock', width: '40', height: '0', command: 'xclock -analog -update 1' },
            { id: '_ti8', type: 'dock', spacing: '2', width: '0' },
            { id: '_ti9', type: 'clock', format: '%H:%M', zone: '', width: '', height: '',
              buttons: [{ mask: '123', action: 'exec:xclock' }] }
          ]
        }
      ],

      windowStyle: {
        decorations: 'motif',
        showclient: 'false',
        delimiters: '()',
        font: 'Sans-12:bold',
        width: '4',
        height: '22',
        corner: '0',
        foreground: '#FFFFFF',
        background: '#555555',
        opacity: '1.0',
        outline: '#000000',
        active: {
          foreground: '#FFFFFF',
          background: '#0077CC',
          opacity: '1.0',
          outline: '#004488'
        }
      },

      trayStyle: {
        decorations: 'motif',
        font: 'Sans-12',
        background: '#333333',
        foreground: '#FFFFFF',
        outline: '#111111',
        opacity: '1.0',
        active: {
          background: '#0077CC',
          foreground: '#FFFFFF',
          outline: '#004488'
        }
      },

      taskListStyle: {
        decorations: '',
        group: 'false',
        list: 'desktop',
        showkill: 'true',
        font: 'Sans-12',
        foreground: '#FFFFFF',
        background: '#333333',
        outline: '#111111',
        active: {
          foreground: '#FFFFFF',
          background: '#555555',
          outline: '#0077CC'
        },
        minimized: {
          foreground: '#888888',
          background: '#222222',
          outline: '#444444'
        }
      },

      trayButtonStyle: {
        font: 'Sans-12',
        foreground: '#FFFFFF',
        background: '#333333',
        outline: '#111111',
        active: {
          foreground: '#FFFFFF',
          background: '#0077CC',
          outline: '#004488'
        }
      },

      clockStyle: {
        font: 'Sans-12',
        foreground: '#FFFFFF',
        background: '#2a2a2a'
      },

      pagerStyle: {
        outline: '#111111',
        foreground: '#555555',
        background: '#333333',
        text: '#FFFFFF',
        font: 'Sans-10',
        active: {
          foreground: '#0077CC',
          background: '#004488'
        }
      },

      menuStyle: {
        decorations: 'motif',
        font: 'Sans-12',
        foreground: '#FFFFFF',
        background: '#333333',
        outline: '#111111',
        opacity: '1.0',
        active: {
          foreground: '#FFFFFF',
          background: '#0077CC'
        }
      },

      popupStyle: {
        delay: '600',
        font: 'Sans-12',
        outline: '#111111',
        foreground: '#000000',
        background: '#CCCCCC',
        enabledOptions: { all: true, button: false, clock: false, menu: false, pager: false, task: false }
      },

      iconPaths: ['/usr/local/share/jwm', '/usr/share/pixmaps'],

      iconButtons: {
        buttonClose: '', buttonMax: '', buttonMaxActive: '',
        buttonMenu: '', buttonMin: '', defaultIcon: ''
      },

      desktops: {
        width: '4',
        height: '1',
        background: { type: 'solid', value: '#111111' },
        desktops: [
          { id: '_d1', name: 'Main' },
          { id: '_d2', name: 'Web' },
          { id: '_d3', name: 'Code' },
          { id: '_d4', name: 'Files' }
        ]
      },

      other: {
        doubleClickSpeed: '400',
        doubleClickDelta: '2',
        focusModel: 'sloppy',
        snapMode: { value: 'border', distance: '10' },
        moveMode: { value: 'opaque', mask: 'A', coordinates: 'screen', delay: '1000' },
        resizeMode: { value: 'opaque', coordinates: 'screen' },
        startupCommand: '',
        restartCommand: '',
        shutdownCommand: ''
      },

      groups: [],

      keyBindings: [
        { id: '_k1', mask: '',  key: 'Up',    keycode: '', action: 'up' },
        { id: '_k2', mask: '',  key: 'Down',  keycode: '', action: 'down' },
        { id: '_k3', mask: '',  key: 'Right', keycode: '', action: 'right' },
        { id: '_k4', mask: '',  key: 'Left',  keycode: '', action: 'left' },
        { id: '_k5', mask: 'A', key: 'Tab',   keycode: '', action: 'nextstacked' },
        { id: '_k6', mask: 'A', key: 'F4',    keycode: '', action: 'close' },
        { id: '_k7', mask: 'A', key: 'F1',    keycode: '', action: 'root:1' }
      ],

      mouseBindings: [
        { id: '_mb1', context: 'root',   button: '4',  mask: '', action: 'ldesktop' },
        { id: '_mb2', context: 'root',   button: '5',  mask: '', action: 'rdesktop' },
        { id: '_mb3', context: 'title',  button: '1',  mask: '', action: 'move' },
        { id: '_mb4', context: 'border', button: '1',  mask: '', action: 'resize' },
        { id: '_mb5', context: 'close',  button: '-1', mask: '', action: 'close' }
      ]
    };
  }
};

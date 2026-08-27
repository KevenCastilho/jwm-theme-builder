/* constants.js — Application-wide constants */

'use strict';

var JwmConstants = {

  VERSION: '1.0.0',
  APP_NAME: 'JWM Theme Builder',
  FILE_NAME: '.jwmrc',
  FILE_NAME_ALT: 'jwm-theme.jwmrc',
  FILE_MIME: 'application/xml',

  SYNC_DEBOUNCE_MS: 180,
  EDITOR_DEBOUNCE_MS: 350,
  TOAST_DURATION_MS: 3000,

  FOCUS_MODELS: ['click', 'clicktitle', 'sloppy', 'sloppytitle'],
  MOVE_MODES:   ['opaque', 'outline'],
  RESIZE_MODES: ['opaque', 'outline'],
  SNAP_MODES:   ['none', 'screen', 'border'],
  DECORATIONS:  ['flat', 'motif'],
  LAYERS:       ['below', 'normal', 'above'],
  AUTOHIDES:    ['off', 'left', 'right', 'top', 'bottom'],
  LAYOUTS:      ['horizontal', 'vertical'],
  HALIGNS:      ['fixed', 'left', 'center', 'right'],
  VALIGNS:      ['fixed', 'top', 'center', 'bottom'],
  BG_TYPES:     ['solid', 'gradient', 'image', 'scale', 'tile', 'command'],
  GROUP_LAYERS: ['below', 'normal', 'above'],

  MOVE_COORDS:   ['off', 'corner', 'window', 'screen'],
  RESIZE_COORDS: ['off', 'corner', 'window', 'screen'],

  KEY_ACTIONS: [
    'up','down','right','left','escape','select',
    'next','nextstacked','prev','prevstacked',
    'close','fullscreen','minimize','maximize',
    'maxv','maxh','maxtop','maxbottom','maxleft','maxright',
    'restore','shade','move','resize','root:n','window',
    'desktop#','rdesktop','ldesktop','udesktop','ddesktop',
    'sendl','sendr','sendu','sendd','exec:command',
    'restart','exit','showtray'
  ],

  MOUSE_CONTEXTS: ['border','close','icon','maximize','minimize','root','title'],

  MOUSE_ACTIONS: [
    'up','down','right','left','escape','select',
    'next','nextstacked','prev','prevstacked',
    'close','fullscreen','minimize','maximize',
    'maxv','maxh','maxtop','maxbottom','maxleft','maxright',
    'restore','shade','move','resize','root:n','window',
    'desktop#','rdesktop','ldesktop','udesktop','ddesktop',
    'sendl','sendr','sendu','sendd','exec:command',
    'restart','exit','showtray'
  ],

  GROUP_OPTIONS: [
    { id: 'aerosnap',    param: false,   label: 'AeroSnap' },
    { id: 'border',      param: false,   label: 'Border' },
    { id: 'centered',    param: false,   label: 'Centered' },
    { id: 'constrain',   param: false,   label: 'Constrain' },
    { id: 'desktop',     param: 'number',label: 'Desktop #' },
    { id: 'drag',        param: false,   label: 'Drag' },
    { id: 'fixed',       param: false,   label: 'Fixed' },
    { id: 'height',      param: 'number',label: 'Height (px)' },
    { id: 'hmax',        param: false,   label: 'HMax' },
    { id: 'icon',        param: 'text',  label: 'Icon' },
    { id: 'iignore',     param: false,   label: 'IIgnore' },
    { id: 'layer',       param: 'layer', label: 'Layer' },
    { id: 'maximized',   param: false,   label: 'Maximized' },
    { id: 'minimized',   param: false,   label: 'Minimized' },
    { id: 'noborder',    param: false,   label: 'No Border' },
    { id: 'noclose',     param: false,   label: 'No Close Button' },
    { id: 'nodrag',      param: false,   label: 'No Mod1+Drag' },
    { id: 'nofocus',     param: false,   label: 'No Focus' },
    { id: 'nofullscreen',param: false,   label: 'No Fullscreen' },
    { id: 'nolist',      param: false,   label: 'No Task List' },
    { id: 'nomax',       param: false,   label: 'No Maximize' },
    { id: 'nomin',       param: false,   label: 'No Minimize' },
    { id: 'nomove',      param: false,   label: 'No Move' },
    { id: 'nopager',     param: false,   label: 'No Pager' },
    { id: 'noresize',    param: false,   label: 'No Resize' },
    { id: 'noshade',     param: false,   label: 'No Shade' },
    { id: 'notitle',     param: false,   label: 'No Title Bar' },
    { id: 'noturgent',   param: false,   label: 'No Urgent' },
    { id: 'opacity',     param: 'float', label: 'Opacity (0.0–1.0)' },
    { id: 'pignore',     param: false,   label: 'PIgnore' },
    { id: 'shaded',      param: false,   label: 'Shaded' },
    { id: 'sticky',      param: false,   label: 'Sticky' },
    { id: 'tiled',       param: false,   label: 'Tiled' },
    { id: 'title',       param: false,   label: 'Title Bar' },
    { id: 'vmax',        param: false,   label: 'VMax' },
    { id: 'width',       param: 'number',label: 'Width (px)' },
    { id: 'x',           param: 'number',label: 'X Position' },
    { id: 'y',           param: 'number',label: 'Y Position' }
  ],

  FONT_PRESETS: [
    'Sans-12', 'Sans-12:bold', 'Sans-11', 'Sans-10',
    'Monospace-10', 'Monospace-11', 'Monospace-12',
    'Serif-11', 'Serif-12',
    'DejaVu Sans-10', 'DejaVu Sans-12',
    'Liberation Sans-11', 'Liberation Mono-10'
  ],

  CLOCK_FORMATS: [
    { label: '12h: 2:30 PM',   fmt: '%I:%M %p' },
    { label: '24h: 14:30',     fmt: '%H:%M' },
    { label: '24h+sec: 14:30:45', fmt: '%H:%M:%S' },
    { label: 'Date+time',      fmt: '%a %b %d %H:%M' },
    { label: 'Date only',      fmt: '%Y-%m-%d' }
  ],

  COMMON_KEYS: [
    'Escape','Return','Tab','space','BackSpace','Delete',
    'F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12',
    'Up','Down','Left','Right',
    'Home','End','Prior','Next',
    'a','b','c','d','e','f','g','h','i','j','k','l','m',
    'n','o','p','q','r','s','t','u','v','w','x','y','z',
    '1','2','3','4','5','6','7','8','9','0',
    'minus','equal','bracketleft','bracketright',
    'semicolon','apostrophe','comma','period','slash',
    '#','grave','Print','Scroll_Lock','Pause'
  ]
};

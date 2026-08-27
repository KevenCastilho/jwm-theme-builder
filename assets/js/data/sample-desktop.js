/* sample-desktop.js — Sample window/app data for the preview simulation */

'use strict';

var JwmSampleDesktop = {

  windows: [
    {
      id: 'win-terminal',
      title: 'Terminal — xterm',
      x: 40, y: 50, w: 280, h: 160,
      state: 'active',
      bodyBg: '#0d0d0d',
      bodyContent: '<span style="color:#0f0;font-family:monospace;font-size:10px">user@host:~$ █</span>'
    },
    {
      id: 'win-browser',
      title: 'Firefox — JWM',
      x: 180, y: 90, w: 260, h: 150,
      state: 'inactive',
      bodyBg: '#ffffff',
      bodyContent: '<span style="color:#555;font-size:10px">🌐 Browser window</span>'
    },
    {
      id: 'win-editor',
      title: 'xedit — readme.txt',
      x: 100, y: 180, w: 220, h: 120,
      state: 'shaded',
      bodyBg: '#f5f5dc',
      bodyContent: ''
    }
  ],

  taskListItems: [
    { id: 'task-terminal', title: 'xterm',   state: 'active' },
    { id: 'task-browser',  title: 'Firefox', state: 'inactive' },
    { id: 'task-editor',   title: 'xedit',   state: 'minimized' }
  ],

  dockIcons: [
    { color: '#4488cc', label: 'Net' },
    { color: '#44cc44', label: 'Vol' },
    { color: '#cc4444', label: 'Bat' }
  ],

  desktopNames: ['Main', 'Web', 'Code', 'Files'],
  activeDesktop: 0,

  popupText: 'Firefox — Web Browser',
  popupTarget: 'task-browser'
};

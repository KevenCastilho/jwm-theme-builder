/* jwm-schema.js — Field schema: types, defaults, limits, XML tags, help text refs */

'use strict';

var JwmSchema = {

  accordions: [
    {
      id: 'acc-general',
      label: 'Estrutura geral do arquivo',
      icon: 'icon-terminal',
      keywords: 'general file include xml comment header',
      sections: ['general', 'includes']
    },
    {
      id: 'acc-rootmenus',
      label: 'Root Menus',
      icon: 'icon-menu',
      keywords: 'root menu program restart exit separator submenu dynamic',
      sections: ['rootMenus']
    },
    {
      id: 'acc-trays',
      label: 'Trays e itens da barra',
      icon: 'icon-layout',
      keywords: 'tray bar clock dock pager tasklist traybutton swallow spacer',
      sections: ['trays']
    },
    {
      id: 'acc-windows',
      label: 'Janelas — WindowStyle',
      icon: 'icon-monitor',
      keywords: 'window style border title decoration corner opacity foreground background',
      sections: ['windowStyle', 'iconButtons']
    },
    {
      id: 'acc-traystyles',
      label: 'Tray, botões e task list',
      icon: 'icon-layers',
      keywords: 'tray style button tasklist active minimized font color',
      sections: ['trayStyle', 'trayButtonStyle', 'taskListStyle']
    },
    {
      id: 'acc-menustyles',
      label: 'Menus e popups',
      icon: 'icon-menu',
      keywords: 'menu style popup tooltip font color active opacity',
      sections: ['menuStyle', 'popupStyle']
    },
    {
      id: 'acc-pager',
      label: 'Pager e desktops',
      icon: 'icon-layout',
      keywords: 'pager desktop virtual background wallpaper gradient solid',
      sections: ['pagerStyle', 'desktops']
    },
    {
      id: 'acc-fonts',
      label: 'Fontes',
      icon: 'icon-type',
      keywords: 'font family size bold italic sans serif mono local',
      sections: ['fonts']
    },
    {
      id: 'acc-colors',
      label: 'Cores e gradientes',
      icon: 'icon-palette',
      keywords: 'color colour gradient hex rgb x11 foreground background outline',
      sections: ['colors']
    },
    {
      id: 'acc-groups',
      label: 'Grupos de programas',
      icon: 'icon-layers',
      keywords: 'group class name option sticky maximized minimized opacity border notitle',
      sections: ['groups']
    },
    {
      id: 'acc-keybindings',
      label: 'Atalhos de teclado',
      icon: 'icon-keyboard',
      keywords: 'key binding shortcut mask alt control shift action',
      sections: ['keyBindings']
    },
    {
      id: 'acc-mousebindings',
      label: 'Atalhos de mouse',
      icon: 'icon-mouse-pointer',
      keywords: 'mouse button context binding click action border title',
      sections: ['mouseBindings']
    },
    {
      id: 'acc-behavior',
      label: 'Comportamento avançado',
      icon: 'icon-settings',
      keywords: 'focus sloppy click snap move resize double click delta speed coordinates',
      sections: ['other']
    },
    {
      id: 'acc-lifecycle',
      label: 'Comandos de ciclo de vida',
      icon: 'icon-terminal',
      keywords: 'startup shutdown restart command execute lifecycle',
      sections: ['lifecycle']
    },
    {
      id: 'acc-preview',
      label: 'Preview e exportação',
      icon: 'icon-monitor',
      keywords: 'preview export download copy xml validate mode demo',
      sections: ['preview']
    }
  ],

  styleColorFields: [
    { key: 'font',       label: 'Fonte',            type: 'font',  helpKey: 'styles.font' },
    { key: 'foreground', label: 'Cor de texto',      type: 'color', helpKey: 'styles.foreground' },
    { key: 'background', label: 'Cor de fundo',      type: 'color-gradient', helpKey: 'styles.background' },
    { key: 'outline',    label: 'Cor de contorno',   type: 'color', helpKey: 'styles.outline' },
    { key: 'opacity',    label: 'Opacidade',         type: 'range', min: 0, max: 1, step: 0.01, helpKey: 'styles.opacity' }
  ],

  activeColorFields: [
    { key: 'active.foreground', label: 'Ativo — texto',   type: 'color', helpKey: 'styles.active_fg' },
    { key: 'active.background', label: 'Ativo — fundo',   type: 'color-gradient', helpKey: 'styles.active_bg' },
    { key: 'active.outline',    label: 'Ativo — contorno', type: 'color', helpKey: 'styles.active_out' }
  ]
};

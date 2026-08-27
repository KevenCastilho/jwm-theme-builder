/* validators.js — Field and global validation rules */

'use strict';

var JwmValidator = {

  rules: {
    'windowStyle.width':         { min: 1,   max: 128,  type: 'int' },
    'windowStyle.height':        { min: 1,   max: 256,  type: 'int' },
    'windowStyle.corner':        { min: 0,   max: 5,    type: 'int' },
    'windowStyle.opacity':       { min: 0.0, max: 1.0,  type: 'float' },
    'windowStyle.active.opacity':{ min: 0.0, max: 1.0,  type: 'float' },
    'trayStyle.opacity':         { min: 0.0, max: 1.0,  type: 'float' },
    'menuStyle.opacity':         { min: 0.0, max: 1.0,  type: 'float' },
    'doubleClickDelta':          { min: 0,   max: 32,   type: 'int' },
    'doubleClickSpeed':          { min: 1,   max: 2000, type: 'int' },
    'snapMode.distance':         { min: 1,   max: 32,   type: 'int' }
  },

  validateField: function (fieldId, value) {
    var rule = this.rules[fieldId];
    if (!rule) return { valid: true };

    var num = parseFloat(value);
    if (isNaN(num)) return { valid: false, msg: 'Must be a number.' };
    if (rule.type === 'int' && num !== Math.floor(num)) {
      return { valid: false, msg: 'Must be an integer.' };
    }
    if (num < rule.min || num > rule.max) {
      return { valid: false, msg: 'Must be between ' + rule.min + ' and ' + rule.max + '.' };
    }
    return { valid: true };
  },

  validateColor: function (val) {
    if (!val) return { valid: true }; // empty allowed
    if (JwmUtils.isValidHexColor(val)) return { valid: true };
    if (/^[a-zA-Z][a-zA-Z0-9]*$/.test(val)) return { valid: true, warn: 'X11 color names cannot be validated in the browser.' };
    return { valid: false, msg: 'Invalid color. Use #RGB, #RRGGBB, or an X11 color name.' };
  },

  validateColorOrGradient: function (val) {
    if (!val) return { valid: true };
    if (val.indexOf(':') !== -1) {
      var parts = val.split(':');
      if (parts.length !== 2) return { valid: false, msg: 'Gradient must be "color1:color2".' };
      var r1 = this.validateColor(parts[0].trim());
      var r2 = this.validateColor(parts[1].trim());
      if (!r1.valid) return r1;
      if (!r2.valid) return r2;
      return { valid: true };
    }
    return this.validateColor(val);
  },

  validateOnroot: function (val) {
    if (!val) return { valid: true };
    return /^[0-9a-z]+$/.test(val) ?
      { valid: true } :
      { valid: false, msg: 'Must contain only digits 0–9 and lowercase letters a–z.' };
  },

  validateOpacity: function (val) {
    var n = parseFloat(val);
    if (isNaN(n)) return { valid: false, msg: 'Must be a number.' };
    if (n < 0 || n > 1) return { valid: false, msg: 'Must be between 0.0 and 1.0.' };
    return { valid: true };
  },

  validateBoolean: function (val) {
    if (val === 'true' || val === 'false' || val === true || val === false) return { valid: true };
    return { valid: false, msg: 'Must be "true" or "false".' };
  },

  validateEnum: function (val, allowed) {
    if (!val) return { valid: true };
    return allowed.indexOf(val) !== -1 ?
      { valid: true } :
      { valid: false, msg: 'Must be one of: ' + allowed.join(', ') + '.' };
  },

  validateGlobal: function (state) {
    var errors = [];

    // Check Dock count
    var trayArr = state.trays || [];
    var dockCount = 0;
    trayArr.forEach(function (tray) {
      (tray.items || []).forEach(function (item) {
        if (item.type === 'dock') dockCount++;
      });
    });
    if (dockCount > 1) errors.push('Only one <Dock> is allowed per JWM instance.');

    // Check Swallow items have name
    trayArr.forEach(function (tray, ti) {
      (tray.items || []).forEach(function (item, ii) {
        if (item.type === 'swallow' && !item.name) {
          errors.push('Tray ' + (ti+1) + ' Swallow item #' + (ii+1) + ' requires a "name" attribute.');
        }
      });
    });

    // Check RootMenus exist
    if (!state.rootMenus || state.rootMenus.length === 0) {
      errors.push('At least one <RootMenu> should be defined.');
    }

    return errors;
  }
};

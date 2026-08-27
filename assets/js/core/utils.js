/* utils.js — Pure utility functions */

'use strict';

var JwmUtils = {

  escapeXml: function (str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  },

  escapeHtml: function (str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  isValidHexColor: function (val) {
    return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(val);
  },

  isValidColor: function (val) {
    if (!val) return false;
    if (this.isValidHexColor(val)) return true;
    // Named X11 color — cannot fully validate in browser; accept word chars
    return /^[a-zA-Z]+[0-9]*$/.test(val);
  },

  isValidGradient: function (val) {
    if (!val || val.indexOf(':') === -1) return false;
    var parts = val.split(':');
    return parts.length === 2 && parts[0].trim() && parts[1].trim();
  },

  isColorOrGradient: function (val) {
    return this.isValidColor(val) || this.isValidGradient(val);
  },

  clamp: function (val, min, max) {
    return Math.min(max, Math.max(min, val));
  },

  debounce: function (fn, delay) {
    var timer;
    return function () {
      var args = arguments;
      var ctx  = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, delay);
    };
  },

  uid: function () {
    return '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
  },

  indent: function (level) {
    return '  '.repeat(level);
  },

  attrStr: function (name, value) {
    if (value === null || value === undefined || value === '') return '';
    return ' ' + name + '="' + this.escapeXml(String(value)) + '"';
  },

  deepClone: function (obj) {
    return JSON.parse(JSON.stringify(obj));
  },

  isEmptyObject: function (obj) {
    return obj && Object.keys(obj).length === 0;
  },

  nowYear: function () {
    return new Date().getFullYear();
  },

  formatTime: function (fmt) {
    var now = new Date();
    return fmt
      .replace('%H', String(now.getHours()).padStart(2, '0'))
      .replace('%I', String(now.getHours() % 12 || 12).padStart(2, '0'))
      .replace('%M', String(now.getMinutes()).padStart(2, '0'))
      .replace('%S', String(now.getSeconds()).padStart(2, '0'))
      .replace('%p', now.getHours() < 12 ? 'AM' : 'PM')
      .replace('%a', ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][now.getDay()])
      .replace('%b', ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][now.getMonth()])
      .replace('%d', String(now.getDate()).padStart(2, '0'))
      .replace('%Y', now.getFullYear());
  },

  highlightText: function (text, query) {
    if (!query) return JwmUtils.escapeHtml(text);
    var regex = new RegExp('(' + query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    return JwmUtils.escapeHtml(text).replace(regex, '<mark class="search-match">$1</mark>');
  }

};

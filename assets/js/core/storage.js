/* storage.js — LocalStorage persistence for state */

'use strict';

var JwmStorage = (function () {

  var KEY = 'jwm_theme_builder_state';
  var AUTOSAVE_DELAY = 2000;
  var _timer = null;

  function _isAvailable() {
    try {
      localStorage.setItem('__test', '1');
      localStorage.removeItem('__test');
      return true;
    } catch (e) { return false; }
  }

  return {

    save: function (state) {
      if (!_isAvailable()) return false;
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
        return true;
      } catch (e) {
        console.warn('Storage.save failed', e);
        return false;
      }
    },

    load: function () {
      if (!_isAvailable()) return null;
      try {
        var raw = localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        console.warn('Storage.load failed', e);
        return null;
      }
    },

    clear: function () {
      if (!_isAvailable()) return;
      localStorage.removeItem(KEY);
    },

    scheduleAutosave: function (state) {
      clearTimeout(_timer);
      _timer = setTimeout(function () {
        JwmStorage.save(state);
      }, AUTOSAVE_DELAY);
    },

    isAvailable: _isAvailable

  };

}());

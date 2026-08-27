/* state.js — Central application state store */

'use strict';

var JwmState = (function () {

  var _state = {};
  var _listeners = [];

  function _deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function _getPath(obj, path) {
    if (!path) return obj;
    var parts = path.split('.');
    var cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur === null || cur === undefined) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function _setPath(obj, path, value) {
    var parts = path.split('.');
    var cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] === undefined || cur[parts[i]] === null) {
        cur[parts[i]] = {};
      }
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }

  return {

    init: function (initialState) {
      _state = _deepClone(initialState);
    },

    get: function (path) {
      if (!path) return _deepClone(_state);
      return _deepClone(_getPath(_state, path));
    },

    set: function (path, value) {
      _setPath(_state, path, value);
      this._notify(path);
    },

    update: function (path, value) {
      this.set(path, value);
    },

    merge: function (newState) {
      _state = _deepClone(newState);
      this._notify(null);
    },

    getRaw: function () {
      return _state;
    },

    onChange: function (fn) {
      _listeners.push(fn);
    },

    _notify: function (path) {
      for (var i = 0; i < _listeners.length; i++) {
        try { _listeners[i](path, this.get()); }
        catch (e) { console.error('State listener error', e); }
      }
    }
  };

}());

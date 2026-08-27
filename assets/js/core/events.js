/* events.js — Application event bus (publish/subscribe) */

'use strict';

var JwmEvents = (function () {

  var _handlers = {};

  return {

    on: function (event, handler) {
      if (!_handlers[event]) _handlers[event] = [];
      _handlers[event].push(handler);
    },

    off: function (event, handler) {
      if (!_handlers[event]) return;
      if (!handler) { _handlers[event] = []; return; }
      _handlers[event] = _handlers[event].filter(function (h) { return h !== handler; });
    },

    emit: function (event, data) {
      if (!_handlers[event]) return;
      for (var i = 0; i < _handlers[event].length; i++) {
        try { _handlers[event][i](data); }
        catch (e) { console.error('Event handler error [' + event + ']', e); }
      }
    }

  };

}());

/*
  Known events:
  - 'state:changed'        — any part of state changed
  - 'xml:updated'          — xml string regenerated
  - 'xml:parsed'           — xml was parsed into state
  - 'preview:refresh'      — preview should re-render
  - 'form:refresh'         — form should re-render from state
  - 'editor:refresh'       — xml editor should refresh its content
  - 'validation:error'     — validation error list
  - 'validation:ok'        — validation passed
  - 'download:request'     — user requested file download
*/

/* sync-engine.js — Controls bidirectional sync between form, XML editor, and preview */

'use strict';

var JwmSyncEngine = (function () {

  var _syncing = false;
  var _xmlDebounce = null;
  var _previewDebounce = null;

  function _rebuild() {
    if (_syncing) return;
    _syncing = true;
    try {
      var state = JwmState.get();
      var xml = JwmXmlBuilder.build(state);
      JwmEvents.emit('xml:updated', xml);
      JwmSyncEngine._schedulePreviewRefresh();
      JwmStorage.scheduleAutosave(state);
    } finally {
      _syncing = false;
    }
  }

  return {

    init: function () {
      // When any form field changes state, rebuild XML and update preview
      JwmEvents.on('state:changed', function () {
        JwmSyncEngine.onStateChanged();
      });

      // When XML editor has new valid content, parse and update form/preview
      JwmEvents.on('xml:parsed', function (state) {
        JwmSyncEngine.onXmlParsed(state);
      });
    },

    onStateChanged: function () {
      if (_syncing) return;
      clearTimeout(_xmlDebounce);
      _xmlDebounce = setTimeout(_rebuild, JwmConstants.SYNC_DEBOUNCE_MS);
    },

    onXmlParsed: function (state) {
      if (_syncing) return;
      _syncing = true;
      try {
        JwmState.merge(state);
        JwmEvents.emit('form:refresh', state);
        JwmSyncEngine._schedulePreviewRefresh();
        var xml = JwmXmlBuilder.build(state);
        JwmEvents.emit('xml:updated', xml);
        JwmStorage.scheduleAutosave(state);
      } finally {
        _syncing = false;
      }
    },

    triggerRebuild: function () {
      _rebuild();
    },

    _schedulePreviewRefresh: function () {
      clearTimeout(_previewDebounce);
      _previewDebounce = setTimeout(function () {
        JwmEvents.emit('preview:refresh', JwmState.get());
      }, 50);
    }

  };

}());

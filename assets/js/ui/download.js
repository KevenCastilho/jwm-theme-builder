/* download.js — File download (.jwmrc) generation */

'use strict';

var JwmDownload = {

  downloadXml: function (xml, filename, skipValidation) {
    filename = filename || JwmConstants.FILE_NAME;

    if (!skipValidation) {
      var errors = JwmValidator.validateGlobal(JwmState.get());
      if (errors.length > 0) {
        var msg = 'Cannot download: fix these issues first:\n• ' + errors.join('\n• ');
        JwmNotifications.error('Validation failed. Check the XML editor for details.');
        console.warn(msg);
        return false;
      }

      // Verify XML is well-formed
      var parser = new DOMParser();
      var doc = parser.parseFromString(xml, 'application/xml');
      if (doc.getElementsByTagName('parsererror').length > 0) {
        JwmNotifications.error('XML is malformed. Fix errors in the editor before downloading.');
        return false;
      }
    }

    try {
      var blob = new Blob([xml], { type: JwmConstants.FILE_MIME });
      var url  = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href     = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      JwmNotifications.success('Downloaded "' + filename + '" successfully.');
      return true;
    } catch (e) {
      JwmNotifications.error('Download failed: ' + e.message);
      return false;
    }
  },

  copyToClipboard: function (xml) {
    if (!navigator.clipboard) {
      // Fallback
      try {
        var ta = $('<textarea style="position:fixed;left:-9999px">').appendTo('body').val(xml)[0];
        ta.select();
        document.execCommand('copy');
        $(ta).remove();
        JwmNotifications.success('XML copied to clipboard.');
        return true;
      } catch (e) {
        JwmNotifications.error('Copy failed.');
        return false;
      }
    }
    navigator.clipboard.writeText(xml).then(function () {
      JwmNotifications.success('XML copied to clipboard.');
    }).catch(function () {
      JwmNotifications.error('Copy failed.');
    });
    return true;
  }
};

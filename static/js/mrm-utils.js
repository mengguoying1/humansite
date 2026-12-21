/**
 * MRM777 Tools — Shared zero-dependency client-side helper utilities.
 * Include once in baseof.html when migrating inline scripts:
 *   <script src="/js/mrm-utils.js" defer></script>
 */
(function (global) {
  "use strict";

  function showToast(message, duration) {
    var ms = typeof duration === "number" ? duration : 2200;
    var existing = document.getElementById("mrm-toast");
    if (existing) existing.remove();

    var el = document.createElement("div");
    el.id = "mrm-toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.textContent = message;
    el.style.cssText =
      "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);" +
      "background:#0f172a;color:#f8fafc;padding:10px 16px;border-radius:10px;" +
      "font-size:14px;font-weight:500;z-index:9999;" +
      "box-shadow:0 8px 24px rgba(0,0,0,0.22);opacity:0;transition:opacity .18s ease;";
    document.body.appendChild(el);

    requestAnimationFrame(function () {
      el.style.opacity = "1";
    });
    setTimeout(function () {
      el.style.opacity = "0";
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 220);
    }, ms);
  }

  function copyText(text, successMsg) {
    var msg = successMsg || "Copied to clipboard";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () {
        showToast(msg);
        return true;
      });
    }
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(msg);
      return Promise.resolve(true);
    } finally {
      document.body.removeChild(ta);
    }
  }

  function formatBytes(bytes, decimals) {
    if (!bytes || bytes <= 0) return "0 B";
    var k = 1024;
    var dm = typeof decimals === "number" ? Math.max(0, decimals) : 1;
    var sizes = ["B", "KB", "MB", "GB", "TB"];
    var i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function buildShareUrl(params) {
    var url = new URL(window.location.href);
    url.search = "";
    Object.keys(params || {}).forEach(function (key) {
      var val = params[key];
      if (val !== undefined && val !== null && val !== "") {
        url.searchParams.set(key, String(val));
      }
    });
    return url.toString();
  }

  function debounce(fn, wait) {
    var timer;
    return function () {
      var ctx = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(ctx, args);
      }, wait || 150);
    };
  }

  global.MRMUtils = {
    showToast: showToast,
    copyText: copyText,
    formatBytes: formatBytes,
    downloadBlob: downloadBlob,
    buildShareUrl: buildShareUrl,
    debounce: debounce,
  };
})(window);

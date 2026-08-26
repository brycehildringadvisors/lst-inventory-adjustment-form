/* Lone Star Tan — Catalog Manager
 * Takes a products CSV and/or a stores CSV and regenerates catalog.js.
 * No backend: this page produces a file to publish, it cannot save anything.
 * State is in-memory only, matching the form. */
(function () {
  "use strict";

  var CURRENT_PRODUCTS = (window.PRODUCT_CATALOG || []).slice();
  var CURRENT_STORES = (window.STORE_LIST || []).slice();

  // Recognised header labels, so a header row is skipped rather than imported.
  var PRODUCT_HEADERS = ["product", "products", "name", "item", "sku", "description"];
  var STORE_HEADERS = ["store", "stores", "store code", "storecode", "code", "store number", "store #", "number"];
  var MARKET_HEADERS = ["market", "markets", "region", "district", "area"];

  // Known market prefixes, used when the CSV has only a store-code column.
  var PREFIX_MARKETS = {
    AUS: "Austin",
    BOI: "Boise",
    SAT: "San Antonio",
    SLC: "Salt Lake City",
  };

  var pendingProducts = null;   // string[] once a products CSV is read
  var pendingStores = null;     // {code, market}[] once a stores CSV is read

  var $ = function (id) { return document.getElementById(id); };

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    $("prodCurrent").textContent = CURRENT_PRODUCTS.length + " products now";
    $("storeCurrent").textContent = CURRENT_STORES.length + " stores now";

    wireUpload("prodBtn", "prodFile", "prodDrop", readProducts);
    wireUpload("storeBtn", "storeFile", "storeDrop", readStores);

    $("downloadBtn").addEventListener("click", downloadFile);
    $("copyBtn").addEventListener("click", copyFile);
    $("resetBtn").addEventListener("click", resetAll);
  }

  function wireUpload(btnId, inputId, dropId, handler) {
    var input = $(inputId), drop = $(dropId);
    $(btnId).addEventListener("click", function () { input.click(); });
    input.addEventListener("change", function () {
      if (input.files && input.files[0]) readFile(input.files[0], handler);
    });
    ["dragenter", "dragover"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) {
        e.preventDefault(); e.stopPropagation();
        drop.classList.add("drag");
      });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) {
        e.preventDefault(); e.stopPropagation();
        drop.classList.remove("drag");
      });
    });
    drop.addEventListener("drop", function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) readFile(f, handler);
    });
  }

  function readFile(file, handler) {
    if (/\.xlsx?$/i.test(file.name)) {
      toast("Save the sheet as CSV first, then upload that");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { handler(String(reader.result || ""), file.name); };
    reader.onerror = function () { toast("Could not read that file"); };
    reader.readAsText(file, "UTF-8");
  }

  // ---- CSV parsing -----------------------------------------------------
  /* Minimal RFC-4180 reader: handles quoted fields, embedded commas and
   * newlines, doubled quotes, CRLF, and a UTF-8 BOM. */
  function parseCsv(text) {
    text = text.replace(/^﻿/, "");
    var rows = [], row = [], field = "", inQuotes = false;

    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (inQuotes) {
        if (c === '"') {
          if (text.charAt(i + 1) === '"') { field += '"'; i++; }
          else inQuotes = false;
        } else field += c;
      } else if (c === '"') {
        inQuotes = true;
      } else if (c === ",") {
        row.push(field); field = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text.charAt(i + 1) === "\n") i++;
        row.push(field); field = "";
        rows.push(row); row = [];
      } else {
        field += c;
      }
    }
    row.push(field);
    rows.push(row);

    // Drop rows that are entirely empty.
    return rows.filter(function (r) {
      return r.some(function (c) { return String(c).trim() !== ""; });
    });
  }

  function isHeader(cell, list) {
    return list.indexOf(String(cell || "").trim().toLowerCase()) !== -1;
  }

  // ---- Products --------------------------------------------------------
  function readProducts(text, filename) {
    var rows = parseCsv(text);
    var notes = [];

    if (!rows.length) { showResult("prodResult", "bad", "That file has no rows.", []); return; }

    if (isHeader(rows[0][0], PRODUCT_HEADERS)) rows = rows.slice(1);
    if (rows.length && rows[0].length > 1) {
      notes.push("Extra columns ignored — only the first column was read.");
    }

    var seen = {}, out = [], blanks = 0, dupes = 0;
    rows.forEach(function (r) {
      var name = String(r[0] || "").trim();
      if (!name) { blanks++; return; }
      var key = name.toLowerCase();
      if (seen[key]) { dupes++; return; }
      seen[key] = true;
      out.push(name);
    });

    if (!out.length) {
      showResult("prodResult", "bad", "No product names found in that file.", notes);
      return;
    }

    out.sort(function (a, b) { return a.localeCompare(b, "en", { sensitivity: "base" }); });

    if (blanks) notes.push(blanks + " blank row(s) skipped.");
    if (dupes) notes.push(dupes + " duplicate name(s) merged.");

    pendingProducts = out;
    var diff = diffLists(CURRENT_PRODUCTS, out);
    showDiff("prodResult", filename, out.length, "products", diff, notes);
    refreshOutput();
  }

  // ---- Stores ----------------------------------------------------------
  function readStores(text, filename) {
    var rows = parseCsv(text);
    var notes = [];

    if (!rows.length) { showResult("storeResult", "bad", "That file has no rows.", []); return; }

    // Locate the code and market columns from a header row, if there is one.
    var codeIdx = 0, marketIdx = -1;
    var head = rows[0].map(function (c) { return String(c || "").trim().toLowerCase(); });
    var headerLooksReal = head.some(function (h) {
      return STORE_HEADERS.indexOf(h) !== -1 || MARKET_HEADERS.indexOf(h) !== -1;
    });
    if (headerLooksReal) {
      head.forEach(function (h, i) {
        if (STORE_HEADERS.indexOf(h) !== -1 && codeIdx === 0) codeIdx = i;
        if (MARKET_HEADERS.indexOf(h) !== -1 && marketIdx === -1) marketIdx = i;
      });
      rows = rows.slice(1);
    } else if (rows[0].length > 1) {
      marketIdx = 1;   // no header, two columns -> assume code, market
      notes.push("No header row — read column 1 as the store and column 2 as the market.");
    }

    var seen = {}, out = [], blanks = 0, dupes = 0, derived = 0;
    rows.forEach(function (r) {
      var code = String(r[codeIdx] || "").trim();
      if (!code) { blanks++; return; }
      var key = code.toLowerCase();
      if (seen[key]) { dupes++; return; }
      seen[key] = true;

      var market = marketIdx >= 0 ? String(r[marketIdx] || "").trim() : "";
      if (!market) {
        var pref = code.slice(0, 3).toUpperCase();
        if (PREFIX_MARKETS[pref]) { market = PREFIX_MARKETS[pref]; derived++; }
      }
      out.push(market ? { code: code, market: market } : { code: code, market: "" });
    });

    if (!out.length) {
      showResult("storeResult", "bad", "No store codes found in that file.", notes);
      return;
    }

    out.sort(function (a, b) { return a.code.localeCompare(b.code, "en", { sensitivity: "base" }); });

    if (blanks) notes.push(blanks + " blank row(s) skipped.");
    if (dupes) notes.push(dupes + " duplicate store code(s) merged.");
    if (derived) notes.push(derived + " market(s) filled in from the store-code prefix.");
    var noMarket = out.filter(function (s) { return !s.market; }).length;
    if (noMarket) notes.push(noMarket + " store(s) have no market — they appear ungrouped in the dropdown.");

    pendingStores = out;
    var diff = diffLists(CURRENT_STORES.map(codeOf), out.map(codeOf));
    showDiff("storeResult", filename, out.length, "stores", diff, notes);
    refreshOutput();
  }

  function codeOf(s) { return typeof s === "string" ? s : (s && s.code) || ""; }

  // ---- Diff + result rendering ----------------------------------------
  function diffLists(before, after) {
    var b = {}, a = {};
    before.forEach(function (x) { b[String(x).toLowerCase()] = x; });
    after.forEach(function (x) { a[String(x).toLowerCase()] = x; });
    var added = [], removed = [], kept = 0;
    Object.keys(a).forEach(function (k) { if (b[k]) kept++; else added.push(a[k]); });
    Object.keys(b).forEach(function (k) { if (!a[k]) removed.push(b[k]); });
    added.sort(); removed.sort();
    return { added: added, removed: removed, kept: kept };
  }

  function showDiff(elId, filename, total, noun, diff, notes) {
    var el = $(elId);
    el.innerHTML = "";
    el.hidden = false;

    var head = document.createElement("div");
    head.className = "ok";
    head.textContent = "Read " + total + " " + noun + " from " + filename;
    el.appendChild(head);

    var stats = document.createElement("p");
    stats.className = "card-help";
    stats.style.margin = "6px 0 0";
    stats.textContent = diff.added.length + " to add · " + diff.removed.length +
                        " to remove · " + diff.kept + " unchanged";
    el.appendChild(stats);

    if (diff.added.length) el.appendChild(sampleList("Added", diff.added, "add"));
    if (diff.removed.length) el.appendChild(sampleList("Removed", diff.removed, "rm"));

    if (!diff.added.length && !diff.removed.length) {
      var same = document.createElement("p");
      same.className = "card-help";
      same.style.margin = "8px 0 0";
      same.textContent = "This list is identical to what is live today — nothing would change.";
      el.appendChild(same);
    }

    if (notes && notes.length) el.appendChild(sampleList("Notes", notes, "note"));
  }

  function sampleList(title, items, cls) {
    var wrap = document.createElement("details");
    wrap.className = "diff " + cls;
    if (items.length <= 12) wrap.open = true;
    var sum = document.createElement("summary");
    sum.textContent = title + " (" + items.length + ")";
    wrap.appendChild(sum);
    var ul = document.createElement("ul");
    items.slice(0, 100).forEach(function (x) {
      var li = document.createElement("li");
      li.textContent = x;
      ul.appendChild(li);
    });
    if (items.length > 100) {
      var li2 = document.createElement("li");
      li2.textContent = "…and " + (items.length - 100) + " more";
      ul.appendChild(li2);
    }
    wrap.appendChild(ul);
    return wrap;
  }

  function showResult(elId, cls, msg, notes) {
    var el = $(elId);
    el.innerHTML = "";
    el.hidden = false;
    var d = document.createElement("div");
    d.className = cls;
    d.textContent = msg;
    el.appendChild(d);
    if (notes && notes.length) el.appendChild(sampleList("Notes", notes, "note"));
  }

  // ---- Output ----------------------------------------------------------
  function refreshOutput() {
    if (!pendingProducts && !pendingStores) return;
    $("pending").hidden = true;
    $("readyBox").hidden = false;

    var parts = [];
    parts.push(pendingProducts
      ? "Products: " + CURRENT_PRODUCTS.length + " → " + pendingProducts.length
      : "Products: unchanged (" + CURRENT_PRODUCTS.length + ")");
    parts.push(pendingStores
      ? "Stores: " + CURRENT_STORES.length + " → " + pendingStores.length
      : "Stores: unchanged (" + CURRENT_STORES.length + ")");

    $("readySummary").innerHTML = "";
    var strong = document.createElement("strong");
    strong.textContent = "Ready to publish. ";
    $("readySummary").appendChild(strong);
    $("readySummary").appendChild(document.createTextNode(parts.join(" · ")));
  }

  function resetAll() {
    pendingProducts = null;
    pendingStores = null;
    ["prodResult", "storeResult"].forEach(function (id) {
      $(id).hidden = true; $(id).innerHTML = "";
    });
    $("prodFile").value = "";
    $("storeFile").value = "";
    $("readyBox").hidden = true;
    $("pending").hidden = false;
    toast("Cleared");
  }

  // ---- catalog.js generation -------------------------------------------
  function jsString(s) {
    return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
  }

  function buildCatalogFile() {
    var products = pendingProducts || CURRENT_PRODUCTS;
    var stores = pendingStores || CURRENT_STORES;

    var out = [];
    out.push("/*");
    out.push(" * Lone Star Tan — Month-End Inventory Adjustment Form");
    out.push(" * PRODUCT CATALOG + STORE LIST (generated data file)");
    out.push(" * ------------------------------------------------------------------");
    out.push(" * Generated by admin.html (Catalog Manager) from an uploaded CSV.");
    out.push(" * To change this list, upload a new CSV there rather than editing here.");
    out.push(" *");
    out.push(" * Save as UTF-8 so accented names (Crème, Gelée, Minéral) survive.");
    out.push(" */");
    out.push("");
    out.push("window.STORE_LIST = [");
    stores.forEach(function (s) {
      var code = codeOf(s);
      var market = (typeof s === "object" && s.market) ? s.market : "";
      out.push(market
        ? "  { code: " + jsString(code) + ", market: " + jsString(market) + " },"
        : "  { code: " + jsString(code) + " },");
    });
    out.push("];");
    out.push("");
    out.push("window.PRODUCT_CATALOG = [");
    products.forEach(function (p) { out.push("  " + jsString(p) + ","); });
    out.push("];");
    out.push("");
    return out.join("\n");
  }

  function downloadFile() {
    var text = buildCatalogFile();
    var blob = new Blob([text], { type: "text/javascript;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "catalog.js";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
    toast("Downloaded catalog.js — send it to Bryce to publish");
  }

  function copyFile() {
    var text = buildCatalogFile();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { toast("catalog.js contents copied"); },
        function () { fallbackCopy(text); }
      );
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast("catalog.js contents copied"); }
    catch (e) { toast("Copy failed — use Download instead"); }
    document.body.removeChild(ta);
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }
})();

// Live GitHub and LeetCode stats, cached for 6 hours so visitors stay within public API limits.
(function () {
  "use strict";
  var GITHUB_USER = "omprakashbisoi";
  var LEETCODE_USER = "omprakash200345";
  var TTL = 6 * 60 * 60 * 1000;

  var LEETCODE_SOURCES = [
    "https://leetcode-api-faisalshohag.vercel.app/" + LEETCODE_USER,
    "https://alfa-leetcode-api.onrender.com/userProfile/" + LEETCODE_USER
  ];

  var LANG_COLORS = {
    Python: "#3572A5", Go: "#00ADD8", HTML: "#e34c26", JavaScript: "#f1e05a",
    TypeScript: "#3178c6", CSS: "#563d7c", "C++": "#f34b7d", Java: "#b07219"
  };

  function readCache(key) {
    try {
      var raw = JSON.parse(localStorage.getItem(key));
      if (raw && Date.now() - raw.at < TTL) return raw;
    } catch (e) {}
    return null;
  }
  function writeCache(key, data) {
    var entry = { at: Date.now(), data: data };
    try { localStorage.setItem(key, JSON.stringify(entry)); } catch (e) {}
    return entry;
  }
  function getJson(url) {
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : {}).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    });
  }
  function cached(key, loader) {
    var hit = readCache(key);
    if (hit) return Promise.resolve(hit);
    return loader().then(function (data) { return writeCache(key, data); });
  }

  function loadGithub() {
    return cached("opb-gh-v1", function () {
      return Promise.all([
        getJson("https://api.github.com/users/" + GITHUB_USER),
        getJson("https://api.github.com/users/" + GITHUB_USER + "/repos?per_page=100&sort=pushed")
      ]).then(function (r) {
        var user = r[0];
        var repos = r[1].filter(function (x) { return !x.fork; });
        var langs = {};
        repos.forEach(function (x) { if (x.language) langs[x.language] = (langs[x.language] || 0) + 1; });
        return {
          profile: user.html_url,
          public_repos: user.public_repos,
          member_since: user.created_at,
          last_push: repos.length ? repos[0].pushed_at : null,
          stars: repos.reduce(function (s, x) { return s + x.stargazers_count; }, 0),
          languages: Object.keys(langs).sort(function (a, b) { return langs[b] - langs[a]; })
            .map(function (k) { return { name: k, repos: langs[k] }; }),
          recent_repos: repos.slice(0, 4).map(function (x) {
            return { name: x.name, url: x.html_url, language: x.language, description: x.description, pushed_at: x.pushed_at };
          })
        };
      });
    });
  }

  function normalizeLeetcode(d) {
    if (typeof d.totalSolved !== "number") throw new Error("Unexpected LeetCode response");
    return {
      profile: "https://leetcode.com/u/" + LEETCODE_USER + "/",
      total_solved: d.totalSolved,
      easy: { solved: d.easySolved, total: d.totalEasy },
      medium: { solved: d.mediumSolved, total: d.totalMedium },
      hard: { solved: d.hardSolved, total: d.totalHard },
      ranking: d.ranking || null,
      calendar: typeof d.submissionCalendar === "string" ? JSON.parse(d.submissionCalendar) : (d.submissionCalendar || {})
    };
  }
  function loadLeetcode() {
    return cached("opb-lc-v1", function () {
      var i = 0;
      function next() {
        if (i >= LEETCODE_SOURCES.length) return Promise.reject(new Error("LeetCode unavailable"));
        return getJson(LEETCODE_SOURCES[i++]).then(normalizeLeetcode).catch(next);
      }
      return next();
    });
  }

  var github = null, leetcode = null;
  window.PortfolioStats = {
    github: function () { return github || (github = loadGithub().catch(function (e) { github = null; throw e; })); },
    leetcode: function () { return leetcode || (leetcode = loadLeetcode().catch(function (e) { leetcode = null; throw e; })); }
  };

  // ---------- Rendering ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function ago(iso) {
    var days = Math.floor((Date.now() - new Date(iso)) / 86400000);
    if (days <= 0) return "today";
    if (days === 1) return "yesterday";
    if (days < 30) return days + " days ago";
    var months = Math.floor(days / 30);
    return months < 12 ? months + (months === 1 ? " month ago" : " months ago") : Math.floor(months / 12) + "y ago";
  }
  function stat(value, label) {
    var box = el("div", "live-stat");
    box.append(el("span", "live-stat-value", String(value)), el("span", "live-stat-label", label));
    return box;
  }
  function stamp(node, at) {
    node.textContent = "Updated " + ago(new Date(at).toISOString()).replace("today", "just now");
  }
  function fail(body, text, href) {
    body.innerHTML = "";
    var p = el("p", "live-error", text + " ");
    var a = el("a", "", "Open profile ↗");
    a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer";
    p.append(a);
    body.append(p);
  }

  function renderGithub(card) {
    var body = card.querySelector(".live-body");
    var updated = card.querySelector(".live-updated");
    window.PortfolioStats.github().then(function (entry) {
      var g = entry.data;
      body.innerHTML = "";
      var row = el("div", "live-stats-row");
      row.append(stat(g.public_repos, "Public repos"), stat(g.languages.length, "Languages"),
        stat(g.last_push ? ago(g.last_push) : "—", "Last push"));
      body.append(row);

      var total = g.languages.reduce(function (s, l) { return s + l.repos; }, 0) || 1;
      var bar = el("div", "lang-bar");
      var legend = el("ul", "lang-legend");
      g.languages.forEach(function (l) {
        var color = LANG_COLORS[l.name] || "#94a3b8";
        var seg = el("span");
        seg.style.width = (l.repos / total * 100) + "%";
        seg.style.background = color;
        seg.title = l.name + ": " + l.repos + " repo" + (l.repos > 1 ? "s" : "");
        bar.append(seg);
        var li = el("li");
        var dot = el("i"); dot.style.background = color;
        li.append(dot, document.createTextNode(l.name + " · " + l.repos));
        legend.append(li);
      });
      bar.setAttribute("role", "img");
      bar.setAttribute("aria-label", "Repositories by language: " + g.languages.map(function (l) { return l.name + " " + l.repos; }).join(", "));
      body.append(bar, legend);

      var list = el("ul", "repo-list");
      g.recent_repos.forEach(function (r) {
        var li = el("li");
        var a = el("a", "repo-name", r.name);
        a.href = r.url; a.target = "_blank"; a.rel = "noopener noreferrer";
        var meta = el("span", "repo-meta", [r.language, "pushed " + ago(r.pushed_at)].filter(Boolean).join(" · "));
        li.append(a, meta);
        if (r.description) li.append(el("span", "repo-desc", r.description));
        list.append(li);
      });
      body.append(el("h4", "live-subtitle", "Recently active repositories"), list);
      stamp(updated, entry.at);
    }).catch(function () {
      fail(body, "GitHub stats couldn't load right now.", "https://github.com/" + GITHUB_USER);
      updated.textContent = "Offline";
    });
  }

  function renderLeetcode(card) {
    var body = card.querySelector(".live-body");
    var updated = card.querySelector(".live-updated");
    window.PortfolioStats.leetcode().then(function (entry) {
      var d = entry.data;
      body.innerHTML = "";
      var top = el("div", "lc-top");
      var big = el("div", "lc-total");
      big.append(el("span", "live-stat-value lc-total-value", String(d.total_solved)), el("span", "live-stat-label", "Problems solved"));
      top.append(big);
      if (d.ranking) top.append(stat("#" + d.ranking.toLocaleString("en-IN"), "Global ranking"));
      body.append(top);

      [["Easy", d.easy, "lc-easy"], ["Medium", d.medium, "lc-medium"], ["Hard", d.hard, "lc-hard"]].forEach(function (x) {
        var row = el("div", "lc-row " + x[2]);
        var label = el("div", "lc-row-label");
        label.append(el("span", "", x[0]), el("span", "lc-row-count", x[1].solved + " / " + x[1].total));
        var track = el("div", "lc-track");
        var fill = el("span");
        fill.style.width = Math.max(2, x[1].solved / x[1].total * 100) + "%";
        track.append(fill);
        row.append(label, track);
        body.append(row);
      });

      body.append(el("h4", "live-subtitle", "Submissions · last 26 weeks"), heatmap(d.calendar));
      stamp(updated, entry.at);
    }).catch(function () {
      fail(body, "LeetCode stats couldn't load right now.", "https://leetcode.com/u/" + LEETCODE_USER + "/");
      updated.textContent = "Offline";
    });
  }

  function heatmap(calendar) {
    var perDay = {};
    Object.keys(calendar).forEach(function (ts) {
      var key = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
      perDay[key] = (perDay[key] || 0) + calendar[ts];
    });
    var grid = el("div", "heatmap");
    var today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    var start = new Date(today);
    start.setUTCDate(start.getUTCDate() - (25 * 7 + today.getUTCDay()));
    var activeDays = 0, total = 0;
    for (var d = new Date(start); d <= today; d.setUTCDate(d.getUTCDate() + 1)) {
      var key = d.toISOString().slice(0, 10);
      var n = perDay[key] || 0;
      if (n) { activeDays++; total += n; }
      var cell = el("span", "hm-cell hm-" + (n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4));
      cell.title = n + " submission" + (n === 1 ? "" : "s") + " on " + key;
      grid.append(cell);
    }
    grid.setAttribute("role", "img");
    grid.setAttribute("aria-label", total + " submissions on " + activeDays + " days in the last 26 weeks");
    var wrap = el("div", "heatmap-wrap");
    wrap.append(grid, el("p", "heatmap-note", total + " submissions on " + activeDays + " active days"));
    return wrap;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var gh = document.getElementById("githubLive");
    var lc = document.getElementById("leetcodeLive");
    if (!gh && !lc) return;
    var started = false;
    function start() {
      if (started) return;
      started = true;
      if (gh) renderGithub(gh);
      if (lc) renderLeetcode(lc);
    }
    var section = document.getElementById("activity");
    if ("IntersectionObserver" in window && section) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { start(); io.disconnect(); }
      }, { rootMargin: "400px" });
      io.observe(section);
    } else {
      start();
    }
  });
})();

// API playground: a tiny in-browser router that answers REST-style requests with portfolio data.
(function () {
  "use strict";
  var BASE = "/api/v1";
  var CASE_STUDIES = { carlelo: "case-studies/carlelo.html", "golang-auth": "case-studies/golang-auth.html", "django-blog": "case-studies/django-blog.html" };

  function data() { return window.PORTFOLIO_DATA || { candidate: {}, projects: {} }; }

  function projectSummary(slug) {
    var p = data().projects[slug];
    return {
      slug: slug,
      title: p.title,
      stack: p.badge.split(" · "),
      status: p.status || (slug === "itplacementx" ? "in_progress" : "shipped"),
      repo: p.repoUrl,
      case_study: CASE_STUDIES[slug] ? location.origin + location.pathname.replace(/[^/]*$/, "") + CASE_STUDIES[slug] : null,
      href: BASE + "/case-studies/" + slug
    };
  }

  var ROUTES = [
    { path: "/profile", desc: "Who I am and how to reach me", handler: function () {
      var c = data().candidate;
      return { name: c.name, role: c.role, location: c.location, seeking: c.seeking, links: c.links };
    } },
    { path: "/experience", desc: "Industry experience", handler: function () { return data().candidate.experience; } },
    { path: "/case-studies", desc: "All engineering case studies", handler: function () {
      var slugs = Object.keys(data().projects);
      return { count: slugs.length, results: slugs.map(projectSummary) };
    } },
    { path: "/case-studies/:slug", desc: "One case study in detail", example: "/case-studies/carlelo", handler: function (params) {
      var p = data().projects[params.slug];
      if (!p) return { status: 404, body: { error: "Not Found", detail: "No case study with slug '" + params.slug + "'.", valid_slugs: Object.keys(data().projects) } };
      var s = projectSummary(params.slug);
      return { slug: s.slug, title: p.title, status: s.status, stack: s.stack, summary: p.summary, flow: p.flow.split(" -> "), modules: p.modules, repo: p.repoUrl, case_study: s.case_study };
    } },
    { path: "/skills", desc: "Languages, frameworks and tools", handler: function () { return data().candidate.skills; } },
    { path: "/education", desc: "Academic background", handler: function () { return data().candidate.education; } },
    { path: "/stats/github", desc: "Live from the GitHub API", live: true, handler: function () {
      return window.PortfolioStats.github().then(function (e) { return Object.assign({ source: "api.github.com", fetched_at: new Date(e.at).toISOString() }, e.data); });
    } },
    { path: "/stats/leetcode", desc: "Live LeetCode progress", live: true, handler: function () {
      return window.PortfolioStats.leetcode().then(function (e) {
        var d = Object.assign({}, e.data);
        var days = Object.keys(d.calendar || {}).length;
        delete d.calendar;
        d.active_days_last_year = days;
        d.fetched_at = new Date(e.at).toISOString();
        return d;
      });
    } }
  ];

  function match(path) {
    var parts = path.replace(/\/+$/, "").split("/");
    for (var i = 0; i < ROUTES.length; i++) {
      var r = ROUTES[i].path.split("/");
      if (r.length !== parts.length) continue;
      var params = {}, ok = true;
      for (var j = 0; j < r.length; j++) {
        if (r[j].charAt(0) === ":") params[r[j].slice(1)] = decodeURIComponent(parts[j]);
        else if (r[j] !== parts[j]) { ok = false; break; }
      }
      if (ok) return { route: ROUTES[i], params: params };
    }
    return null;
  }

  function handle(method, rawPath) {
    var path = (rawPath || "").trim().split("?")[0];
    if (path.indexOf(BASE) === 0) path = path.slice(BASE.length);
    if (path.charAt(0) !== "/") path = "/" + path;
    var hit = match(path);
    if (!hit) {
      return Promise.resolve({ status: 404, body: { error: "Not Found", detail: "No route matches " + BASE + path + ".", available: ROUTES.map(function (r) { return "GET " + BASE + (r.example || r.path); }) } });
    }
    if (method !== "GET") {
      return Promise.resolve({ status: 405, headers: { Allow: "GET" }, body: { error: "Method Not Allowed", detail: "This API is read-only. Try GET " + BASE + path + "." } });
    }
    return Promise.resolve().then(function () { return hit.route.handler(hit.params); }).then(function (out) {
      if (out && typeof out.status === "number" && out.body) return out;
      return { status: 200, body: out };
    }).catch(function (err) {
      return { status: 503, body: { error: "Service Unavailable", detail: "Upstream source did not respond: " + err.message } };
    });
  }

  var REASONS = { 200: "OK", 404: "Not Found", 405: "Method Not Allowed", 503: "Service Unavailable" };

  function highlight(container, obj) {
    container.textContent = "";
    var text = JSON.stringify(obj, null, 2);
    var re = /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?)/g;
    var last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) container.appendChild(document.createTextNode(text.slice(last, m.index)));
      var span = document.createElement("span");
      span.className = m[0].charAt(0) === '"' ? (/:$/.test(m[0]) ? "json-key" : "json-str") : (/^(true|false|null)$/.test(m[0]) ? "json-bool" : "json-num");
      span.textContent = m[0];
      container.appendChild(span);
      last = m.index + m[0].length;
    }
    container.appendChild(document.createTextNode(text.slice(last)));
    return text;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("playground");
    if (!root) return;
    var form = root.querySelector("#pgForm");
    var method = root.querySelector("#pgMethod");
    var input = root.querySelector("#pgPath");
    var list = root.querySelector("#pgEndpoints");
    var statusEl = root.querySelector("#pgStatus");
    var timeEl = root.querySelector("#pgTime");
    var sizeEl = root.querySelector("#pgSize");
    var out = root.querySelector("#pgOutput");
    var curl = root.querySelector("#pgCurl");
    var copyBtn = root.querySelector("#pgCopy");
    var lastText = "";

    ROUTES.forEach(function (r) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pg-endpoint";
      var verb = document.createElement("span");
      verb.className = "pg-verb";
      verb.textContent = "GET";
      var p = document.createElement("code");
      p.textContent = r.example || r.path;
      var d = document.createElement("span");
      d.className = "pg-desc";
      d.textContent = r.desc;
      btn.append(verb, p, d);
      if (r.live) {
        var live = document.createElement("span");
        live.className = "pg-live";
        live.textContent = "LIVE";
        btn.append(live);
      }
      btn.addEventListener("click", function () {
        method.value = "GET";
        input.value = r.example || r.path;
        send();
      });
      li.append(btn);
      list.append(li);
    });

    function send() {
      var m = method.value;
      var path = input.value.trim() || "/";
      if (path.indexOf(BASE) === 0) path = path.slice(BASE.length) || "/";
      if (path.charAt(0) !== "/") path = "/" + path;
      input.value = path;
      curl.textContent = m + " " + BASE + path;
      statusEl.className = "pg-status is-loading";
      statusEl.textContent = "Sending…";
      timeEl.textContent = sizeEl.textContent = "";
      list.querySelectorAll(".pg-endpoint").forEach(function (b) {
        b.classList.toggle("is-active", b.querySelector("code").textContent === path);
      });
      var t0 = performance.now();
      handle(m, path).then(function (res) {
        var ms = Math.max(1, Math.round(performance.now() - t0));
        statusEl.className = "pg-status " + (res.status < 300 ? "is-ok" : res.status < 500 ? "is-warn" : "is-err");
        statusEl.textContent = res.status + " " + (REASONS[res.status] || "");
        timeEl.textContent = ms + " ms";
        lastText = highlight(out, res.body);
        var bytes = new Blob([lastText]).size;
        sizeEl.textContent = (bytes > 1024 ? (bytes / 1024).toFixed(1) + " KB" : bytes + " B") + (res.headers && res.headers.Allow ? " · Allow: " + res.headers.Allow : "");
      });
    }

    form.addEventListener("submit", function (e) { e.preventDefault(); send(); });
    copyBtn.addEventListener("click", function () {
      if (!lastText || !navigator.clipboard) return;
      navigator.clipboard.writeText(lastText).then(function () {
        copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.textContent = "Copy"; }, 1400);
      });
    });

    input.value = "/profile";
    send();
  });
})();

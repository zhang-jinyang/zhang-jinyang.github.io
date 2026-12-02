(() => {
  "use strict";

  function start() {
    const profile = window.academicProfile || {};
    const byId = id => document.getElementById(id);
    const storageKey = "academic-profile-language";
    const langToggle = byId("lang-toggle");
    const defaultLang = document.documentElement.lang.startsWith("en") ? "en" : "zh";
    let lang = defaultLang;
    try {
      const preference = localStorage.getItem(storageKey);
      if (preference === "zh" || preference === "en") lang = preference;
    } catch {
      // The page also works on local files and in browsers with storage disabled.
    }

    function clean(value) {
      return typeof value === "string" ? value.trim() : "";
    }

    function translated(value) {
      if (!value || typeof value !== "object") return clean(value);
      return clean(value[lang]) || clean(value.zh) || clean(value.en);
    }

    function webAddress(value, allowLocal = false) {
      const raw = clean(value);
      if (!raw || raw.startsWith("#") || raw.startsWith("?")) return "";
      try {
        const url = new URL(raw, document.baseURI);
        if (allowLocal && !/^[a-z][a-z\d+.-]*:/i.test(raw) && !raw.startsWith("//") && !raw.includes("\\")) {
          return raw;
        }
        if (/^https?:\/\//i.test(raw) && (url.protocol === "https:" || url.protocol === "http:")) return url.href;
      } catch {
        // Ignore malformed links in unfinished profiles.
      }
      return "";
    }

    function emailAddress(value) {
      const email = clean(value).replace(/^mailto:/i, "");
      if (!/^[^\s@<>?#]+@[^\s@<>?#]+\.[^\s@<>?#]+$/.test(email)) return "";
      return "mailto:" + email;
    }

    function link(label, href) {
      const a = document.createElement("a");
      a.textContent = label;
      a.href = href;
      return a;
    }

    function renderLinks() {
      const list = byId("profile-links");
      if (!list) return;
      const items = [
        [lang === "zh" ? "邮箱" : "Email", emailAddress(profile.email)],
        [lang === "zh" ? "简历" : "CV", webAddress(profile.cv, true)],
        ["Google Scholar", webAddress(profile.scholar)],
        ["ORCID", webAddress(profile.orcid)],
        ["GitHub", webAddress(profile.github)]
      ].filter(([, href]) => href);
      list.replaceChildren();
      for (const [label, href] of items) {
        const item = link(label, href);
        if (list.matches("ul, ol")) {
          const li = document.createElement("li");
          li.append(item);
          list.append(li);
        } else {
          if (list.childElementCount) list.append(document.createTextNode(" "));
          list.append(item);
        }
      }
      list.hidden = items.length === 0;
    }

    function renderPublications() {
      const list = byId("pub-list");
      if (!list) return;
      const papers = Array.isArray(profile.publications)
        ? profile.publications.filter(paper => paper && translated(paper.title))
        : [];
      list.replaceChildren();
      for (const paper of papers) {
        const item = document.createElement("li");
        const row = document.createElement("div");
        row.className = "pub-row";
        const title = document.createElement("div");
        title.className = "title";
        const url = webAddress(paper.url, true);
        const code = webAddress(paper.code, true);
        const name = translated(paper.title);
        title.append(url ? link(name, url) : document.createTextNode(name));
        row.append(title);
        for (const [field, cssClass] of [["authors", "author"], ["venue", "periodical"]]) {
          const value = translated(paper[field]);
          if (!value) continue;
          const line = document.createElement("div");
          line.className = cssClass;
          line.textContent = value;
          row.append(line);
        }
        if (code) {
          const links = document.createElement("div");
          links.className = "links";
          links.append(link(lang === "zh" ? "代码" : "Code", code));
          row.append(links);
        }
        item.append(row);
        list.append(item);
      }
      for (const id of ["publications", "pub-nav"]) {
        const element = byId(id);
        if (element) element.hidden = papers.length === 0;
      }
    }

    function render() {
      document.documentElement.lang = lang;
      const fallback = lang === "zh" ? "研究者主页" : "Research profile";
      const name = translated(profile.name);
      const title = byId("profile-name");
      if (title) title.textContent = name || fallback;
      const subject = lang === "zh" ? "具身智能与机器人操作" : "Embodied AI and robot manipulation";
      document.title = (name || subject) + " · " + fallback;
      const affiliation = byId("profile-affiliation");
      if (affiliation) {
        affiliation.textContent = translated(profile.affiliation);
        affiliation.hidden = !affiliation.textContent;
      }
      if (langToggle) {
        langToggle.hidden = false;
        langToggle.textContent = lang === "zh" ? "English" : "中文";
        langToggle.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换至中文");
        langToggle.setAttribute("lang", lang === "zh" ? "en" : "zh");
      }
      renderLinks();
      renderPublications();
    }

    langToggle?.addEventListener("click", () => {
      lang = lang === "zh" ? "en" : "zh";
      try { localStorage.setItem(storageKey, lang); } catch { /* Storage is optional. */ }
      render();
    });

    const details = byId("project-detail");
    let priorOpen;
    window.addEventListener("beforeprint", () => {
      if (details && priorOpen === undefined) {
        priorOpen = details.open;
        details.open = true;
      }
    });
    window.addEventListener("afterprint", () => {
      if (details && priorOpen !== undefined) {
        details.open = priorOpen;
        priorOpen = undefined;
      }
    });
    const printButton = byId("print");
    if (printButton) {
      printButton.hidden = false;
      printButton.addEventListener("click", () => window.print());
    }
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once: true});
  else start();
})();

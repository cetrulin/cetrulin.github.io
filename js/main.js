(function () {
  "use strict";

  // Theme switch
  var root = document.documentElement;
  var toggleBtn = document.getElementById("theme-toggle");
  var toggleLabel = document.getElementById("theme-label");

  function syncThemeLabel(theme) {
    if (!toggleLabel || !toggleBtn) return;
    var nextLabel = theme === "dark" ? "Light" : "Dark";
    toggleLabel.textContent = nextLabel;
    toggleBtn.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light color theme" : "Switch to dark color theme"
    );
  }

  syncThemeLabel(root.getAttribute("data-theme") || "light");

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      var current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      var next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (_) {}
      syncThemeLabel(next);
    });
  }

  // Interactive Concept Drift & Regime Recurrence Diagram
  var regimeStates = {
    initial: {
      windowX: 20,
      windowW: 88,
      nodes: [
        { cx: 48, cy: 48 },
        { cx: 74, cy: 34 },
        { cx: 92, cy: 54 }
      ],
      caption:
        "Regime C1: Growing Neural Gas (GNG) prototypes map the active distribution while the online learner trains incrementally."
    },
    abrupt: {
      windowX: 108,
      windowW: 86,
      nodes: [
        { cx: 132, cy: 96 },
        { cx: 156, cy: 84 },
        { cx: 178, cy: 100 }
      ],
      caption:
        "Abrupt drift to Regime C2: the drift detector flags distribution shift, archives C1 into Concept History, and spawns a fresh model."
    },
    gradual: {
      windowX: 194,
      windowW: 78,
      nodes: [
        { cx: 214, cy: 78 },
        { cx: 236, cy: 62 },
        { cx: 256, cy: 48 }
      ],
      caption:
        "Gradual transition (modeled in ProteuS via sigmoid or linear ARMA-GARCH mixtures): competing regimes overlap before stabilizing."
    },
    recurrence: {
      windowX: 272,
      windowW: 84,
      nodes: [
        { cx: 294, cy: 48 },
        { cx: 318, cy: 35 },
        { cx: 340, cy: 54 }
      ],
      caption:
        "Recurrence of C1: topological similarity matches stored prototypes in GroCH and RCARF, restoring the archived classifier without cold-start loss."
    }
  };

  var regimeBtns = document.querySelectorAll("[data-regime]");
  var activeWindow = document.getElementById("drift-active-window");
  var driftCaption = document.getElementById("drift-caption");
  var gngNodes = [
    document.getElementById("gng-n1"),
    document.getElementById("gng-n2"),
    document.getElementById("gng-n3")
  ];
  var gngEdges = [
    document.getElementById("gng-e12"),
    document.getElementById("gng-e23"),
    document.getElementById("gng-e13")
  ];

  function updateEdges(pts) {
    if (!gngEdges[0] || !gngEdges[1] || !gngEdges[2]) return;
    gngEdges[0].setAttribute("x1", pts[0].cx);
    gngEdges[0].setAttribute("y1", pts[0].cy);
    gngEdges[0].setAttribute("x2", pts[1].cx);
    gngEdges[0].setAttribute("y2", pts[1].cy);

    gngEdges[1].setAttribute("x1", pts[1].cx);
    gngEdges[1].setAttribute("y1", pts[1].cy);
    gngEdges[1].setAttribute("x2", pts[2].cx);
    gngEdges[1].setAttribute("y2", pts[2].cy);

    gngEdges[2].setAttribute("x1", pts[0].cx);
    gngEdges[2].setAttribute("y1", pts[0].cy);
    gngEdges[2].setAttribute("x2", pts[2].cx);
    gngEdges[2].setAttribute("y2", pts[2].cy);
  }

  regimeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-regime");
      var state = regimeStates[key];
      if (!state) return;

      regimeBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });

      if (activeWindow) {
        activeWindow.setAttribute("x", state.windowX);
        activeWindow.setAttribute("width", state.windowW);
      }

      state.nodes.forEach(function (pt, idx) {
        if (gngNodes[idx]) {
          gngNodes[idx].setAttribute("cx", pt.cx);
          gngNodes[idx].setAttribute("cy", pt.cy);
        }
      });
      updateEdges(state.nodes);

      if (driftCaption) {
        driftCaption.textContent = state.caption;
      }
    });
  });

  // Reusable filter controller for Software & Publications
  function bindFilterGroup(buttonSelector, itemSelector, attrName) {
    var buttons = document.querySelectorAll(buttonSelector);
    var items = document.querySelectorAll(itemSelector);

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-filter");
        buttons.forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });

        items.forEach(function (item) {
          if (target === "all") {
            item.hidden = false;
            return;
          }
          var tags = (item.getAttribute(attrName) || "").split(" ");
          item.hidden = tags.indexOf(target) === -1;
        });
      });
    });
  }

  bindFilterGroup("[data-repo-filter]", ".repo-row", "data-ecosystem");
  bindFilterGroup("[data-pub-filter]", ".pub-item", "data-topic");

  // BibTeX disclosure & clipboard copy
  document.querySelectorAll(".bib-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("aria-controls");
      var drawer = targetId ? document.getElementById(targetId) : null;
      if (!drawer) return;
      var expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", expanded ? "false" : "true");
      drawer.hidden = expanded;
    });
  });

  document.querySelectorAll(".bib-copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var sourceId = btn.getAttribute("data-copy-target");
      var pre = sourceId ? document.getElementById(sourceId) : null;
      if (!pre || !navigator.clipboard) return;
      navigator.clipboard.writeText(pre.textContent.trim()).then(function () {
        var original = btn.textContent;
        btn.textContent = "Copied BibTeX";
        setTimeout(function () {
          btn.textContent = original;
        }, 1800);
      });
    });
  });
})();

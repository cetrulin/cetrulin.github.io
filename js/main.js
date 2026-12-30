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
        "Phase 1 (Stable Regime C1): Incoming observations follow an initial data distribution. An online model updates sample by sample while topological prototypes track the active region of the feature space."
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
        "Phase 2 (Abrupt Drift to C2): A sudden shock shifts the data-generating process. Drift monitors flag the rise in error, archive the C1 model with its prototype summary into concept history, and train a fresh learner on C2."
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
        "Phase 3 (Gradual Drift): Two operating regimes overlap across a transition window, with observations from the incoming distribution progressively replacing the previous one."
    },
    recurrence: {
      windowX: 272,
      windowW: 88,
      nodes: [
        { cx: 294, cy: 48 },
        { cx: 318, cy: 35 },
        { cx: 340, cy: 54 }
      ],
      caption:
        "Phase 4 (Recurring Regime C1*): When a prior regime returns, prototype matching recognizes the stored C1 distribution and restores its archived classifier directly instead of retraining from scratch."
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

  // Repository ecosystem filter
  var repoButtons = document.querySelectorAll("[data-repo-filter]");
  var repoItems = document.querySelectorAll("#software .repo-row");

  repoButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-filter");
      repoButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });

      repoItems.forEach(function (item) {
        if (target === "all") {
          item.hidden = false;
          return;
        }
        var tags = (item.getAttribute("data-ecosystem") || "").split(" ");
        item.hidden = tags.indexOf(target) === -1;
      });
    });
  });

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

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
      windowW: 85,
      nodes: [
        { cx: 44, cy: 44 },
        { cx: 68, cy: 32 },
        { cx: 88, cy: 50 }
      ],
      caption:
        "Stable phase: incoming observations follow an initial stationary distribution. An online model updates sample by sample while prototype nodes map the active region of the feature space."
    },
    abrupt: {
      windowX: 105,
      windowW: 85,
      nodes: [
        { cx: 128, cy: 96 },
        { cx: 150, cy: 84 },
        { cx: 172, cy: 100 }
      ],
      caption:
        "Abrupt drift: a sudden external shock shifts the stream into a new operating regime at once. Drift monitors flag the error spike, archive the prior learner in concept history, and train a fresh model."
    },
    gradual: {
      windowX: 190,
      windowW: 85,
      nodes: [
        { cx: 212, cy: 80 },
        { cx: 234, cy: 66 },
        { cx: 256, cy: 72 }
      ],
      caption:
        "Gradual drift: the data-generating process transitions progressively into a third operating regime over an overlap window, with observations from the incoming distribution replacing the previous one."
    },
    recurrence: {
      windowX: 275,
      windowW: 85,
      nodes: [
        { cx: 298, cy: 44 },
        { cx: 320, cy: 32 },
        { cx: 342, cy: 50 }
      ],
      caption:
        "Recurring regime: when the stream returns to a previously observed operating state, prototype matching recognizes the stored distribution and restores its archived classifier directly instead of retraining from scratch."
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

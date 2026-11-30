document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initWorkflowTabs();
  initCommandFilters();
  initCopyButtons();
  initPrivacyDialog();
});

function initMobileNav() {
  const toggleBtn = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggleBtn || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("is-open");
    toggleBtn.setAttribute("aria-expanded", "false");
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeMenu();
      toggleBtn.focus();
    }
  });
}

function initWorkflowTabs() {
  const tablist = document.querySelector(".workflow-tabs");
  if (!tablist) return;

  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

  const activateTab = (nextTab, moveFocus = false) => {
    tabs.forEach((tab, index) => {
      const isSelected = tab === nextTab;
      tab.classList.toggle("is-active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
      tab.setAttribute("tabindex", isSelected ? "0" : "-1");
      if (panels[index]) {
        panels[index].hidden = !isSelected;
      }
    });

    if (moveFocus) {
      nextTab.focus();
    }
  };

  tablist.addEventListener("click", (event) => {
    const clickedTab = event.target.closest('[role="tab"]');
    if (clickedTab) {
      activateTab(clickedTab);
    }
  });

  tablist.addEventListener("keydown", (event) => {
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex === -1) return;

    let nextIndex = null;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      activateTab(tabs[nextIndex], true);
    }
  });
}

function initCommandFilters() {
  const filterBar = document.querySelector(".filter-bar");
  const grid = document.getElementById("command-grid");
  if (!filterBar || !grid) return;

  const chips = Array.from(filterBar.querySelectorAll(".filter-chip"));
  const cards = Array.from(grid.querySelectorAll(".cmd-card"));

  filterBar.addEventListener("click", (event) => {
    const chip = event.target.closest(".filter-chip");
    if (!chip) return;

    const category = chip.dataset.filter;

    chips.forEach((btn) => {
      const selected = btn === chip;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-pressed", String(selected));
    });

    cards.forEach((card) => {
      card.hidden = category !== "all" && card.dataset.category !== category;
    });
  });
}

function initCopyButtons() {
  const grid = document.getElementById("command-grid");
  const statusEl = document.getElementById("copy-status");
  if (!grid) return;

  grid.addEventListener("click", async (event) => {
    const btn = event.target.closest(".copy-btn");
    if (!btn) return;

    const commandText = btn.dataset.copy;
    if (!commandText) return;

    try {
      await navigator.clipboard.writeText(commandText);
      btn.textContent = "Copied";
      btn.classList.add("is-copied");
      if (statusEl) {
        statusEl.textContent = `Copied ${commandText} to clipboard.`;
      }
      window.setTimeout(() => {
        btn.textContent = "Copy";
        btn.classList.remove("is-copied");
      }, 1600);
    } catch {
      btn.textContent = "Select text";
      window.setTimeout(() => {
        btn.textContent = "Copy";
      }, 1600);
    }
  });
}

function initPrivacyDialog() {
  const dialog = document.getElementById("privacy-policy");
  const trigger = document.getElementById("privacy-link");
  if (!dialog || !trigger) return;

  const openDialog = (event) => {
    if (event) event.preventDefault();
    if (!dialog.open) {
      dialog.showModal();
    }
  };

  trigger.addEventListener("click", openDialog);

  if (window.location.hash === "#privacy-policy") {
    dialog.showModal();
  }

  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#privacy-policy" && !dialog.open) {
      dialog.showModal();
    }
  });

  // Allow clicking outside the dialog panel to dismiss without catching drag selections
  const isOutside = (event) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  let pressedOutside = false;
  dialog.addEventListener("pointerdown", (event) => {
    pressedOutside = isOutside(event);
  });
  dialog.addEventListener("pointerup", (event) => {
    if (pressedOutside && isOutside(event)) {
      dialog.close();
    }
  });
}

/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

var UnderfoxTabBoard = {
  pref: "browser.underfox.tabBoard.enabled",
  events: [
    "TabOpen",
    "TabClose",
    "TabSelect",
    "TabAttrModified",
    "TabMove",
    "TabHide",
    "TabShow",
    "TabPinned",
    "TabUnpinned",
    "TabGrouped",
    "TabUngrouped",
    "TabGroupCreate",
    "TabGroupRemoved",
    "TabGroupUpdate",
    "SSTabRestored",
  ],

  init() {
    this.root = document.getElementById("underfox-tab-board");
    if (!this.root || !window.toolbar.visible) {
      return;
    }
    this.toggle = document.getElementById("underfox-board-toggle");
    this.columns = document.getElementById("underfox-board-columns");
    this.moveMenu = document.getElementById("underfox-board-move");
    this.toggle.addEventListener("click", event => {
      if (!event.detail || !this.pulled) {
        this.setExpanded(!this.expanded);
      }
    });
    this.toggle.addEventListener("pointerdown", event => {
      if (event.button !== 0) {
        return;
      }
      this.pulled = false;
      this.startY = event.clientY;
      this.toggle.setPointerCapture(event.pointerId);
    });
    this.toggle.addEventListener("pointermove", event => {
      if (this.startY == null || this.pulled) {
        return;
      }
      const distance = this.startY - event.clientY;
      if (Math.abs(distance) >= 24) {
        this.pulled = true;
        this.setExpanded(distance > 0);
      }
    });
    this.toggle.addEventListener("lostpointercapture", () => {
      this.startY = null;
    });
    this.moveMenu.addEventListener("change", () => {
      const index = Number(this.moveMenu.value);
      if (this.moveMenu.value !== "" && index < this.destinations.length) {
        this.moveTab(gBrowser.selectedTab, this.destinations[index]);
      }
      this.moveMenu.selectedIndex = 0;
    });

    this.updateVisibility = () => {
      this.root.hidden = !Services.prefs.getBoolPref(this.pref, false);
      if (!this.root.hidden) {
        this.render();
      }
    };
    Services.prefs.addObserver(this.pref, this.updateVisibility);
    for (const type of this.events) {
      gBrowser.tabContainer.addEventListener(type, this);
    }
    window.addEventListener(
      "unload",
      () => Services.prefs.removeObserver(this.pref, this.updateVisibility),
      { once: true }
    );
    this.updateVisibility();
  },

  handleEvent() {
    if (this.root.hidden || this.draggedTab || this.renderFrame) {
      return;
    }
    this.renderFrame = requestAnimationFrame(() => {
      this.renderFrame = 0;
      if (!this.root.hidden && !this.draggedTab) {
        this.render();
      }
    });
  },

  setExpanded(expanded) {
    this.expanded = expanded;
    this.root.toggleAttribute("expanded", expanded);
    this.toggle.setAttribute("aria-expanded", String(expanded));
    document.l10n.setAttributes(
      this.toggle,
      expanded ? "underfox-board-collapse" : "underfox-board-expand"
    );
    if (!expanded && document.activeElement === this.moveMenu) {
      this.toggle.focus();
    }
    this.moveMenu.hidden = !expanded;
  },

  canMove(tab) {
    return tab?.isConnected && !tab.closing && !tab.pinned && !tab.splitview;
  },

  moveTab(tab, group, anchor) {
    if (
      !this.canMove(tab) ||
      tab === anchor ||
      (group && !group.isConnected)
    ) {
      return;
    }

    const before =
      anchor?.isConnected &&
      !anchor.closing &&
      (anchor.group ?? null) === group
        ? anchor
        : null;

    if (group) {
      gBrowser.moveTabToExistingGroup(tab, group);
      if (!before) {
        const lastTab = group.tabs.at(-1);
        if (lastTab && lastTab !== tab) {
          gBrowser.moveTabAfter(tab, lastTab);
        }
      }
    } else {
      gBrowser.ungroupTab(tab);
    }

    if (before || !group) {
      gBrowser.moveTabBefore(tab, before);
    }
    this.handleEvent();
  },

  createTabButton(tab) {
    const button = document.createElementNS(
      "http://www.w3.org/1999/xhtml",
      "button"
    );
    button.type = "button";
    button.textContent = tab.label;
    button.title = tab.label;
    button.setAttribute("aria-pressed", String(tab === gBrowser.selectedTab));
    button.addEventListener("click", () => {
      if (tab.isConnected && !tab.closing) {
        if (tab.group?.collapsed) {
          tab.group.collapsed = false;
        }
        gBrowser.selectedTab = tab;
      }
    });
    button.draggable = this.canMove(tab);
    button.addEventListener("dragstart", event => {
      if (!this.canMove(tab)) {
        event.preventDefault();
        return;
      }
      this.draggedTab = tab;
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("application/x-underfox-tab", "tab");
    });
    button.addEventListener("dragend", () => {
      this.draggedTab = null;
      this.handleEvent();
    });
    return button;
  },

  render() {
    const focused = this.buttons?.get(document.activeElement);
    this.buttons = new Map();
    const fragment = document.createDocumentFragment();
    const menuFocus = document.activeElement === this.moveMenu;
    const placeholder = new Option("", "");
    document.l10n.setAttributes(placeholder, "underfox-board-move-placeholder");
    this.moveMenu.replaceChildren(placeholder);
    this.destinations = [];

    const columns = new Map();
    for (const tab of gBrowser.tabs) {
      if (tab.hidden || tab.closing) {
        continue;
      }
      const key = tab.pinned ? "pinned" : (tab.group ?? null);
      if (!columns.has(key)) {
        columns.set(key, []);
      }
      columns.get(key).push(tab);
    }
    if (!columns.has(null)) {
      columns.set(null, []);
    }

    for (const [group, tabs] of columns) {
      const column = document.createElementNS(
        "http://www.w3.org/1999/xhtml",
        "section"
      );
      const label = document.createElementNS(
        "http://www.w3.org/1999/xhtml",
        "h2"
      );
      const option = new Option("", String(this.destinations.length));
      if (group && group !== "pinned") {
        column.style.setProperty(
          "--underfox-group-color",
          `var(--tab-group-color-${group.color})`
        );
      }
      if (group?.label) {
        label.textContent = option.textContent = group.label;
      } else {
        const id = group
          ? group === "pinned"
            ? "underfox-board-pinned"
            : "underfox-board-unnamed-group"
          : "underfox-board-ungrouped";
        document.l10n.setAttributes(label, id);
        document.l10n.setAttributes(option, id);
      }
      column.append(label);
      for (const tab of tabs) {
        const button = this.createTabButton(tab);
        this.buttons.set(button, tab);
        column.append(button);
      }
      if (group !== "pinned") {
        this.destinations.push(group);
        option.disabled = group === (gBrowser.selectedTab.group ?? null);
        this.moveMenu.append(option);
        column.addEventListener("dragover", event => {
          if (this.draggedTab) {
            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
          }
        });
        column.addEventListener("drop", event => {
          if (!this.draggedTab) {
            return;
          }
          event.preventDefault();
          const tab = this.draggedTab;
          this.draggedTab = null;
          const anchor = this.buttons.get(event.target.closest("button"));
          this.moveTab(tab, group, anchor);
          this.handleEvent();
        });
      }
      fragment.append(column);
    }
    const scrollLeft = this.columns.scrollLeft;
    this.columns.replaceChildren(fragment);
    this.columns.scrollLeft = scrollLeft;
    this.moveMenu.disabled = !this.canMove(gBrowser.selectedTab);
    if (menuFocus && this.moveMenu.disabled) {
      this.toggle.focus();
    } else if (focused) {
      const button = [...this.buttons].find(([, tab]) => tab === focused)?.[0];
      (button ?? this.toggle).focus({ preventScroll: true });
    }
  },
};

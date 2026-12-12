export interface ResourceItem {
  id?: string;
  title?: string;
  summary?: string;
  url?: string;
  image?: string;
  category?: string;
  tags?: string[];
  updatedAt?: string;
}

export interface ResourceDirectoryOptions {
  manifestUrl?: string;
  fallbackSelector?: string;
  chipsId?: string;
  searchId?: string;
  statusId?: string;
  gridId?: string;
  autoInit?: boolean;
}

type ManifestPayload = ResourceItem[] | { items?: ResourceItem[] };

export class ResourceDirectory {
  private manifestUrl: string;
  private fallbackSelector: string;
  private allItems: ResourceItem[] = [];
  private selectedCategory: string = "All";
  private searchQuery: string = "";

  private chipsEl: HTMLElement | null;
  private searchEl: HTMLInputElement | null;
  private statusEl: HTMLElement | null;
  private gridEl: HTMLElement | null;

  constructor(options: ResourceDirectoryOptions = {}) {
    this.manifestUrl = options.manifestUrl || "./index.json";
    this.fallbackSelector = options.fallbackSelector || "fallback-index-json";

    this.chipsEl = document.getElementById(options.chipsId || "category-chips");
    this.searchEl = document.getElementById(
      options.searchId || "search-input"
    ) as HTMLInputElement | null;
    this.statusEl = document.getElementById(options.statusId || "status");
    this.gridEl = document.getElementById(options.gridId || "resource-grid");

    this.bindEvents();

    if (options.autoInit !== false) {
      this.init();
    }
  }

  public init(): void {
    this.loadManifest(this.manifestUrl);
  }

  public setCategory(category: string): void {
    this.selectedCategory = category;
    this.renderChips();
    this.renderCards();
  }

  public setSearchQuery(query: string): void {
    this.searchQuery = query;
    this.renderCards();
  }

  private escapeHtml(value: unknown): string {
    if (value === null || value === undefined) {
      return "";
    }
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  private trimStr(value: unknown): string {
    return String(value || "").replace(/^\s+|\s+$/g, "");
  }

  private isArray(value: unknown): value is ResourceItem[] {
    return Object.prototype.toString.call(value) === "[object Array]";
  }

  private extractItems(parsed: ManifestPayload): ResourceItem[] {
    if (this.isArray(parsed)) {
      return parsed;
    }
    if (parsed && this.isArray(parsed.items)) {
      return parsed.items;
    }
    return [];
  }

  private getFallbackItems(): ResourceItem[] {
    var el = document.getElementById(this.fallbackSelector);
    if (!el) {
      return [];
    }
    var raw = el.textContent || el.innerText || "[]";
    var parsed = JSON.parse(raw) as ManifestPayload;
    return this.extractItems(parsed);
  }

  private getCategories(items: ResourceItem[]): string[] {
    var seen: { [key: string]: boolean } = {};
    var list: string[] = ["All"];
    var i: number;
    var cat: string | undefined;

    for (i = 0; i < items.length; i++) {
      cat = items[i].category;
      if (cat && !seen[cat]) {
        seen[cat] = true;
        list.push(cat);
      }
    }
    return list;
  }

  private renderChips(): void {
    if (!this.chipsEl) {
      return;
    }
    var categories = this.getCategories(this.allItems);
    var html = "";
    var i: number;
    var cat: string;
    var cls: string;

    for (i = 0; i < categories.length; i++) {
      cat = categories[i];
      cls = cat === this.selectedCategory ? "chip active" : "chip";
      html +=
        '<button type="button" class="' +
        cls +
        '" data-category="' +
        this.escapeHtml(cat) +
        '">' +
        this.escapeHtml(cat) +
        "</button>";
    }
    this.chipsEl.innerHTML = html;
  }

  private filterItems(): ResourceItem[] {
    var q = this.trimStr(this.searchQuery).toLowerCase();
    var results: ResourceItem[] = [];
    var i: number;
    var item: ResourceItem;
    var haystack: string;
    var tagsText: string;

    for (i = 0; i < this.allItems.length; i++) {
      item = this.allItems[i];
      if (
        this.selectedCategory !== "All" &&
        item.category !== this.selectedCategory
      ) {
        continue;
      }
      if (q) {
        tagsText =
          item.tags && item.tags.length ? item.tags.join(" ") : "";
        haystack = [
          item.title || "",
          item.summary || "",
          item.category || "",
          tagsText,
        ]
          .join(" ")
          .toLowerCase();

        if (haystack.indexOf(q) === -1) {
          continue;
        }
      }
      results.push(item);
    }
    return results;
  }

  private renderCards(): void {
    if (!this.gridEl) {
      return;
    }

    var filtered = this.filterItems();
    var html = "";
    var i: number;
    var j: number;
    var item: ResourceItem;
    var bannerHtml: string;
    var tagsHtml: string;

    if (filtered.length === 0) {
      this.gridEl.innerHTML =
        '<div class="status-msg">No matching resources found.</div>';
      return;
    }

    for (i = 0; i < filtered.length; i++) {
      item = filtered[i];

      bannerHtml = '<div class="card-banner">';
      if (item.image) {
        bannerHtml +=
          '<img src="' +
          this.escapeHtml(item.image) +
          '" alt="' +
          this.escapeHtml(item.title || "") +
          '" onerror="this.style.display=\'none\';" />';
      }
      if (item.category) {
        bannerHtml +=
          '<span class="card-badge">' +
          this.escapeHtml(item.category) +
          "</span>";
      }
      bannerHtml += "</div>";

      tagsHtml = "";
      if (item.tags && item.tags.length) {
        tagsHtml += '<div class="tag-list">';
        for (j = 0; j < item.tags.length; j++) {
          tagsHtml +=
            '<span class="tag">#' +
            this.escapeHtml(item.tags[j]) +
            "</span>";
        }
        tagsHtml += "</div>";
      }

      html +=
        '<div class="card-col">' +
        '<a class="card" href="' +
        this.escapeHtml(item.url || "#") +
        '">' +
        bannerHtml +
        '<div class="card-body">' +
        '<div class="card-meta">' +
        '<span class="card-cat">' +
        this.escapeHtml(item.category || "") +
        "</span>" +
        '<span class="card-date">' +
        this.escapeHtml(item.updatedAt || "") +
        "</span>" +
        '<div class="clearfix"></div>' +
        "</div>" +
        '<h2 class="card-title">' +
        this.escapeHtml(item.title || "Untitled") +
        "</h2>" +
        '<p class="card-summary">' +
        this.escapeHtml(item.summary || "") +
        "</p>" +
        tagsHtml +
        "</div>" +
        "</a>" +
        "</div>";
    }

    this.gridEl.innerHTML = html;
  }

  private applyItems(items: ResourceItem[], message: string): void {
    this.allItems = items;
    if (this.statusEl) {
      this.statusEl.innerHTML = this.escapeHtml(message);
    }
    this.renderChips();
    this.renderCards();
  }

  public loadManifest(url: string): void {
    var self = this;
    var xhr = new XMLHttpRequest();
    xhr.open("GET", url, true);
    xhr.onreadystatechange = function () {
      var parsed: ManifestPayload;
      var items: ResourceItem[];
      if (xhr.readyState !== 4) {
        return;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          parsed = JSON.parse(xhr.responseText) as ManifestPayload;
          items = self.extractItems(parsed);
          self.applyItems(
            items,
            "Loaded " + items.length + " items from " + url + "."
          );
          return;
        } catch (err) {
          var errMsg = err instanceof Error ? err.message : String(err);
          self.applyItems(
            self.getFallbackItems(),
            "Showing demo data (index.json parse error: " + errMsg + ")."
          );
          return;
        }
      }

      self.applyItems(
        self.getFallbackItems(),
        "Showing demo data (could not load " + url + ", HTTP " + xhr.status + ")."
      );
    };
    xhr.send(null);
  }

  private bindEvents(): void {
    var self = this;

    if (this.chipsEl) {
      this.chipsEl.onclick = function (e: MouseEvent) {
        var evt = e || (window.event as unknown as MouseEvent);
        var target = (evt ? evt.target : null) as HTMLElement | null;
        var cat = target ? target.getAttribute("data-category") : null;
        if (cat) {
          self.setCategory(cat);
        }
      };
    }

    if (this.searchEl) {
      this.searchEl.onkeyup = function () {
        self.setSearchQuery(self.searchEl ? self.searchEl.value : "");
      };
      this.searchEl.onchange = function () {
        self.setSearchQuery(self.searchEl ? self.searchEl.value : "");
      };
    }
  }
}

// Auto-instantiate when loaded directly in a page with default DOM IDs
if (typeof window !== "undefined") {
  var win = window as unknown as {
    __resourceDirectoryInstance?: ResourceDirectory;
    ResourceDirectory?: typeof ResourceDirectory;
  };
  win.ResourceDirectory = ResourceDirectory;

  var start = function () {
    if (!win.__resourceDirectoryInstance) {
      win.__resourceDirectoryInstance = new ResourceDirectory();
    }
  };

  if (document.readyState === "loading" && document.addEventListener) {
    document.addEventListener("DOMContentLoaded", start, false);
  } else {
    start();
  }
}

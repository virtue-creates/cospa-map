(() => {
  "use strict";

  const STORAGE_KEY = "cospa_map_state_v1";

  const SITUATIONS = [
    "1人サク飯",
    "ガッツリランチ",
    "せんべろ・飲み会",
    "デート高見え",
    "週末ご褒美",
  ];

  const GENRES = [
    "海鮮・寿司",
    "肉・焼肉・とんかつ",
    "居酒屋・せんべろ",
    "中華・町中華",
    "定食・洋食",
    "イタリアン・ビストロ・その他",
  ];

  const BUDGETS = ["〜1,000円", "1,000〜2,000円", "2,000〜4,000円", "4,000円〜"];
  const COSPA_TAGS = ["原価バグ", "ボリューム爆発", "せんべろ神", "高見え最強"];

  const AREA_DEFAULT_COORDS = {
    新橋: [35.6662, 139.7583],
    銀座: [35.6721, 139.7668],
    神田: [35.6917, 139.7709],
    "日本橋・東京駅": [35.6824, 139.7736],
    "人形町・水天宮": [35.6863, 139.7823],
    秋葉原: [35.6984, 139.7731],
    門前仲町: [35.6719, 139.7959],
    北千住: [35.7497, 139.8049],
    錦糸町: [35.6967, 139.8144],
    新宿: [35.6915, 139.7004],
    渋谷: [35.6581, 139.7016],
    恵比寿: [35.6467, 139.7101],
    "目黒・中目黒": [35.6339, 139.7158],
    五反田: [35.6264, 139.7234],
    大井町: [35.6061, 139.7349],
    蒲田: [35.5625, 139.7161],
    上野: [35.712, 139.7765],
    御徒町: [35.7074, 139.7747],
    浅草: [35.7126, 139.7966],
    池袋: [35.7295, 139.7109],
    赤羽: [35.7782, 139.7209],
    品川: [35.6291, 139.7426],
    "浜松町・大門": [35.6566, 139.7552],
    六本木: [35.6622, 139.7341],
    赤坂: [35.6708, 139.7297],
    中目黒: [35.6461, 139.7001],
    三軒茶屋: [35.6435, 139.6694],
    "表参道・原宿": [35.6665, 139.7051],
    代々木上原: [35.6695, 139.6813],
    "神楽坂・飯田橋": [35.704, 139.7359],
    "渋谷・奥渋": [35.6625, 139.6952],
    "代官山・池尻大橋": [35.6472, 139.7018],
    "銀座・日比谷": [35.6705, 139.769],
    荻窪: [35.7022, 139.619],
    立川: [35.6991, 139.4148],
    町田: [35.5509, 139.4318],
    亀戸: [35.6994, 139.8262],
    十条: [35.761, 139.7218],
    巣鴨: [35.7384, 139.7332],
    月島: [35.6626, 139.7805],
    蔵前: [35.7057, 139.7883],
    吉祥寺: [35.7031, 139.5798],
    中野: [35.7058, 139.6658],
    高円寺: [35.7053, 139.6497],
    下北沢: [35.6616, 139.6682],
    横浜: [35.4658, 139.6223],
    横浜駅西口: [35.4667, 139.6198],
    横浜駅東口: [35.4621, 139.6223],
    みなとみらい: [35.4547, 139.6416],
    野毛: [35.4485, 139.6311],
    "野毛・桜木町": [35.4485, 139.6311],
    桜木町: [35.4508, 139.6311],
    関内: [35.4438, 139.6368],
    "関内・馬車道": [35.4469, 139.6364],
    馬車道: [35.4496, 139.636],
    中華街: [35.4426, 139.6458],
    横浜中華街: [35.4426, 139.6458],
    川崎: [35.5308, 139.6969],
    鶴見: [35.5085, 139.6761],
    武蔵小杉: [35.5765, 139.6596],
    "元住吉・武蔵小杉": [35.5659, 139.6517],
    "新丸子・武蔵小杉": [35.5805, 139.662],
    新丸子: [35.5805, 139.662],
    溝の口: [35.5997, 139.6104],
    大船: [35.3541, 139.5313],
    戸塚: [35.4009, 139.5342],
    本厚木: [35.4394, 139.3644],
    相模大野: [35.5324, 139.4378],
    平塚: [35.3277, 139.3497],
    藤沢: [35.3388, 139.4876],
    "藤沢・湘南": [35.3388, 139.4876],
    鎌倉: [35.3192, 139.5504],
    "鎌倉・湘南": [35.3192, 139.5504],
    "小田原・湘南": [35.241, 139.1491],
    築地: [35.6646, 139.7722],
    神保町: [35.6973, 139.7572],
    飯田橋: [35.6989, 139.7445],
    高田馬場: [35.7144, 139.7033],
    "押上・曳舟": [35.7064, 139.8057],
    "浅草橋・馬喰町": [35.6986, 139.7868],
    自由が丘: [35.6064, 139.6709],
    学芸大学: [35.6299, 139.6847],
    経堂: [35.6508, 139.6375],
    調布: [35.6518, 139.5456],
    上大岡: [35.4091, 139.595],
    "日吉・綱島": [35.5533, 139.6458],
    海老名: [35.4703, 139.3888],
    茅ヶ崎: [35.3287, 139.406],
    横須賀中央: [35.279, 139.6699],
    阿佐ヶ谷: [35.7123, 139.6402],
    "白楽・六角橋": [35.4876, 139.6264],
  };

  const state = {
    baseSpots: [],
    customSpots: [],
    favorites: {},
    visited: {},
    memos: {},
    videoUrls: {},
    theme: "light",
    selectedId: null,
    mobileView: "map",
    filters: {
      query: "",
      pref: "ALL",
      area: "ALL",
      situation: "ALL",
      genre: "ALL",
      budget: "ALL",
      cospaTag: "ALL",
      status: "ALL",
      inBounds: false,
      sort: "score",
    },
  };

  let map = null;
  let tileLayer = null;
  let vectorBaseLayer = null;
  let markersLayer = null;
  let userLocationMarker = null;
  let tileProviderIdx = 0;
  let tileErrorCount = 0;
  let tileLoadedCount = 0;
  const markerById = new Map();
  let toastTimer = null;
  let gachaTimer = null;

  // ---------- Helpers ----------
  function isMobileViewport() {
    return window.matchMedia("(max-width: 919px)").matches;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function tagVariant(tag) {
    if (tag === "原価バグ") return "bug";
    if (tag === "せんべろ神") return "senbero";
    if (tag === "ボリューム爆発") return "volume";
    return "luxury";
  }

  function shortPinLabel(spot) {
    const num = Number(spot.budgetMin);
    if (Number.isFinite(num) && num > 0) {
      return `¥${num.toLocaleString("ja-JP")}`;
    }
    return `${spot.cospaScore || 90}`;
  }

  function getSpotVideoUrl(spot) {
    const saved = (state.videoUrls && state.videoUrls[spot.id]) || "";
    if (saved && /^https?:\/\//i.test(saved)) return saved;
    if (spot.youtubeUrl && /^https?:\/\//i.test(spot.youtubeUrl)) return spot.youtubeUrl;
    return "";
  }

  function extractYouTubeInfo(url) {
    if (!url) return null;
    try {
      const u = new URL(url);
      const host = u.hostname.replace(/^www\./, "");
      if (host === "youtu.be") {
        const id = u.pathname.split("/").filter(Boolean)[0];
        return id ? { id, isShort: false } : null;
      }
      if (host.endsWith("youtube.com")) {
        const shortsMatch = u.pathname.match(/^\/shorts\/([A-Za-z0-9_-]{6,})/);
        if (shortsMatch) return { id: shortsMatch[1], isShort: true };
        const embedMatch = u.pathname.match(/^\/embed\/([A-Za-z0-9_-]{6,})/);
        if (embedMatch) return { id: embedMatch[1], isShort: false };
        const v = u.searchParams.get("v");
        if (v) return { id: v, isShort: false };
      }
    } catch {
      return null;
    }
    return null;
  }

  function buildYouTubeUrl(spot) {
    const direct = getSpotVideoUrl(spot);
    if (direct) return direct;
    const q = `${spot.name} ${spot.area} #shorts`;
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=EgIYAQ%3D%3D`;
  }

  function buildGoogleMapsUrl(spot) {
    const q = `${spot.name} ${spot.address || spot.area}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  }

  function buildInstagramUrl(spot) {
    const q = `site:instagram.com "${spot.name}" ${spot.area}`;
    return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
  }

  function buildShareUrl(spot) {
    const url = new URL(window.location.href);
    url.searchParams.set("spot", spot.id);
    return url.toString();
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2400);
  }

  // ---------- Persistence ----------
  function loadPersistedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.favorites && typeof parsed.favorites === "object") state.favorites = parsed.favorites;
      if (parsed.visited && typeof parsed.visited === "object") state.visited = parsed.visited;
      if (parsed.memos && typeof parsed.memos === "object") state.memos = parsed.memos;
      if (parsed.videoUrls && typeof parsed.videoUrls === "object") state.videoUrls = parsed.videoUrls;
      if (Array.isArray(parsed.customSpots)) state.customSpots = parsed.customSpots;
      if (parsed.theme === "light" || parsed.theme === "dark") state.theme = parsed.theme;
    } catch {
      // Ignore malformed storage
    }
  }

  function savePersistedState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          favorites: state.favorites,
          visited: state.visited,
          memos: state.memos,
          videoUrls: state.videoUrls,
          customSpots: state.customSpots,
          theme: state.theme,
        })
      );
    } catch {
      showToast("ローカル保存に失敗しました");
    }
  }

  function getAllSpots() {
    return [...state.customSpots, ...state.baseSpots];
  }

  function getFilteredSpots() {
    const f = state.filters;
    const q = f.query.trim().toLowerCase();

    const filtered = getAllSpots().filter((spot) => {
      if (f.pref !== "ALL" && spot.prefecture !== f.pref) return false;
      if (f.area !== "ALL" && spot.area !== f.area) return false;
      if (f.genre !== "ALL" && spot.genre !== f.genre) return false;
      if (f.budget !== "ALL" && spot.budgetTier !== f.budget) return false;
      if (f.cospaTag !== "ALL" && spot.cospaTag !== f.cospaTag) return false;
      if (f.situation !== "ALL" && !(spot.situations || []).includes(f.situation)) return false;

      if (f.status === "fav" && !state.favorites[spot.id]) return false;
      if (f.status === "visited" && !state.visited[spot.id]) return false;
      if (f.status === "custom" && !spot.isCustom) return false;

      if (f.inBounds && map) {
        const bounds = map.getBounds();
        if (!Number.isFinite(Number(spot.lat)) || !Number.isFinite(Number(spot.lng))) return false;
        if (!bounds.contains([Number(spot.lat), Number(spot.lng)])) return false;
      }

      if (q) {
        const haystack = [
          spot.name,
          spot.prefecture,
          spot.area,
          spot.station,
          spot.address,
          spot.genre,
          spot.signatureMenu,
          spot.signaturePrice,
          spot.catchCopy,
          spot.reason,
          spot.tips,
          state.memos[spot.id] || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    filtered.sort((a, b) => {
      if (f.sort === "priceAsc") {
        return (a.budgetMin || 99999) - (b.budgetMin || 99999) || (b.cospaScore || 0) - (a.cospaScore || 0);
      }
      if (f.sort === "area") {
        return `${a.prefecture}${a.area}`.localeCompare(`${b.prefecture}${b.area}`, "ja");
      }
      return (b.cospaScore || 0) - (a.cospaScore || 0);
    });

    return filtered;
  }

  // ---------- Theme ----------
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#171a21" : "#ffffff");
    const themeLabel = document.getElementById("theme-label");
    if (themeLabel) themeLabel.textContent = theme === "dark" ? "ライトモードに切替" : "ダークモードに切替";
    updateMapTiles();
  }

  // ---------- Mobile View Toggle ----------
  function setMobileView(view) {
    state.mobileView = view;
    const workspace = document.getElementById("workspace");
    if (workspace) workspace.setAttribute("data-mobile-view", view);

    const label = document.getElementById("mobile-switch-label");
    const icon = document.getElementById("mobile-switch-icon");
    if (label && icon) {
      if (view === "list") {
        label.textContent = "地図を見る";
        icon.innerHTML = '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z"/><path d="M9 4v13.5M15 6.5V20"/>';
      } else {
        label.textContent = "リストを見る";
        icon.innerHTML = '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>';
      }
    }

    if (view === "map" && map) {
      setTimeout(() => map.invalidateSize(), 100);
    }
  }

  // ---------- Map ----------
  function initMap() {
    const mapEl = document.getElementById("map");
    const fallbackEl = document.getElementById("map-fallback");
    if (!mapEl || typeof window.L === "undefined") {
      if (fallbackEl) fallbackEl.hidden = false;
      return;
    }

    map = window.L.map(mapEl, {
      center: [35.58, 139.68],
      zoom: 10,
      zoomControl: true,
    });

    updateMapTiles();
    markersLayer = window.L.layerGroup().addTo(map);

    map.on("zoomend", () => {
      renderMapMarkers(getFilteredSpots(), false);
    });

    map.on("moveend", () => {
      if (state.filters.inBounds) {
        renderAll({ fitBounds: false });
      }
    });

    map.on("click", () => {
      if (state.selectedId) {
        state.selectedId = null;
        renderPreviewCard(null);
        document.querySelectorAll(".spot-card.is-selected").forEach((el) => el.classList.remove("is-selected"));
        renderMapMarkers(getFilteredSpots(), false);
      }
    });

    const handleViewportResize = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
      if (map) map.invalidateSize();
    };
    window.addEventListener("resize", handleViewportResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", handleViewportResize);
    }
  }

  function renderVectorBaseLayer() {
    if (!map || typeof window.L === "undefined") return;
    if (vectorBaseLayer) {
      map.removeLayer(vectorBaseLayer);
      vectorBaseLayer = null;
    }
    const isLight = state.theme === "light";
    const layer = window.L.layerGroup();

    const waterStyle = {
      color: isLight ? "#93c5fd" : "#1e3a5f",
      weight: 1.5,
      fillColor: isLight ? "#e0f2fe" : "#0c192c",
      fillOpacity: 0.9,
      interactive: false,
    };

    window.L.polygon(
      [
        [35.665, 139.87], [35.645, 139.81], [35.648, 139.775], [35.62, 139.752],
        [35.585, 139.752], [35.55, 139.782], [35.525, 139.765], [35.485, 139.705],
        [35.455, 139.65], [35.435, 139.655], [35.395, 139.645], [35.34, 139.648],
        [35.29, 139.685], [35.22, 139.72], [35.22, 140.02], [35.66, 140.0],
      ],
      waterStyle
    ).addTo(layer);

    window.L.polygon(
      [
        [35.26, 139.12], [35.31, 139.25], [35.318, 139.35], [35.316, 139.42],
        [35.308, 139.485], [35.306, 139.545], [35.29, 139.575], [35.24, 139.61],
        [35.14, 139.63], [35.08, 139.63], [35.08, 139.12],
      ],
      waterStyle
    ).addTo(layer);

    const railStyle = {
      color: isLight ? "rgba(100,116,139,0.34)" : "rgba(148,163,184,0.22)",
      weight: 1.8,
      dashArray: "5 5",
      interactive: false,
    };
    window.L.polyline(
      [
        [35.681, 139.767], [35.628, 139.739], [35.562, 139.716], [35.531, 139.697],
        [35.466, 139.622], [35.401, 139.534], [35.354, 139.531], [35.339, 139.488], [35.328, 139.350],
      ],
      railStyle
    ).addTo(layer);

    vectorBaseLayer = layer.addTo(map);
  }

  function updateMapTiles() {
    if (!map || typeof window.L === "undefined") return;
    if (tileLayer) {
      map.removeLayer(tileLayer);
      tileLayer = null;
    }

    renderVectorBaseLayer();

    const providers = [
      {
        url: "https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png",
        opts: { attribution: "地理院タイル（国土地理院）", maxZoom: 18, minZoom: 5 },
      },
      {
        url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        opts: { attribution: "&copy; OpenStreetMap contributors", maxZoom: 19 },
      },
    ];

    if (tileProviderIdx >= providers.length) return;

    tileErrorCount = 0;
    tileLoadedCount = 0;
    const provider = providers[tileProviderIdx];
    tileLayer = window.L.tileLayer(provider.url, provider.opts).addTo(map);
    tileLayer.on("tileload", () => {
      tileLoadedCount += 1;
      if (tileLoadedCount >= 2 && vectorBaseLayer) {
        map.removeLayer(vectorBaseLayer);
        vectorBaseLayer = null;
      }
    });
    tileLayer.on("tileerror", () => {
      tileErrorCount += 1;
      if (tileLoadedCount === 0 && tileErrorCount >= 4) {
        tileProviderIdx += 1;
        updateMapTiles();
      }
    });
  }

  function renderMapMarkers(spots, shouldFitBounds = false) {
    if (!map || !markersLayer || typeof window.L === "undefined") return;
    markersLayer.clearLayers();
    markerById.clear();

    const bounds = [];
    const compactMode = map.getZoom() < 12 && spots.length > 18;

    spots.forEach((spot) => {
      if (!Number.isFinite(Number(spot.lat)) || !Number.isFinite(Number(spot.lng))) return;
      const lat = Number(spot.lat);
      const lng = Number(spot.lng);
      bounds.push([lat, lng]);

      const variant = tagVariant(spot.cospaTag);
      const isFav = !!state.favorites[spot.id];
      const isActive = state.selectedId === spot.id;
      const label = shortPinLabel(spot);
      const useDot = compactMode && !isActive;

      const icon = window.L.divIcon({
        className: "cospa-marker-wrap",
        html: useDot
          ? `<div class="cospa-pin cospa-pin--${variant} cospa-pin--dot">${isFav ? "★" : ""}</div>`
          : `<div class="cospa-pin cospa-pin--${variant}${isActive ? " is-active" : ""}">${isFav ? "★ " : ""}${escapeHtml(label)}</div>`,
        iconSize: [0, 0],
      });

      const marker = window.L.marker([lat, lng], {
        icon,
        zIndexOffset: isActive ? 800 : 0,
      });

      if (useDot) {
        marker.bindTooltip(`${spot.name}（${spot.signaturePrice}）`, { direction: "top", offset: [0, -8] });
      }

      if (!isMobileViewport()) {
        const popupHtml = `
          <div class="popup-box">
            <p class="popup-title">${escapeHtml(spot.name)}</p>
            <p class="popup-meta">${escapeHtml(spot.area)} ・ ${escapeHtml(spot.station || "")}</p>
            <p class="popup-menu">${escapeHtml(spot.signatureMenu)}（${escapeHtml(spot.signaturePrice)}）</p>
            <div class="popup-actions">
              <button type="button" class="popup-btn popup-btn--primary" data-popup-detail="${escapeHtml(spot.id)}">詳細</button>
              <a class="popup-btn" href="${buildYouTubeUrl(spot)}" target="_blank" rel="noopener noreferrer">ショート</a>
              <a class="popup-btn" href="${buildGoogleMapsUrl(spot)}" target="_blank" rel="noopener noreferrer">地図</a>
            </div>
          </div>
        `;
        marker.bindPopup(popupHtml, { closeButton: true, maxWidth: 270 });
      }

      marker.on("click", (ev) => {
        window.L.DomEvent.stopPropagation(ev);
        selectSpot(spot.id, { scrollCard: true, flyTo: false });
      });

      marker.addTo(markersLayer);
      markerById.set(spot.id, marker);
    });

    if (shouldFitBounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    }
  }

  function renderPreviewCard(spot) {
    const el = document.getElementById("map-preview-card");
    if (!el) return;
    if (!spot || !isMobileViewport()) {
      el.hidden = true;
      return;
    }

    const variant = tagVariant(spot.cospaTag);
    const isFav = !!state.favorites[spot.id];
    el.hidden = false;
    el.innerHTML = `
      <div class="preview-top">
        <div style="min-width:0;">
          <div class="preview-eyebrow">
            <span class="card-tag-label card-tag-label--${variant}">${escapeHtml(spot.cospaTag)}</span>
            <span>·</span>
            <span>${escapeHtml(spot.area)}</span>
            <span>·</span>
            <span>${escapeHtml(spot.genre)}</span>
          </div>
          <h3 class="preview-name">${escapeHtml(spot.name)}</h3>
        </div>
        <span class="score-pill">${escapeHtml(spot.cospaScore || 90)}</span>
      </div>
      <div class="preview-menu">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(spot.signatureMenu)}</span>
        <span class="preview-price">${escapeHtml(spot.signaturePrice)}</span>
      </div>
      <div class="preview-actions">
        <button type="button" class="btn btn--primary btn--sm" data-popup-detail="${escapeHtml(spot.id)}" style="flex:1;">詳細を見る</button>
        <a class="btn btn--sm" href="${buildYouTubeUrl(spot)}" target="_blank" rel="noopener noreferrer" data-stop-card>ショート</a>
        <a class="btn btn--sm" href="${buildGoogleMapsUrl(spot)}" target="_blank" rel="noopener noreferrer" data-stop-card>Googleマップ</a>
        <button type="button" class="icon-btn" data-preview-fav="${escapeHtml(spot.id)}" aria-label="行きたい">${isFav ? "★" : "☆"}</button>
      </div>
    `;
  }

  function selectSpot(id, options = { scrollCard: false, flyTo: true }) {
    state.selectedId = id;
    const spot = getAllSpots().find((s) => s.id === id);
    if (!spot) return;

    document.querySelectorAll(".spot-card").forEach((el) => {
      el.classList.toggle("is-selected", el.dataset.id === id);
    });

    if (options.scrollCard && !isMobileViewport()) {
      const card = document.querySelector(`.spot-card[data-id="${CSS.escape(id)}"]`);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    renderMapMarkers(getFilteredSpots(), false);

    if (map && markerById.has(id)) {
      const marker = markerById.get(id);
      if (options.flyTo) {
        map.flyTo([Number(spot.lat), Number(spot.lng)], Math.max(map.getZoom(), 14), { duration: 0.45 });
      }
      if (isMobileViewport()) {
        renderPreviewCard(spot);
      } else {
        marker.openPopup();
      }
    }
  }

  // ---------- Filter UI Rendering ----------
  function renderStaticFilterChips() {
    renderChipList("situation-chips", SITUATIONS, "situation");
    renderChipList("genre-chips", GENRES, "genre");
    renderChipList("budget-chips", BUDGETS, "budget");
    renderChipList("tag-chips", COSPA_TAGS, "cospaTag");
  }

  function renderChipList(containerId, items, filterKey) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = items
      .map(
        (item) =>
          `<button type="button" class="f-chip${state.filters[filterKey] === item ? " is-active" : ""}" data-filter-key="${filterKey}" data-filter-val="${escapeHtml(item)}">${escapeHtml(item)}</button>`
      )
      .join("");
  }

  function renderAreaChips() {
    const container = document.getElementById("area-chips");
    if (!container) return;
    const all = getAllSpots().filter((s) => state.filters.pref === "ALL" || s.prefecture === state.filters.pref);
    const counts = new Map();
    all.forEach((s) => counts.set(s.area, (counts.get(s.area) || 0) + 1));
    const areas = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || a.localeCompare(b, "ja"));

    if (state.filters.area !== "ALL" && !areas.includes(state.filters.area)) {
      state.filters.area = "ALL";
    }

    container.innerHTML = [
      `<button type="button" class="f-chip${state.filters.area === "ALL" ? " is-active" : ""}" data-area="ALL">全エリア <span class="chip-count">${all.length}</span></button>`,
      ...areas.map(
        (area) =>
          `<button type="button" class="f-chip${state.filters.area === area ? " is-active" : ""}" data-area="${escapeHtml(area)}">${escapeHtml(area)} <span class="chip-count">${counts.get(area)}</span></button>`
      ),
    ].join("");
  }

  function syncQuickStripAndSheetChips() {
    const f = state.filters;
    const hasAnyFilter =
      f.pref !== "ALL" ||
      f.area !== "ALL" ||
      f.situation !== "ALL" ||
      f.genre !== "ALL" ||
      f.budget !== "ALL" ||
      f.cospaTag !== "ALL" ||
      f.status !== "ALL" ||
      f.inBounds;

    const strip = document.getElementById("quick-strip");
    if (strip) {
      strip.querySelectorAll("[data-quick='all']").forEach((b) => b.classList.toggle("is-active", !hasAnyFilter));
      strip.querySelectorAll("[data-quick-pref]").forEach((b) => b.classList.toggle("is-active", f.pref === b.dataset.quickPref));
      strip.querySelectorAll("[data-quick-tag]").forEach((b) => b.classList.toggle("is-active", f.cospaTag === b.dataset.quickTag));
      strip.querySelectorAll("[data-quick-status]").forEach((b) => b.classList.toggle("is-active", f.status === b.dataset.quickStatus));
    }

    document.querySelectorAll("#pref-chips .f-chip").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.pref === f.pref);
    });
    document.querySelectorAll("#status-chips .f-chip").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.status === f.status);
    });

    const resetInline = document.getElementById("btn-reset-inline");
    if (resetInline) resetInline.hidden = !hasAnyFilter && !f.query.trim();

    const badge = document.getElementById("filter-active-badge");
    if (badge) {
      let count = 0;
      if (f.pref !== "ALL") count++;
      if (f.area !== "ALL") count++;
      if (f.situation !== "ALL") count++;
      if (f.genre !== "ALL") count++;
      if (f.budget !== "ALL") count++;
      if (f.cospaTag !== "ALL") count++;
      if (f.status !== "ALL") count++;
      if (f.inBounds) count++;
      badge.textContent = String(count);
      badge.hidden = count === 0;
    }
  }

  // ---------- Cards Rendering ----------
  function renderCards(spots) {
    const listEl = document.getElementById("restaurant-list");
    if (!listEl) return;

    if (spots.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <p>条件に一致するお店がありませんでした</p>
          <button type="button" class="btn btn--primary btn--sm" id="btn-empty-reset">条件をリセット</button>
        </div>
      `;
      const btn = document.getElementById("btn-empty-reset");
      if (btn) btn.addEventListener("click", resetFilters);
      return;
    }

    listEl.innerHTML = spots
      .map((spot) => {
        const variant = tagVariant(spot.cospaTag);
        const isFav = !!state.favorites[spot.id];
        const isVisited = !!state.visited[spot.id];
        const hasVideo = Boolean(getSpotVideoUrl(spot));

        return `
          <article class="spot-card${state.selectedId === spot.id ? " is-selected" : ""}" data-id="${escapeHtml(spot.id)}">
            <div class="card-meta-row">
              <div class="card-eyebrow">
                <span class="card-tag-label card-tag-label--${variant}">${escapeHtml(spot.cospaTag || "コスパ")}</span>
                <span>·</span>
                <span>${escapeHtml(spot.area)}</span>
                <span>·</span>
                <span>${escapeHtml(spot.genre)}</span>
              </div>
              <span class="score-pill">${escapeHtml(spot.cospaScore || 90)}</span>
            </div>

            <div class="card-title-block">
              <h2 class="card-name">${escapeHtml(spot.name)}</h2>
              <p class="card-station">${escapeHtml(spot.station || spot.address || "")} · ${escapeHtml(spot.budgetTier)}</p>
            </div>

            <div class="card-dish-row">
              <span class="card-dish-name">${escapeHtml(spot.signatureMenu)}</span>
              <span class="card-dish-price">${escapeHtml(spot.signaturePrice)}</span>
            </div>

            <p class="card-catch">${escapeHtml(spot.catchCopy || spot.reason || "")}</p>

            <div class="card-footer">
              <button type="button" class="mini-action${isFav ? " is-fav" : ""}" data-action="fav" data-id="${escapeHtml(spot.id)}">
                ${isFav ? "★ 行きたい" : "☆ 行きたい"}
              </button>
              <button type="button" class="mini-action${isVisited ? " is-visited" : ""}" data-action="visited" data-id="${escapeHtml(spot.id)}">
                ${isVisited ? "✓ 行った" : "行った"}
              </button>
              <a class="mini-action mini-action--push" href="${buildYouTubeUrl(spot)}" target="_blank" rel="noopener noreferrer" data-stop-card>
                ${hasVideo ? "▶ 動画" : "ショート"}
              </a>
              <a class="mini-action" href="${buildGoogleMapsUrl(spot)}" target="_blank" rel="noopener noreferrer" data-stop-card>
                地図
              </a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function updateStats(filteredCount) {
    const all = getAllSpots();
    const favCount = all.filter((s) => state.favorites[s.id]).length;
    const visitedCount = all.filter((s) => state.visited[s.id]).length;

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val);
    };
    setText("stat-total", all.length);
    setText("stat-visible", filteredCount);
    setText("stat-fav", favCount);
    setText("stat-visited", visitedCount);
    setText("mobile-list-count", filteredCount);
    setText("filter-apply-count", filteredCount);
  }

  function renderAll(options = { fitBounds: false }) {
    const spots = getFilteredSpots();
    updateStats(spots.length);
    syncQuickStripAndSheetChips();
    renderCards(spots);
    renderMapMarkers(spots, options.fitBounds);
    if (state.selectedId && !spots.some((s) => s.id === state.selectedId)) {
      state.selectedId = null;
      renderPreviewCard(null);
    }
  }

  function resetFilters() {
    state.filters = {
      query: "",
      pref: "ALL",
      area: "ALL",
      situation: "ALL",
      genre: "ALL",
      budget: "ALL",
      cospaTag: "ALL",
      status: "ALL",
      inBounds: false,
      sort: "score",
    };

    const searchInput = document.getElementById("search-input");
    if (searchInput) searchInput.value = "";
    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) sortSelect.value = "score";
    const btnBounds = document.getElementById("btn-bounds-filter");
    if (btnBounds) {
      btnBounds.classList.remove("is-active");
      btnBounds.setAttribute("aria-pressed", "false");
    }

    renderStaticFilterChips();
    renderAreaChips();
    renderAll({ fitBounds: true });
  }

  // ---------- Detail Sheet ----------
  function openDetailModal(id) {
    const spot = getAllSpots().find((s) => s.id === id);
    if (!spot) return;

    const dialog = document.getElementById("detail-dialog");
    const container = document.getElementById("detail-content");
    if (!dialog || !container) return;

    const variant = tagVariant(spot.cospaTag);
    const isFav = !!state.favorites[spot.id];
    const isVisited = !!state.visited[spot.id];
    const memo = state.memos[spot.id] || "";
    const directVideoUrl = getSpotVideoUrl(spot);
    const ytInfo = extractYouTubeInfo(directVideoUrl);

    container.innerHTML = `
      <div class="sheet-handle" aria-hidden="true"></div>
      <div class="sheet-header">
        <div>
          <div class="card-eyebrow" style="margin-bottom:4px;">
            <span class="card-tag-label card-tag-label--${variant}">${escapeHtml(spot.cospaTag || "コスパ最強")}</span>
            <span>·</span>
            <span>${escapeHtml(spot.prefecture)} ${escapeHtml(spot.area)}</span>
            <span>·</span>
            <span>スコア ${escapeHtml(spot.cospaScore || 90)}</span>
          </div>
          <h2 class="sheet-title">${escapeHtml(spot.name)}</h2>
          <p class="sheet-sub">${escapeHtml(spot.station || "")} · ${escapeHtml(spot.budgetTier)}</p>
        </div>
        <button type="button" class="icon-close" data-close-dialog="detail-dialog" aria-label="閉じる">
          <svg class="ic ic--sm" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="detail-dish">
        <span class="detail-dish-name">${escapeHtml(spot.signatureMenu)}</span>
        <span class="detail-dish-price">${escapeHtml(spot.signaturePrice)}</span>
      </div>

      <div class="detail-cta-grid">
        <a class="btn btn--primary" href="${buildGoogleMapsUrl(spot)}" target="_blank" rel="noopener noreferrer">Googleマップ</a>
        <a class="btn" href="${buildYouTubeUrl(spot)}" target="_blank" rel="noopener noreferrer">${directVideoUrl ? "紐づけ動画を再生" : "YouTubeショート"}</a>
      </div>

      <div class="detail-cta-row">
        <button type="button" class="btn btn--sm${isFav ? " btn--accent" : ""}" id="detail-fav-btn">
          ${isFav ? "★ 行きたい済" : "☆ 行きたい"}
        </button>
        <button type="button" class="btn btn--sm" id="detail-visited-btn">
          ${isVisited ? "✓ 行った済" : "行ったにする"}
        </button>
        <a class="btn btn--sm" href="${buildInstagramUrl(spot)}" target="_blank" rel="noopener noreferrer">Instagram</a>
        <button type="button" class="btn btn--sm" id="detail-share-btn">共有リンク</button>
      </div>

      <div class="detail-block">
        <h3>コスパ最強の理由</h3>
        <p>${escapeHtml(spot.reason || "情報なし")}</p>
      </div>

      ${spot.tips ? `<div class="detail-block"><h3>攻略メモ・注意点</h3><p>${escapeHtml(spot.tips)}</p></div>` : ""}

      <div class="detail-block">
        <h3>住所</h3>
        <p>${escapeHtml(spot.address || "未登録")}</p>
      </div>

      <div class="detail-block">
        <h3>YouTubeショート動画（URLを貼るとここで再生）</h3>
        ${
          ytInfo
            ? `<div class="video-embed-wrap">
                <iframe
                  class="video-embed-frame${ytInfo.isShort ? "" : " video-embed-frame--wide"}"
                  src="https://www.youtube-nocookie.com/embed/${escapeHtml(ytInfo.id)}"
                  title="${escapeHtml(spot.name)} 動画"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen
                ></iframe>
              </div>`
            : ""
        }
        <div class="video-url-row">
          <input type="url" id="detail-video-url" value="${escapeHtml(directVideoUrl)}" placeholder="https://www.youtube.com/shorts/..." />
          <button type="button" class="btn btn--sm btn--primary" id="detail-video-save">保存</button>
        </div>
      </div>

      <div class="detail-block">
        <h3>自分用メモ（自動保存）</h3>
        <textarea id="detail-memo" class="memo-input" rows="2" placeholder="次回の注文や同行者メモなど">${escapeHtml(memo)}</textarea>
      </div>

      ${spot.sourceNote ? `<p class="detail-source">${escapeHtml(spot.sourceNote)}</p>` : ""}

      ${
        spot.isCustom
          ? `<div class="sheet-footer">
              <button type="button" class="btn btn--danger btn--sm" id="detail-delete-btn">この自分追加店を削除</button>
            </div>`
          : ""
      }
    `;

    const memoEl = document.getElementById("detail-memo");
    if (memoEl) {
      memoEl.addEventListener("input", () => {
        state.memos[spot.id] = memoEl.value;
        savePersistedState();
      });
    }

    const favBtn = document.getElementById("detail-fav-btn");
    if (favBtn) {
      favBtn.addEventListener("click", () => {
        toggleFavorite(spot.id);
        openDetailModal(spot.id);
      });
    }

    const visitedBtn = document.getElementById("detail-visited-btn");
    if (visitedBtn) {
      visitedBtn.addEventListener("click", () => {
        toggleVisited(spot.id);
        openDetailModal(spot.id);
      });
    }

    const shareBtn = document.getElementById("detail-share-btn");
    if (shareBtn) {
      shareBtn.addEventListener("click", async () => {
        const shareUrl = buildShareUrl(spot);
        if (navigator.share) {
          try {
            await navigator.share({
              title: `${spot.name} | COSPA MAP`,
              text: `${spot.area}「${spot.name}」${spot.signatureMenu}（${spot.signaturePrice}）`,
              url: shareUrl,
            });
            return;
          } catch {
            // Fall back to clipboard
          }
        }
        try {
          await navigator.clipboard.writeText(shareUrl);
          showToast("共有リンクをコピーしました");
        } catch {
          showToast(shareUrl);
        }
      });
    }

    const videoSaveBtn = document.getElementById("detail-video-save");
    const videoInput = document.getElementById("detail-video-url");
    if (videoSaveBtn && videoInput) {
      videoSaveBtn.addEventListener("click", () => {
        const val = videoInput.value.trim();
        if (!val) {
          delete state.videoUrls[spot.id];
          savePersistedState();
          renderAll({ fitBounds: false });
          openDetailModal(spot.id);
          showToast("動画リンクを解除しました");
          return;
        }
        if (!/^https?:\/\//i.test(val)) {
          showToast("https:// から始まるURLを入力してください");
          return;
        }
        state.videoUrls[spot.id] = val;
        savePersistedState();
        renderAll({ fitBounds: false });
        openDetailModal(spot.id);
        showToast("ショート動画URLを保存しました");
      });
    }

    const delBtn = document.getElementById("detail-delete-btn");
    if (delBtn) {
      delBtn.addEventListener("click", () => {
        state.customSpots = state.customSpots.filter((s) => s.id !== spot.id);
        delete state.favorites[spot.id];
        delete state.visited[spot.id];
        delete state.memos[spot.id];
        savePersistedState();
        dialog.close();
        renderAreaChips();
        renderAll({ fitBounds: false });
        showToast(`「${spot.name}」を削除しました`);
      });
    }

    if (!dialog.open) dialog.showModal();
  }

  function toggleFavorite(id) {
    if (state.favorites[id]) delete state.favorites[id];
    else state.favorites[id] = true;
    savePersistedState();
    renderAll({ fitBounds: false });
    if (state.selectedId === id) {
      const spot = getAllSpots().find((s) => s.id === id);
      if (spot) renderPreviewCard(spot);
    }
  }

  function toggleVisited(id) {
    if (state.visited[id]) delete state.visited[id];
    else state.visited[id] = true;
    savePersistedState();
    renderAll({ fitBounds: false });
  }

  // ---------- Gacha ----------
  function runGacha() {
    const menuDialog = document.getElementById("menu-dialog");
    if (menuDialog && menuDialog.open) menuDialog.close();

    const pool = getFilteredSpots();
    const dialog = document.getElementById("gacha-dialog");
    const stage = document.getElementById("gacha-stage");
    const info = document.getElementById("gacha-pool-info");
    if (!dialog || !stage || !info) return;

    if (!dialog.open) dialog.showModal();
    clearInterval(gachaTimer);

    if (pool.length === 0) {
      info.textContent = "候補が0件です";
      stage.innerHTML = `<p style="margin:0;color:var(--ink-muted);font-size:13px;">絞り込み条件を緩めてお試しください</p>`;
      return;
    }

    info.textContent = `現在の候補 ${pool.length} 軒からランダム選出`;

    let ticks = 0;
    const maxTicks = 10;

    gachaTimer = setInterval(() => {
      const candidate = pool[Math.floor(Math.random() * pool.length)];
      ticks += 1;
      const isFinal = ticks >= maxTicks;

      if (isFinal) {
        clearInterval(gachaTimer);
        selectSpot(candidate.id, { scrollCard: true, flyTo: true });
      }

      const variant = tagVariant(candidate.cospaTag);
      stage.innerHTML = `
        <div class="${isFinal ? "" : "gacha-rolling"}">
          <p class="card-eyebrow" style="justify-content:center;margin-bottom:6px;">
            <span class="card-tag-label card-tag-label--${variant}">${escapeHtml(candidate.cospaTag || "コスパ")}</span>
            <span>·</span>
            <span>${escapeHtml(candidate.area)}</span>
            <span>·</span>
            <span>スコア ${escapeHtml(candidate.cospaScore || 90)}</span>
          </p>
          <h3 class="gacha-name">${escapeHtml(candidate.name)}</h3>
          <p style="margin:6px 0 12px;font-size:13px;color:var(--ink-muted);">${escapeHtml(candidate.signatureMenu)}（${escapeHtml(candidate.signaturePrice)}）</p>
          ${
            isFinal
              ? `<div class="detail-cta-row" style="justify-content:center;">
                  <button type="button" class="btn btn--primary btn--sm" id="gacha-open-detail">詳細を見る</button>
                  <a class="btn btn--sm" href="${buildYouTubeUrl(candidate)}" target="_blank" rel="noopener noreferrer">ショート</a>
                  <a class="btn btn--sm" href="${buildGoogleMapsUrl(candidate)}" target="_blank" rel="noopener noreferrer">Googleマップ</a>
                </div>`
              : `<p style="font-size:12px;color:var(--ink-subtle);margin:0;">選出中…</p>`
          }
        </div>
      `;

      if (isFinal) {
        const openBtn = document.getElementById("gacha-open-detail");
        if (openBtn) {
          openBtn.addEventListener("click", () => {
            dialog.close();
            openDetailModal(candidate.id);
          });
        }
      }
    }, 65);
  }

  // ---------- Add Restaurant ----------
  function guessCoords(prefecture, area) {
    const key = Object.keys(AREA_DEFAULT_COORDS).find((k) => area.includes(k));
    const base = key ? AREA_DEFAULT_COORDS[key] : prefecture === "神奈川" ? [35.4658, 139.6223] : [35.6812, 139.7671];
    return [base[0] + (Math.random() - 0.5) * 0.004, base[1] + (Math.random() - 0.5) * 0.004];
  }

  function estimateBudgetMin(tier, priceStr) {
    const match = String(priceStr || "").replace(/,/g, "").match(/\d{3,5}/);
    if (match) return Number(match[0]);
    if (tier === "〜1,000円") return 800;
    if (tier === "1,000〜2,000円") return 1200;
    if (tier === "2,000〜4,000円") return 2500;
    return 4000;
  }

  function handleAddSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData(form);

    const name = String(fd.get("name") || "").trim();
    const prefecture = String(fd.get("prefecture") || "東京");
    const area = String(fd.get("area") || "").trim();
    if (!name || !area) return;

    const rawLat = String(fd.get("lat") || "").trim();
    const rawLng = String(fd.get("lng") || "").trim();
    const [fallbackLat, fallbackLng] = guessCoords(prefecture, area);
    const lat = rawLat && Number.isFinite(Number(rawLat)) ? Number(rawLat) : Number(fallbackLat.toFixed(5));
    const lng = rawLng && Number.isFinite(Number(rawLng)) ? Number(rawLng) : Number(fallbackLng.toFixed(5));

    const situations = fd.getAll("situations").map(String);
    const budgetTier = String(fd.get("budgetTier") || "1,000〜2,000円");
    const signaturePrice = String(fd.get("signaturePrice") || "").trim();
    const budgetMin = estimateBudgetMin(budgetTier, signaturePrice);

    const newSpot = {
      id: `custom-${Date.now()}`,
      isCustom: true,
      name,
      prefecture,
      area,
      station: String(fd.get("station") || "").trim() || `${area}エリア`,
      address: String(fd.get("address") || "").trim() || `${prefecture} ${area}`,
      lat,
      lng,
      genre: String(fd.get("genre") || "居酒屋・せんべろ"),
      situations: situations.length > 0 ? situations : ["1人サク飯"],
      budgetTier,
      budgetMin,
      budgetMax: budgetMin + 500,
      signatureMenu: String(fd.get("signatureMenu") || "").trim(),
      signaturePrice,
      cospaScore: Math.min(99, Math.max(70, Number(fd.get("cospaScore")) || 93)),
      cospaTag: String(fd.get("cospaTag") || "原価バグ"),
      catchCopy: String(fd.get("catchCopy") || "").trim() || `${area}の注目コスパ最強スポット`,
      reason: String(fd.get("reason") || "").trim() || "自分で追加した注目スポット。",
      tips: "",
      youtubeUrl: String(fd.get("youtubeUrl") || "").trim(),
      sourceNote: "ユーザー手動追加",
    };

    state.customSpots.unshift(newSpot);
    state.favorites[newSpot.id] = true;
    savePersistedState();

    form.reset();
    const dialog = document.getElementById("add-dialog");
    if (dialog) dialog.close();

    renderAreaChips();
    renderAll({ fitBounds: false });
    selectSpot(newSpot.id, { scrollCard: true, flyTo: true });
    showToast(`「${newSpot.name}」を追加しました`);
  }

  // ---------- Export / Import ----------
  function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      restaurants: getAllSpots(),
      userState: {
        favorites: state.favorites,
        visited: state.visited,
        memos: state.memos,
        videoUrls: state.videoUrls,
        customSpots: state.customSpots,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cospa-map-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("JSONデータを書き出しました");
  }

  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const importedUser = parsed.userState || parsed;
        if (importedUser.favorites && typeof importedUser.favorites === "object") {
          state.favorites = { ...state.favorites, ...importedUser.favorites };
        }
        if (importedUser.visited && typeof importedUser.visited === "object") {
          state.visited = { ...state.visited, ...importedUser.visited };
        }
        if (importedUser.memos && typeof importedUser.memos === "object") {
          state.memos = { ...state.memos, ...importedUser.memos };
        }
        if (importedUser.videoUrls && typeof importedUser.videoUrls === "object") {
          state.videoUrls = { ...state.videoUrls, ...importedUser.videoUrls };
        }
        if (Array.isArray(importedUser.customSpots)) {
          const existingIds = new Set(state.customSpots.map((s) => s.id));
          importedUser.customSpots.forEach((spot) => {
            if (spot && spot.id && spot.name && !existingIds.has(spot.id)) {
              state.customSpots.push({ ...spot, isCustom: true });
            }
          });
        }
        savePersistedState();
        renderAreaChips();
        renderAll({ fitBounds: false });
        showToast("バックアップを読み込みました");
      } catch {
        showToast("JSONファイルの形式が正しくありません");
      }
    };
    reader.readAsText(file);
  }

  // ---------- Dialog Light-Dismiss Fallback (Safari support per Modern Web Guidance) ----------
  function setupDialogDismiss(dialogId) {
    const dialog = document.getElementById(dialogId);
    if (!dialog) return;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) dialog.close();
      });
    }
  }

  // ---------- Event Wiring ----------
  function wireEvents() {
    ["filter-dialog", "menu-dialog", "detail-dialog", "add-dialog", "gacha-dialog"].forEach(setupDialogDismiss);

    document.addEventListener("click", (e) => {
      const closeTarget = e.target.closest("[data-close-dialog]");
      if (closeTarget) {
        const d = document.getElementById(closeTarget.dataset.closeDialog);
        if (d) d.close();
        return;
      }

      const popupDetail = e.target.closest("[data-popup-detail]");
      if (popupDetail) {
        openDetailModal(popupDetail.dataset.popupDetail);
        return;
      }

      const prevFav = e.target.closest("[data-preview-fav]");
      if (prevFav) {
        e.stopPropagation();
        toggleFavorite(prevFav.dataset.previewFav);
        return;
      }
    });

    // Brand mark resets view
    const brandReset = document.getElementById("btn-brand-reset");
    if (brandReset) brandReset.addEventListener("click", resetFilters);

    // Search
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.filters.query = searchInput.value;
        renderAll({ fitBounds: false });
      });
    }

    // Sort
    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        state.filters.sort = sortSelect.value;
        renderAll({ fitBounds: false });
      });
    }

    // Open Filter & Menu Sheets
    const btnOpenFilter = document.getElementById("btn-open-filter");
    if (btnOpenFilter) {
      btnOpenFilter.addEventListener("click", () => {
        const d = document.getElementById("filter-dialog");
        if (d) d.showModal();
      });
    }

    const btnOpenMenu = document.getElementById("btn-open-menu");
    if (btnOpenMenu) {
      btnOpenMenu.addEventListener("click", () => {
        const d = document.getElementById("menu-dialog");
        if (d) d.showModal();
      });
    }

    // Quick Strip Chips
    const quickStrip = document.getElementById("quick-strip");
    if (quickStrip) {
      quickStrip.addEventListener("click", (e) => {
        const allBtn = e.target.closest("[data-quick='all']");
        if (allBtn) {
          resetFilters();
          return;
        }
        const prefBtn = e.target.closest("[data-quick-pref]");
        if (prefBtn) {
          const val = prefBtn.dataset.quickPref;
          state.filters.pref = state.filters.pref === val ? "ALL" : val;
          state.filters.area = "ALL";
          renderAreaChips();
          renderAll({ fitBounds: true });
          return;
        }
        const tagBtn = e.target.closest("[data-quick-tag]");
        if (tagBtn) {
          const val = tagBtn.dataset.quickTag;
          state.filters.cospaTag = state.filters.cospaTag === val ? "ALL" : val;
          renderStaticFilterChips();
          renderAll({ fitBounds: false });
          return;
        }
        const stBtn = e.target.closest("[data-quick-status]");
        if (stBtn) {
          const val = stBtn.dataset.quickStatus;
          state.filters.status = state.filters.status === val ? "ALL" : val;
          renderAll({ fitBounds: false });
        }
      });
    }

    // Filter Sheet Events
    const prefChips = document.getElementById("pref-chips");
    if (prefChips) {
      prefChips.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-pref]");
        if (!btn) return;
        state.filters.pref = btn.dataset.pref;
        state.filters.area = "ALL";
        renderAreaChips();
        renderAll({ fitBounds: true });
      });
    }

    const areaChips = document.getElementById("area-chips");
    if (areaChips) {
      areaChips.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-area]");
        if (!btn) return;
        state.filters.area = btn.dataset.area;
        renderAreaChips();
        renderAll({ fitBounds: true });
      });
    }

    const statusChips = document.getElementById("status-chips");
    if (statusChips) {
      statusChips.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-status]");
        if (!btn) return;
        state.filters.status = btn.dataset.status;
        renderAll({ fitBounds: false });
      });
    }

    const filterDialog = document.getElementById("filter-dialog");
    if (filterDialog) {
      filterDialog.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-filter-key]");
        if (!btn) return;
        const key = btn.dataset.filterKey;
        const val = btn.dataset.filterVal;
        state.filters[key] = state.filters[key] === val ? "ALL" : val;
        renderStaticFilterChips();
        renderAll({ fitBounds: false });
      });
    }

    const btnReset = document.getElementById("btn-reset");
    if (btnReset) btnReset.addEventListener("click", resetFilters);
    const btnResetInline = document.getElementById("btn-reset-inline");
    if (btnResetInline) btnResetInline.addEventListener("click", resetFilters);

    // Card List Click
    const listEl = document.getElementById("restaurant-list");
    if (listEl) {
      listEl.addEventListener("click", (e) => {
        if (e.target.closest("[data-stop-card]")) return;

        const actionBtn = e.target.closest("[data-action]");
        if (actionBtn) {
          e.stopPropagation();
          const id = actionBtn.dataset.id;
          const action = actionBtn.dataset.action;
          if (action === "fav") toggleFavorite(id);
          else if (action === "visited") toggleVisited(id);
          return;
        }

        const card = e.target.closest(".spot-card");
        if (card) {
          const id = card.dataset.id;
          if (isMobileViewport()) {
            openDetailModal(id);
          } else {
            selectSpot(id, { scrollCard: false, flyTo: true });
          }
        }
      });
    }

    // Mobile Floating Preview Card click opens detail
    const previewCard = document.getElementById("map-preview-card");
    if (previewCard) {
      previewCard.addEventListener("click", (e) => {
        if (e.target.closest("[data-stop-card]") || e.target.closest("[data-preview-fav]") || e.target.closest("[data-popup-detail]")) return;
        if (state.selectedId) openDetailModal(state.selectedId);
      });
    }

    // Mobile Floating Switch Pill
    const mobileToggle = document.getElementById("mobile-view-toggle");
    if (mobileToggle) {
      mobileToggle.addEventListener("click", () => {
        setMobileView(state.mobileView === "map" ? "list" : "map");
      });
    }

    // Map Floating Actions
    const btnLocate = document.getElementById("btn-locate");
    if (btnLocate) {
      btnLocate.addEventListener("click", () => {
        if (!navigator.geolocation) {
          showToast("位置情報に対応していません");
          return;
        }
        showToast("現在地を取得中…");
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            if (map && typeof window.L !== "undefined") {
              if (userLocationMarker) map.removeLayer(userLocationMarker);
              userLocationMarker = window.L.circleMarker([latitude, longitude], {
                radius: 7,
                color: "#ffffff",
                weight: 3,
                fillColor: "#2563eb",
                fillOpacity: 1,
              })
                .bindPopup("現在地")
                .addTo(map);
              map.flyTo([latitude, longitude], 14, { duration: 0.6 });
              showToast("現在地へ移動しました");
            }
          },
          () => showToast("現在地が許可されませんでした"),
          { enableHighAccuracy: false, timeout: 8000 }
        );
      });
    }

    const btnBounds = document.getElementById("btn-bounds-filter");
    if (btnBounds) {
      btnBounds.addEventListener("click", () => {
        state.filters.inBounds = !state.filters.inBounds;
        btnBounds.classList.toggle("is-active", state.filters.inBounds);
        btnBounds.setAttribute("aria-pressed", String(state.filters.inBounds));
        renderAll({ fitBounds: false });
        showToast(state.filters.inBounds ? "この地図範囲で絞り込み中" : "地図範囲の絞り込みを解除しました");
      });
    }

    const btnGacha = document.getElementById("btn-gacha");
    if (btnGacha) btnGacha.addEventListener("click", runGacha);
    const menuGacha = document.getElementById("menu-gacha");
    if (menuGacha) menuGacha.addEventListener("click", runGacha);
    const btnReroll = document.getElementById("btn-gacha-reroll");
    if (btnReroll) btnReroll.addEventListener("click", runGacha);

    // Menu Sheet Actions
    const btnTheme = document.getElementById("btn-theme");
    if (btnTheme) {
      btnTheme.addEventListener("click", () => {
        applyTheme(state.theme === "dark" ? "light" : "dark");
        savePersistedState();
        const menu = document.getElementById("menu-dialog");
        if (menu) menu.close();
      });
    }

    const btnAdd = document.getElementById("btn-add");
    if (btnAdd) {
      btnAdd.addEventListener("click", () => {
        const menu = document.getElementById("menu-dialog");
        if (menu) menu.close();
        const dialog = document.getElementById("add-dialog");
        if (dialog) dialog.showModal();
      });
    }

    const addForm = document.getElementById("add-form");
    if (addForm) addForm.addEventListener("submit", handleAddSubmit);

    const btnExport = document.getElementById("btn-export");
    if (btnExport) {
      btnExport.addEventListener("click", () => {
        exportData();
        const menu = document.getElementById("menu-dialog");
        if (menu) menu.close();
      });
    }

    const inputImport = document.getElementById("input-import");
    if (inputImport) {
      inputImport.addEventListener("change", () => {
        importData(inputImport.files && inputImport.files[0]);
        inputImport.value = "";
        const menu = document.getElementById("menu-dialog");
        if (menu) menu.close();
      });
    }
  }

  // ---------- Bootstrap ----------
  async function loadRestaurants() {
    if (Array.isArray(window.COSPA_RESTAURANTS) && window.COSPA_RESTAURANTS.length > 0) {
      state.baseSpots = window.COSPA_RESTAURANTS;
      return;
    }
    try {
      const res = await fetch("./data/restaurants.json");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) state.baseSpots = data;
      }
    } catch {
      showToast("店舗データの読み込みに失敗しました");
    }
  }

  async function init() {
    loadPersistedState();
    applyTheme(state.theme);
    await loadRestaurants();
    renderStaticFilterChips();
    renderAreaChips();
    initMap();
    wireEvents();
    setMobileView("map");
    renderAll({ fitBounds: true });

    requestAnimationFrame(() => {
      if (map) {
        map.invalidateSize();
        renderMapMarkers(getFilteredSpots(), true);
      }
      setTimeout(() => {
        if (map) {
          map.invalidateSize();
          renderMapMarkers(getFilteredSpots(), true);
        }
      }, 180);
      const targetSpotId = new URLSearchParams(window.location.search).get("spot");
      if (targetSpotId && getAllSpots().some((s) => s.id === targetSpotId)) {
        selectSpot(targetSpotId, { scrollCard: true, flyTo: true });
        openDetailModal(targetSpotId);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();

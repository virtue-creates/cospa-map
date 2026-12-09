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
    吉祥寺: [35.7031, 139.5798],
    中野: [35.7058, 139.6658],
    高円寺: [35.7053, 139.6497],
    下北沢: [35.6616, 139.6682],
    横浜: [35.4658, 139.6223],
    横浜駅西口: [35.4667, 139.6198],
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
  };

  const state = {
    baseSpots: [],
    customSpots: [],
    favorites: {},
    visited: {},
    memos: {},
    videoUrls: {},
    theme: "dark",
    selectedId: null,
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
    return `${spot.cospaScore || 90}pt`;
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
    // sp=EgIYAQ%3D%3D restricts search results to short videos (< 4 min)
    return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=EgIYAQ%3D%3D`;
  }

  function buildShareUrl(spot) {
    const url = new URL(window.location.href);
    url.searchParams.set("spot", spot.id);
    return url.toString();
  }

  function buildGoogleMapsUrl(spot) {
    const q = `${spot.name} ${spot.address || spot.area}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  }

  function buildInstagramUrl(spot) {
    const q = `site:instagram.com "${spot.name}" ${spot.area}`;
    return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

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
      // Ignore malformed localStorage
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
      showToast("ローカル保存に失敗しました（容量超過など）");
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
          spot.snsAngle,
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
    const btn = document.getElementById("btn-theme");
    if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
    updateMapTiles();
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
      zoom: 11,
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
      fillColor: isLight ? "#dbeafe" : "#0c192c",
      fillOpacity: 0.92,
      interactive: false,
    };

    // 東京湾（概略海岸線）
    window.L.polygon(
      [
        [35.665, 139.87],
        [35.645, 139.81],
        [35.648, 139.775],
        [35.62, 139.752],
        [35.585, 139.752],
        [35.55, 139.782],
        [35.525, 139.765],
        [35.485, 139.705],
        [35.455, 139.65],
        [35.435, 139.655],
        [35.395, 139.645],
        [35.34, 139.648],
        [35.29, 139.685],
        [35.22, 139.72],
        [35.22, 140.02],
        [35.52, 140.02],
        [35.66, 140.0],
      ],
      waterStyle
    ).addTo(layer);

    // 相模湾（概略海岸線）
    window.L.polygon(
      [
        [35.26, 139.12],
        [35.31, 139.25],
        [35.318, 139.35],
        [35.316, 139.42],
        [35.308, 139.485],
        [35.306, 139.545],
        [35.29, 139.575],
        [35.24, 139.61],
        [35.14, 139.63],
        [35.08, 139.63],
        [35.08, 139.12],
      ],
      waterStyle
    ).addTo(layer);

    // 主要河川（多摩川・荒川）
    const riverStyle = {
      color: isLight ? "rgba(59,130,246,0.45)" : "rgba(56,189,248,0.28)",
      weight: 3,
      interactive: false,
    };
    window.L.polyline(
      [
        [35.69, 139.38],
        [35.65, 139.48],
        [35.62, 139.58],
        [35.59, 139.64],
        [35.555, 139.69],
        [35.535, 139.74],
        [35.53, 139.78],
      ],
      riverStyle
    ).addTo(layer);
    window.L.polyline(
      [
        [35.81, 139.68],
        [35.785, 139.735],
        [35.755, 139.795],
        [35.72, 139.83],
        [35.655, 139.85],
      ],
      riverStyle
    ).addTo(layer);

    // 主要鉄道路線（山手線・中央線・東海道線・田園都市/小田急）
    const yamanoteStyle = {
      color: isLight ? "rgba(16,185,129,0.55)" : "rgba(52,211,153,0.4)",
      weight: 2.5,
      interactive: false,
    };
    window.L.polygon(
      [
        [35.681, 139.767],
        [35.692, 139.771],
        [35.713, 139.777],
        [35.732, 139.766],
        [35.729, 139.711],
        [35.691, 139.700],
        [35.658, 139.702],
        [35.647, 139.710],
        [35.634, 139.716],
        [35.626, 139.723],
        [35.628, 139.739],
        [35.666, 139.758],
      ],
      { ...yamanoteStyle, fill: false }
    ).addTo(layer);

    const railStyle = {
      color: isLight ? "rgba(100,116,139,0.38)" : "rgba(148,163,184,0.24)",
      weight: 1.8,
      dashArray: "5 5",
      interactive: false,
    };
    // 東海道線（東京→品川→川崎→横浜→戸塚→大船→藤沢→平塚）
    window.L.polyline(
      [
        [35.681, 139.767],
        [35.628, 139.739],
        [35.562, 139.716],
        [35.531, 139.697],
        [35.508, 139.676],
        [35.466, 139.622],
        [35.401, 139.534],
        [35.354, 139.531],
        [35.339, 139.488],
        [35.328, 139.350],
      ],
      railStyle
    ).addTo(layer);
    // 中央線（東京→新宿→中野→高円寺→吉祥寺）
    window.L.polyline(
      [
        [35.681, 139.767],
        [35.691, 139.700],
        [35.706, 139.666],
        [35.705, 139.650],
        [35.703, 139.580],
      ],
      railStyle
    ).addTo(layer);
    // 東横・田園都市・小田急方面
    window.L.polyline(
      [
        [35.658, 139.702],
        [35.600, 139.610],
        [35.532, 139.438],
        [35.439, 139.364],
      ],
      railStyle
    ).addTo(layer);

    // 主要駅＆海域ラベル
    const hubs = [
      ["東京", 35.681, 139.767],
      ["新宿", 35.691, 139.700],
      ["渋谷", 35.658, 139.702],
      ["池袋", 35.730, 139.711],
      ["上野", 35.713, 139.777],
      ["北千住", 35.750, 139.805],
      ["吉祥寺", 35.703, 139.580],
      ["蒲田", 35.562, 139.716],
      ["川崎", 35.531, 139.697],
      ["武蔵小杉", 35.576, 139.660],
      ["溝の口", 35.600, 139.610],
      ["横浜", 35.466, 139.622],
      ["野毛・関内", 35.446, 139.634],
      ["大船", 35.354, 139.531],
      ["藤沢", 35.339, 139.488],
      ["鎌倉", 35.319, 139.550],
      ["本厚木", 35.439, 139.364],
      ["相模大野", 35.532, 139.438],
      ["平塚", 35.328, 139.350],
    ];
    hubs.forEach(([label, lat, lng]) => {
      window.L.marker([lat, lng], {
        interactive: false,
        zIndexOffset: -500,
        icon: window.L.divIcon({
          className: "vector-hub-wrap",
          html: `<span class="vector-hub-label">${label}</span>`,
          iconSize: [0, 0],
        }),
      }).addTo(layer);
    });

    [
      ["東 京 湾", 35.53, 139.86],
      ["相 模 湾", 35.24, 139.42],
    ].forEach(([label, lat, lng]) => {
      window.L.marker([lat, lng], {
        interactive: false,
        zIndexOffset: -600,
        icon: window.L.divIcon({
          className: "vector-hub-wrap",
          html: `<span class="vector-water-label">${label}</span>`,
          iconSize: [0, 0],
        }),
      }).addTo(layer);
    });

    vectorBaseLayer = layer.addTo(map);
  }

  function updateMapTiles() {
    if (!map || typeof window.L === "undefined") return;
    if (tileLayer) {
      map.removeLayer(tileLayer);
      tileLayer = null;
    }

    // まずベクターベースを敷いておき、リアル地図タイルが正常に読めたら自動で上に被さる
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

    if (tileProviderIdx >= providers.length) {
      return;
    }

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
          ? `<div class="cospa-pin cospa-pin--${variant} cospa-pin--dot" title="${escapeHtml(spot.name)} (${escapeHtml(spot.signaturePrice)})">${isFav ? "★" : ""}</div>`
          : `<div class="cospa-pin cospa-pin--${variant}${isActive ? " is-active" : ""}">${isFav ? "⭐ " : ""}${escapeHtml(label)}</div>`,
        iconSize: [0, 0],
      });

      const marker = window.L.marker([lat, lng], { icon });
      if (useDot) {
        marker.bindTooltip(`${spot.name}（${spot.signaturePrice}）`, { direction: "top", offset: [0, -8] });
      }

      const popupHtml = `
        <div class="popup-box">
          <p class="popup-title">${escapeHtml(spot.name)}</p>
          <p class="popup-meta">${escapeHtml(spot.area)} ・ ${escapeHtml(spot.station || "")}</p>
          <p class="popup-menu">${escapeHtml(spot.signatureMenu)}（${escapeHtml(spot.signaturePrice)}）</p>
          <div class="popup-actions">
            <button type="button" class="popup-btn popup-btn--primary" data-popup-detail="${escapeHtml(spot.id)}">詳細</button>
            <a class="popup-btn" href="${buildYouTubeUrl(spot)}" target="_blank" rel="noopener noreferrer">🎥 ショート</a>
            <a class="popup-btn" href="${buildGoogleMapsUrl(spot)}" target="_blank" rel="noopener noreferrer">📍 地図</a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { closeButton: true, maxWidth: 280 });
      marker.on("click", () => {
        selectSpot(spot.id, { scrollCard: true, flyTo: false });
      });

      marker.addTo(markersLayer);
      markerById.set(spot.id, marker);
    });

    if (shouldFitBounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [24, 24], maxZoom: 14 });
    }
  }

  function jumpMap(region) {
    if (!map) return;
    if (region === "tokyo") {
      map.flyTo([35.695, 139.74], 12, { duration: 0.55 });
    } else if (region === "kanagawa") {
      map.flyTo([35.46, 139.62], 11, { duration: 0.55 });
    } else {
      const visible = getFilteredSpots();
      const coords = visible
        .filter((s) => Number.isFinite(Number(s.lat)) && Number.isFinite(Number(s.lng)))
        .map((s) => [Number(s.lat), Number(s.lng)]);
      if (coords.length > 0) {
        map.fitBounds(coords, { padding: [36, 36], maxZoom: 13 });
      } else {
        map.flyTo([35.58, 139.68], 10, { duration: 0.55 });
      }
    }
  }

  function selectSpot(id, options = { scrollCard: false, flyTo: true }) {
    state.selectedId = id;

    document.querySelectorAll(".spot-card").forEach((el) => {
      el.classList.toggle("is-selected", el.dataset.id === id);
    });

    const spot = getAllSpots().find((s) => s.id === id);
    if (!spot) return;

    if (options.scrollCard) {
      const card = document.querySelector(`.spot-card[data-id="${CSS.escape(id)}"]`);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    if (map && markerById.has(id)) {
      const marker = markerById.get(id);
      if (options.flyTo) {
        map.flyTo([Number(spot.lat), Number(spot.lng)], Math.max(map.getZoom(), 14), { duration: 0.45 });
      }
      marker.openPopup();
    }
  }

  // ---------- Filter Chips Rendering ----------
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
          `<button type="button" class="chip${state.filters[filterKey] === item ? " is-active" : ""}" data-filter-key="${filterKey}" data-filter-val="${escapeHtml(item)}">${escapeHtml(item)}</button>`
      )
      .join("");
  }

  function renderAreaChips() {
    const container = document.getElementById("area-chips");
    if (!container) return;
    const all = getAllSpots().filter((s) => state.filters.pref === "ALL" || s.prefecture === state.filters.pref);
    const counts = new Map();
    all.forEach((s) => counts.set(s.area, (counts.get(s.area) || 0) + 1));
    const areas = [...counts.keys()].sort((a, b) => (counts.get(b) - counts.get(a)) || a.localeCompare(b, "ja"));

    if (state.filters.area !== "ALL" && !areas.includes(state.filters.area)) {
      state.filters.area = "ALL";
    }

    const html = [
      `<button type="button" class="chip${state.filters.area === "ALL" ? " is-active" : ""}" data-area="ALL">全エリア<span class="chip-count">${all.length}</span></button>`,
      ...areas.map(
        (area) =>
          `<button type="button" class="chip${state.filters.area === area ? " is-active" : ""}" data-area="${escapeHtml(area)}">${escapeHtml(area)}<span class="chip-count">${counts.get(area)}</span></button>`
      ),
    ].join("");
    container.innerHTML = html;
  }

  function updateActiveFilterBadge() {
    const badge = document.getElementById("filter-active-badge");
    if (!badge) return;
    const f = state.filters;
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

  // ---------- Cards Rendering ----------
  function renderCards(spots) {
    const listEl = document.getElementById("restaurant-list");
    if (!listEl) return;

    if (spots.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <p>条件に一致するお店がありませんでした。</p>
          <button type="button" class="btn btn--accent" id="btn-empty-reset">条件をリセットする</button>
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
        const hasMemo = Boolean((state.memos[spot.id] || "").trim());
        const hasVideo = Boolean(getSpotVideoUrl(spot));

        return `
          <article class="spot-card${state.selectedId === spot.id ? " is-selected" : ""}" data-id="${escapeHtml(spot.id)}">
            <div class="card-top">
              <div class="card-badges">
                <span class="tag-badge tag-badge--${variant}">${escapeHtml(spot.cospaTag || "コスパ最強")}</span>
                <span class="meta-pill">${escapeHtml(spot.prefecture)}・${escapeHtml(spot.area)}</span>
                <span class="meta-pill">${escapeHtml(spot.genre)}</span>
                ${spot.isCustom ? '<span class="meta-pill">✏️ 自分追加</span>' : ""}
              </div>
              <span class="score-badge">コスパ ${escapeHtml(spot.cospaScore || 90)}</span>
            </div>

            <div class="card-header">
              <h2 class="card-name">${escapeHtml(spot.name)}</h2>
              <p class="card-station">🚉 ${escapeHtml(spot.station || spot.address || "")} ・ 予算 ${escapeHtml(spot.budgetTier)}</p>
            </div>

            <div class="signature-bar">
              <span class="signature-menu">🍽 ${escapeHtml(spot.signatureMenu)}</span>
              <span class="signature-price">${escapeHtml(spot.signaturePrice)}</span>
            </div>

            <p class="card-catch">${escapeHtml(spot.catchCopy || "")}</p>
            <p class="card-reason">${escapeHtml(spot.reason || "")}</p>

            <div class="situation-list">
              ${(spot.situations || [])
                .map((s) => `<span class="situation-pill">#${escapeHtml(s)}</span>`)
                .join("")}
              ${hasMemo ? '<span class="situation-pill">📝 メモあり</span>' : ""}
            </div>

            <div class="card-actions">
              <button type="button" class="action-btn${isFav ? " is-fav" : ""}" data-action="fav" data-id="${escapeHtml(spot.id)}">
                ${isFav ? "⭐ 行きたい済" : "☆ 行きたい"}
              </button>
              <button type="button" class="action-btn${isVisited ? " is-visited" : ""}" data-action="visited" data-id="${escapeHtml(spot.id)}">
                ${isVisited ? "✅ 行った" : "○ 行った"}
              </button>
              <a class="action-btn action-btn--yt" href="${buildYouTubeUrl(spot)}" target="_blank" rel="noopener noreferrer" data-stop-card>
                ${hasVideo ? "▶ 紐づけ動画" : "🎥 ショート"}
              </a>
              <a class="action-btn action-btn--map" href="${buildGoogleMapsUrl(spot)}" target="_blank" rel="noopener noreferrer" data-stop-card>
                📍 Googleマップ
              </a>
              <button type="button" class="action-btn action-btn--detail" data-action="detail" data-id="${escapeHtml(spot.id)}">
                詳細 →
              </button>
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
  }

  function renderAll(options = { fitBounds: false }) {
    const spots = getFilteredSpots();
    updateStats(spots.length);
    updateActiveFilterBadge();
    renderCards(spots);
    renderMapMarkers(spots, options.fitBounds);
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

    const btnBoundsFilter = document.getElementById("btn-bounds-filter");
    if (btnBoundsFilter) {
      btnBoundsFilter.classList.remove("is-active");
      btnBoundsFilter.setAttribute("aria-pressed", "false");
    }

    const searchInput = document.getElementById("search-input");
    if (searchInput) searchInput.value = "";
    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) sortSelect.value = "score";

    document.querySelectorAll("#pref-chips .chip").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.pref === "ALL");
    });
    document.querySelectorAll("#status-chips .chip").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.status === "ALL");
    });

    renderStaticFilterChips();
    renderAreaChips();
    renderAll({ fitBounds: true });
  }

  // ---------- Detail Modal ----------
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
      <div class="modal-header">
        <div>
          <div class="card-badges" style="margin-bottom: 6px;">
            <span class="tag-badge tag-badge--${variant}">${escapeHtml(spot.cospaTag || "コスパ最強")}</span>
            <span class="meta-pill">${escapeHtml(spot.prefecture)}・${escapeHtml(spot.area)}</span>
            <span class="meta-pill">${escapeHtml(spot.genre)}</span>
            <span class="score-badge">コスパ ${escapeHtml(spot.cospaScore || 90)}</span>
          </div>
          <h2 class="modal-title">${escapeHtml(spot.name)}</h2>
          <p class="modal-subtitle">🚉 ${escapeHtml(spot.station || "")} ／ 予算 ${escapeHtml(spot.budgetTier)}</p>
        </div>
        <button type="button" class="icon-close" data-close-dialog="detail-dialog" aria-label="閉じる">✕</button>
      </div>

      <div class="signature-bar">
        <span class="signature-menu">🍽 ${escapeHtml(spot.signatureMenu)}</span>
        <span class="signature-price">${escapeHtml(spot.signaturePrice)}</span>
      </div>

      ${spot.catchCopy ? `<p class="card-catch">「${escapeHtml(spot.catchCopy)}」</p>` : ""}

      <div class="detail-section">
        <h3>🔥 コスパ最強の理由</h3>
        <p>${escapeHtml(spot.reason || "情報なし")}</p>
      </div>

      ${
        spot.snsAngle
          ? `<div class="detail-section">
              <h3>📱 SNS・YouTubeショート話題ポイント</h3>
              <p>${escapeHtml(spot.snsAngle)}</p>
            </div>`
          : ""
      }

      ${
        spot.tips
          ? `<div class="detail-section">
              <h3>💡 狙い目・攻略ハック</h3>
              <p>${escapeHtml(spot.tips)}</p>
            </div>`
          : ""
      }

      <div class="detail-section">
        <h3>📍 アクセス・住所</h3>
        <p>${escapeHtml(spot.address || "住所未登録")}</p>
      </div>

      <div class="detail-links">
        <button type="button" class="btn${isFav ? " btn--accent" : ""}" id="detail-fav-btn">
          ${isFav ? "⭐ 行きたい済" : "☆ 行きたいに追加"}
        </button>
        <button type="button" class="btn" id="detail-visited-btn">
          ${isVisited ? "✅ 行った済" : "○ 行ったにする"}
        </button>
        <a class="btn btn--primary" href="${buildGoogleMapsUrl(spot)}" target="_blank" rel="noopener noreferrer">📍 Googleマップで開く</a>
        <a class="btn" href="${buildYouTubeUrl(spot)}" target="_blank" rel="noopener noreferrer">${directVideoUrl ? "▶ 紐づけ動画を開く" : "🎥 YouTubeショート検索"}</a>
        <a class="btn" href="${buildInstagramUrl(spot)}" target="_blank" rel="noopener noreferrer">📷 Instagram検索</a>
        <button type="button" class="btn" id="detail-share-btn">🔗 リンク共有</button>
      </div>

      <div class="detail-section">
        <h3>🎥 YouTubeショート動画（URLを貼るとここで再生できます）</h3>
        ${
          ytInfo
            ? `<div class="video-embed-wrap">
                <iframe
                  class="video-embed-frame${ytInfo.isShort ? "" : " video-embed-frame--wide"}"
                  src="https://www.youtube-nocookie.com/embed/${escapeHtml(ytInfo.id)}"
                  title="${escapeHtml(spot.name)} YouTube動画"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen
                ></iframe>
              </div>`
            : ""
        }
        <div class="video-url-row">
          <input type="url" id="detail-video-url" value="${escapeHtml(directVideoUrl)}" placeholder="https://www.youtube.com/shorts/... を貼って保存" />
          <button type="button" class="btn btn--sm btn--primary" id="detail-video-save">保存</button>
        </div>
      </div>

      <div class="detail-section">
        <h3>📝 自分用メモ（自動保存）</h3>
        <textarea id="detail-memo" class="memo-input" rows="3" placeholder="例：今度○○さんと行く／11:30までに並ぶ／塩で食べるのが最高だった…">${escapeHtml(memo)}</textarea>
      </div>

      ${spot.sourceNote ? `<p class="detail-source">情報メモ: ${escapeHtml(spot.sourceNote)}</p>` : ""}

      ${
        spot.isCustom
          ? `<div class="modal-footer">
              <button type="button" class="btn btn--danger" id="detail-delete-btn">🗑 この自分追加店を削除</button>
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
            // Fall through to clipboard copy
          }
        }
        try {
          await navigator.clipboard.writeText(shareUrl);
          showToast("このお店の共有リンクをコピーしました！");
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
          showToast("紐づけ動画を解除しました");
          return;
        }
        if (!/^https?:\/\//i.test(val)) {
          showToast("https:// から始まる動画URLを入力してください");
          return;
        }
        state.videoUrls[spot.id] = val;
        savePersistedState();
        renderAll({ fitBounds: false });
        openDetailModal(spot.id);
        showToast("ショート動画URLを保存しました！");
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
    if (state.favorites[id]) {
      delete state.favorites[id];
    } else {
      state.favorites[id] = true;
    }
    savePersistedState();
    renderAll({ fitBounds: false });
  }

  function toggleVisited(id) {
    if (state.visited[id]) {
      delete state.visited[id];
    } else {
      state.visited[id] = true;
    }
    savePersistedState();
    renderAll({ fitBounds: false });
  }

  // ---------- Gacha ----------
  function runGacha() {
    const pool = getFilteredSpots();
    const dialog = document.getElementById("gacha-dialog");
    const stage = document.getElementById("gacha-stage");
    const info = document.getElementById("gacha-pool-info");
    if (!dialog || !stage || !info) return;

    if (!dialog.open) dialog.showModal();
    clearInterval(gachaTimer);

    if (pool.length === 0) {
      info.textContent = "候補が0件です";
      stage.innerHTML = `<p>現在の絞り込み条件に該当するお店がありません。条件を緩めてお試しください！</p>`;
      return;
    }

    info.textContent = `現在の候補 ${pool.length} 軒からランダム選出！`;

    let ticks = 0;
    const maxTicks = 12;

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
          <div class="card-badges" style="justify-content:center; margin-bottom:8px;">
            <span class="tag-badge tag-badge--${variant}">${escapeHtml(candidate.cospaTag || "コスパ最強")}</span>
            <span class="meta-pill">${escapeHtml(candidate.prefecture)}・${escapeHtml(candidate.area)}</span>
            <span class="score-badge">コスパ ${escapeHtml(candidate.cospaScore || 90)}</span>
          </div>
          <h3 class="gacha-name">${escapeHtml(candidate.name)}</h3>
          <p class="card-station" style="margin:4px 0 10px;">🍽 ${escapeHtml(candidate.signatureMenu)}（${escapeHtml(candidate.signaturePrice)}）</p>
          <p class="card-catch" style="margin-bottom:12px;">${escapeHtml(candidate.catchCopy || "")}</p>
          ${
            isFinal
              ? `<div class="detail-links" style="justify-content:center;">
                  <button type="button" class="btn btn--primary" id="gacha-open-detail">詳細を見る</button>
                  <a class="btn" href="${buildYouTubeUrl(candidate)}" target="_blank" rel="noopener noreferrer">🎥 ショート</a>
                  <a class="btn" href="${buildGoogleMapsUrl(candidate)}" target="_blank" rel="noopener noreferrer">📍 Googleマップ</a>
                </div>`
              : `<p style="font-size:12px; color:var(--text-muted); margin:0;">厳選中…</p>`
          }
        </div>
      `;

      if (isFinal) {
        const detailBtn = document.getElementById("gacha-open-detail");
        if (detailBtn) {
          detailBtn.addEventListener("click", () => {
            dialog.close();
            openDetailModal(candidate.id);
          });
        }
      }
    }, 65);
  }

  // ---------- Add Restaurant ----------
  function guessCoords(prefecture, area) {
    for (const [key, coords] of Object.entries(AREA_DEFAULT_COORDS)) {
      if (area.includes(key)) {
        return [
          coords[0] + (Math.random() - 0.5) * 0.004,
          coords[1] + (Math.random() - 0.5) * 0.004,
        ];
      }
    }
    if (prefecture === "神奈川") {
      return [35.4658 + (Math.random() - 0.5) * 0.01, 139.6223 + (Math.random() - 0.5) * 0.01];
    }
    return [35.6812 + (Math.random() - 0.5) * 0.01, 139.7671 + (Math.random() - 0.5) * 0.01];
  }

  function estimateBudgetMin(budgetTier, priceText) {
    const m = String(priceText || "").replace(/,/g, "").match(/\d{3,5}/);
    if (m) return Number(m[0]);
    if (budgetTier === "〜1,000円") return 800;
    if (budgetTier === "1,000〜2,000円") return 1300;
    if (budgetTier === "2,000〜4,000円") return 2800;
    return 4500;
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
      cospaScore: Math.min(100, Math.max(70, Number(fd.get("cospaScore")) || 94)),
      cospaTag: String(fd.get("cospaTag") || "原価バグ"),
      catchCopy: String(fd.get("catchCopy") || "").trim() || `${area}の注目コスパ最強スポット`,
      reason: String(fd.get("reason") || "").trim() || "SNS・口コミで気になった自分追加スポット。",
      snsAngle: "自分で発掘してマップへ追加",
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
    showToast(`「${newSpot.name}」をマップに追加しました！`);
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
        showToast("バックアップデータを読み込みました！");
      } catch {
        showToast("JSONファイルの形式が正しくありません");
      }
    };
    reader.readAsText(file);
  }

  // ---------- Event Wiring ----------
  function setupDialogDismiss(dialogId) {
    const dialog = document.getElementById(dialogId);
    if (!dialog) return;
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  function wireEvents() {
    setupDialogDismiss("detail-dialog");
    setupDialogDismiss("add-dialog");
    setupDialogDismiss("gacha-dialog");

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
    });

    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.filters.query = searchInput.value;
        renderAll({ fitBounds: false });
      });
    }

    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        state.filters.sort = sortSelect.value;
        renderAll({ fitBounds: false });
      });
    }

    const btnReset = document.getElementById("btn-reset");
    if (btnReset) btnReset.addEventListener("click", resetFilters);

    const btnToggleFilters = document.getElementById("btn-toggle-filters");
    const chipsWrap = document.getElementById("filter-chips-wrap");
    if (btnToggleFilters && chipsWrap) {
      btnToggleFilters.addEventListener("click", () => {
        const collapsed = chipsWrap.classList.toggle("is-collapsed");
        btnToggleFilters.setAttribute("aria-expanded", String(!collapsed));
        if (map) setTimeout(() => map.invalidateSize(), 120);
      });
    }

    const prefChips = document.getElementById("pref-chips");
    if (prefChips) {
      prefChips.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-pref]");
        if (!btn) return;
        state.filters.pref = btn.dataset.pref;
        state.filters.area = "ALL";
        prefChips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === btn));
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
        areaChips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === btn));
        renderAll({ fitBounds: true });
      });
    }

    const statusChips = document.getElementById("status-chips");
    if (statusChips) {
      statusChips.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-status]");
        if (!btn) return;
        state.filters.status = btn.dataset.status;
        statusChips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === btn));
        renderAll({ fitBounds: false });
      });
    }

    if (chipsWrap) {
      chipsWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-filter-key]");
        if (!btn) return;
        const key = btn.dataset.filterKey;
        const val = btn.dataset.filterVal;
        state.filters[key] = state.filters[key] === val ? "ALL" : val;
        renderStaticFilterChips();
        renderAll({ fitBounds: false });
      });
    }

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
          else if (action === "detail") openDetailModal(id);
          return;
        }

        const card = e.target.closest(".spot-card");
        if (card) {
          selectSpot(card.dataset.id, { scrollCard: false, flyTo: true });
        }
      });
    }

    document.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => jumpMap(btn.dataset.jump));
    });

    const btnLocate = document.getElementById("btn-locate");
    if (btnLocate) {
      btnLocate.addEventListener("click", () => {
        if (!navigator.geolocation) {
          showToast("このブラウザでは現在地取得に対応していません");
          return;
        }
        showToast("現在地を取得中...");
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            if (map && typeof window.L !== "undefined") {
              if (userLocationMarker) map.removeLayer(userLocationMarker);
              userLocationMarker = window.L.circleMarker([latitude, longitude], {
                radius: 8,
                color: "#ffffff",
                weight: 3,
                fillColor: "#3b82f6",
                fillOpacity: 1,
              })
                .bindPopup("📍 現在地")
                .addTo(map);
              map.flyTo([latitude, longitude], 14, { duration: 0.6 });
              showToast("現在地へ移動しました！");
            }
          },
          () => {
            showToast("現在地の取得が許可されませんでした");
          },
          { enableHighAccuracy: false, timeout: 8000 }
        );
      });
    }

    const btnBoundsFilter = document.getElementById("btn-bounds-filter");
    if (btnBoundsFilter) {
      btnBoundsFilter.addEventListener("click", () => {
        state.filters.inBounds = !state.filters.inBounds;
        btnBoundsFilter.classList.toggle("is-active", state.filters.inBounds);
        btnBoundsFilter.setAttribute("aria-pressed", String(state.filters.inBounds));
        renderAll({ fitBounds: false });
        showToast(state.filters.inBounds ? "表示中の地図範囲で絞り込み中" : "地図範囲の絞り込みを解除しました");
      });
    }

    const btnTheme = document.getElementById("btn-theme");
    if (btnTheme) {
      btnTheme.addEventListener("click", () => {
        applyTheme(state.theme === "dark" ? "light" : "dark");
        savePersistedState();
      });
    }

    const btnAdd = document.getElementById("btn-add");
    if (btnAdd) {
      btnAdd.addEventListener("click", () => {
        const dialog = document.getElementById("add-dialog");
        if (dialog) dialog.showModal();
      });
    }

    const addForm = document.getElementById("add-form");
    if (addForm) addForm.addEventListener("submit", handleAddSubmit);

    const btnGacha = document.getElementById("btn-gacha");
    if (btnGacha) btnGacha.addEventListener("click", runGacha);
    const btnReroll = document.getElementById("btn-gacha-reroll");
    if (btnReroll) btnReroll.addEventListener("click", runGacha);

    const btnExport = document.getElementById("btn-export");
    if (btnExport) btnExport.addEventListener("click", exportData);

    const inputImport = document.getElementById("input-import");
    if (inputImport) {
      inputImport.addEventListener("change", () => {
        importData(inputImport.files && inputImport.files[0]);
        inputImport.value = "";
      });
    }

    const workspace = document.querySelector(".workspace");
    document.querySelectorAll(".mobile-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const view = tab.dataset.view;
        document.querySelectorAll(".mobile-tab").forEach((t) => t.classList.toggle("is-active", t === tab));
        if (workspace) workspace.setAttribute("data-mobile-view", view);
        if ((view === "map" || view === "split") && map) {
          setTimeout(() => map.invalidateSize(), 120);
        }
      });
    });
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
    renderAll({ fitBounds: true });
    requestAnimationFrame(() => {
      if (map) {
        map.invalidateSize();
        renderMapMarkers(getFilteredSpots(), true);
      }
      const targetSpotId = new URLSearchParams(window.location.search).get("spot");
      if (targetSpotId && getAllSpots().some((s) => s.id === targetSpotId)) {
        selectSpot(targetSpotId, { scrollCard: true, flyTo: true });
        openDetailModal(targetSpotId);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();

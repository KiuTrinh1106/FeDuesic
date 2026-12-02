const partnerMapDocument = `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bản đồ Mạng lưới Đối tác Quốc tế - Phòng KH&HTQT | Trường ĐHKT - ĐHĐN</title>
  
  <!-- Google Fonts: Inter -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>

  <!-- Lucide Icons -->
  <script src="https://unpkg.com/lucide@latest"></script>

  <!-- D3.js v7 & TopoJSON Client v3 -->
  <script src="https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/topojson-client@3/dist/topojson-client.min.js"></script>

  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'sans-serif'],
          },
          colors: {
            due: {
              50: '#eff6ff',
              100: '#dbeafe',
              200: '#bfdbfe',
              500: '#3b82f6',
              600: '#2563eb',
              700: '#1d4ed8',
              800: '#1e40af',
              900: '#1e3a8a',
            }
          }
        }
      }
    }
  </script>

  <style>
    body {
      font-family: 'Inter', sans-serif;
      background-color: #f8fafc;
      color: #0f172a;
      overflow-x: hidden;
    }

    /* Custom Scrollbar */
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: #f1f5f9;
    }
    ::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 9999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }

    /* D3 Interactive Vector Map Viewport */
    #vector-map-container {
      background-color: #f1f5f9;
      background-image: radial-gradient(circle at 50% 45%, #f8fafc 0%, #e8eef5 100%);
      cursor: grab;
      user-select: none;
      touch-action: none;
    }
    #vector-map-container:active {
      cursor: grabbing;
    }

    /* Country Polygons & Choropleth Styling */
    .country-path {
      stroke: #cbd5e1;
      stroke-linejoin: round;
      stroke-linecap: round;
      transition: fill 0.2s ease, stroke 0.2s ease;
    }
    .country-path:hover {
      stroke: #2563eb !important;
      filter: brightness(0.98);
    }

    /* Graticule & Sphere */
    .map-sphere {
      fill: #f1f5f9;
      stroke: #cbd5e1;
      stroke-width: 0.7;
    }
    .graticule-path {
      fill: none;
      stroke: #cbd5e1;
      stroke-opacity: 0.45;
      stroke-dasharray: 2.5 2.5;
    }

    /* Origin DUE Radar Pulse */
    @keyframes radarPulse {
      0% { transform: scale(0.65); opacity: 0.92; }
      75% { transform: scale(3.1); opacity: 0; }
      100% { transform: scale(3.1); opacity: 0; }
    }
    .due-radar-ring {
      animation: radarPulse 2.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
      transform-box: fill-box;
      transform-origin: center;
    }

    /* Animated Connection Flight Arcs */
    @keyframes dashFlow {
      to {
        stroke-dashoffset: -24;
      }
    }
    .connection-arc {
      fill: none;
      stroke-linecap: round;
      animation: dashFlow 1.5s linear infinite;
      pointer-events: none;
    }

    /* Marker Pin Hover */
    .map-pin-group {
      cursor: pointer;
    }
    .map-pin-group:hover .pin-shape {
      filter: drop-shadow(0 4px 8px rgba(15, 23, 42, 0.35));
    }
  </style>
  <style id="embedded-partner-map-layout">
    html, body { min-height: 100%; height: auto; overflow-x: hidden; overflow-y: auto; }
    body { display: block !important; background: #f8fafc; }
    body > #sidebar, body > #sidebar-overlay { display: none !important; }
    body > div.flex-1 { display: block !important; height: auto !important; min-height: 0 !important; overflow: visible !important; }
    body > div.flex-1 > header { display: none !important; }
    body > div.flex-1 > main { display: flex !important; flex-direction: column; gap: 12px !important; height: auto !important; min-height: 0 !important; overflow: visible !important; padding: 0 !important; }
    body > div.flex-1 > main > div:first-child { display: none !important; }
    #map-section { display: block !important; margin: 0 !important; }
    #map-section > div:first-child { width: 100%; min-height: 0; grid-column: 1 / -1 !important; }
    #vector-map-container { height: min(72vh, 760px); min-height: 500px !important; flex: none !important; }
    #world-svg { width: 100%; height: 100%; }
    #table-section { display: none !important; }
    #country-hover-tooltip, #full-partner-modal { position: fixed; }
    @media (max-width: 640px) {
      #vector-map-container { height: 62vh; min-height: 440px !important; }
      #map-section > div:first-child > div:first-child { padding: 10px 12px; }
      #map-section > div:first-child > div:first-child > div:last-child { display: none; }
    }
  </style>
</head>
<body class="flex h-screen overflow-hidden text-slate-800">

  <!-- ==================== SIDEBAR TRÁI CỐ ĐỊNH (ĐỒNG BỘ HỆ THỐNG DUE) ==================== -->
  <aside id="sidebar" class="fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-300 -translate-x-full lg:translate-x-0 lg:static lg:shrink-0">
    <div>
      <!-- Logo & Đơn vị -->
      <div class="px-5 py-5 border-b border-slate-100 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 36 40" class="w-6 h-6">
              <path d="M18 2L33 8V21C33 30.5 26.5 36.5 18 38.5C9.5 36.5 3 30.5 3 21V8L18 2Z" fill="#ffffff" stroke="#1e3a8a" stroke-width="2.5"/>
              <text x="7" y="23" font-family="Inter, sans-serif" font-weight="800" font-size="10" fill="#ea580c">D</text>
              <text x="14.5" y="23" font-family="Inter, sans-serif" font-weight="800" font-size="10" fill="#16a34a">U</text>
              <text x="22" y="23" font-family="Inter, sans-serif" font-weight="800" font-size="10" fill="#1d4ed8">E</text>
            </svg>
          </div>
          <div>
            <div class="font-bold text-slate-900 text-sm tracking-tight leading-tight">PHÒNG KH&HTQT</div>
            <div class="text-xs text-slate-500 mt-0.5">Trường ĐHKT · ĐHĐN</div>
          </div>
        </div>
        <button id="close-sidebar-btn" class="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <!-- 5 Phân hệ -->
      <div class="px-3 py-4">
        <div class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          PHÂN HỆ
        </div>
        <nav class="space-y-1">
          <a href="#dashboard" onclick="showToast('Đang tại phân hệ Dashboard & Báo cáo (UC 06.3)')" class="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#eff6ff] text-[#1d4ed8] font-semibold text-sm transition-colors">
            <i data-lucide="layout-dashboard" class="w-4 h-4 text-[#1d4ed8] shrink-0"></i>
            <span>Dashboard & Báo cáo</span>
          </a>
          
        </nav>
      </div>
    </div>

    <!-- Footer Tài khoản -->
    <div class="p-4 border-t border-slate-200 bg-slate-50/70">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-9 h-9 rounded-full bg-due-600 text-white font-semibold text-sm flex items-center justify-center shrink-0 shadow-xs">
            Q
          </div>
          <div class="min-w-0">
            <div class="text-sm font-semibold text-slate-800 truncate">Quản trị viên</div>
            <div class="text-xs text-slate-500 truncate">Admin</div>
          </div>
        </div>
        <button onclick="showToast('Đã ghi nhận yêu cầu đăng xuất hệ thống (UC 01.2)')" class="text-xs font-medium text-slate-500 hover:text-red-600 px-2 py-1.5 rounded-md hover:bg-red-50 transition-colors shrink-0">
          Đăng xuất
        </button>
      </div>
    </div>
  </aside>

  <!-- Overlay mobile -->
  <div id="sidebar-overlay" class="fixed inset-0 bg-slate-900/40 z-30 hidden lg:hidden"></div>

  <!-- ==================== MAIN WORKSPACE ==================== -->
  <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
    
    <!-- Header & Breadcrumb & Tabs -->
    <header class="bg-white border-b border-slate-200 px-4 sm:px-6 pt-3 shrink-0">
      <div class="flex items-center justify-between gap-4 pb-3">
        <div class="flex items-center gap-3 min-w-0">
          <button id="open-sidebar-btn" class="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>
          <nav class="flex items-center text-xs sm:text-sm text-slate-500 gap-1.5 truncate">
            <span class="hover:text-slate-800 cursor-pointer">Trang chủ</span>
            <i data-lucide="chevron-right" class="w-4 h-4 text-slate-400 shrink-0"></i>
            <span class="hover:text-slate-800 cursor-pointer">Dashboard & Báo cáo</span>
            <i data-lucide="chevron-right" class="w-4 h-4 text-slate-400 shrink-0"></i>
            <span class="font-semibold text-due-700 truncate">Bản đồ đối tác quốc tế</span>
          </nav>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <span class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-due-700 border border-blue-200">
            <i data-lucide="globe" class="w-3.5 h-3.5"></i>
            D3.js + TopoJSON World-Atlas
          </span>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Dữ liệu 2026
          </span>
        </div>
      </div>

      <!-- Tabs chuẩn theo thiết kế hệ thống -->
      <div class="flex items-center gap-6 -mb-px overflow-x-auto">
        <button onclick="switchSubTab('map')" id="subtab-map" class="py-2.5 px-1 border-b-2 border-due-600 text-due-600 font-semibold text-sm whitespace-nowrap flex items-center gap-2">
          <i data-lucide="globe-2" class="w-4 h-4"></i>
          <span>Dashboard & Bản đồ các nước</span>
        </button>
        
      </div>
    </header>

    <!-- Scrollable Main Content -->
    <main class="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">

      <!-- Page Title & View Switcher -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span>Bản đồ mạng lưới đối tác quốc tế</span>
            <span class="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-blue-100 text-due-700">UC 06.3</span>
          </h1>
          <p class="text-sm text-slate-500 mt-0.5">
            Phân bố ranh giới quốc gia chuẩn quốc tế (D3.js + TopoJSON) kết hợp định vị 58 đơn vị đối tác thực tế từ danh mục đoàn đến năm 2026.
          </p>
        </div>

        
      </div>

      

      <!-- ==================== THANH BỘ LỌC & ĐIỀU KHIỂN TRỰC TIẾP ==================== -->
      <section class="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-3 items-end">
          <!-- Tìm kiếm -->
          <div class="xl:col-span-5">
            <label class="block text-xs font-semibold text-slate-600 mb-1">Tìm tên đơn vị, thành phố, quốc gia hoặc số công văn</label>
            <div class="relative">
              <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
              <input id="filter-search" type="text" placeholder="VD: UTEP, CV 3871, London, Okayama, SMU, Erasmus..." 
                class="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-due-500 transition-all" />
            </div>
          </div>

          <!-- Lọc Châu lục / Quốc gia -->
          <div class="xl:col-span-3">
            <label class="block text-xs font-semibold text-slate-600 mb-1">Khu vực / Quốc gia</label>
            <select id="filter-country" class="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-due-500">
              <option value="ALL">Tất cả khu vực & quốc gia</option>
              <optgroup label="Theo khu vực địa lý">
                <option value="REGION:ASIA_PACIFIC">Châu Á - Thái Bình Dương</option>
                <option value="REGION:EUROPE">Châu Âu</option>
                <option value="REGION:NORTH_AMERICA">Bắc Mỹ</option>
              </optgroup>
              <optgroup id="country-options-group" label="Theo từng quốc gia / vùng lãnh thổ">
                <!-- Populated dynamically -->
              </optgroup>
            </select>
          </div>

          <!-- Lọc Loại hình đơn vị -->
          <div class="xl:col-span-3">
            <label class="block text-xs font-semibold text-slate-600 mb-1">Loại hình đơn vị</label>
            <select id="filter-orgtype" class="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-due-500">
              <option value="ALL">Tất cả loại hình đơn vị (58)</option>
              <option value="UNIVERSITY">Trường đại học / Học viện</option>
              <option value="ASSOCIATION">Hiệp hội / Tổ chức chuyên môn</option>
              <option value="ENTERPRISE">Doanh nghiệp / Tập đoàn</option>
              <option value="DIPLOMATIC">Cơ quan ngoại giao / Quốc tế</option>
            </select>
          </div>

          <!-- Nút Đặt lại -->
          <div class="xl:col-span-1">
            <button onclick="resetAllFilters()" title="Đặt lại bộ lọc" class="w-full px-3 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 flex items-center justify-center gap-1.5 transition-colors">
              <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
              <span class="xl:hidden">Đặt lại</span>
            </button>
          </div>
        </div>

        <!-- Thanh công cụ phụ: Bật/tắt đường cung kết nối, gom cụm & Phóng nhanh vùng -->
        <div class="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-4">
            <!-- Toggle đường cung từ Đà Nẵng -->
            <label class="inline-flex items-center gap-2 cursor-pointer select-none">
              <input id="toggle-arcs" type="checkbox" checked class="sr-only peer" />
              <div class="relative w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-due-600"></div>
              <span class="text-xs font-medium text-slate-700">Đường bay kết nối từ DUE (Đà Nẵng)</span>
            </label>

            <!-- Toggle gom cụm mốc gần nhau khi zoom xa -->
            <label class="inline-flex items-center gap-2 cursor-pointer select-none">
              <input id="toggle-cluster" type="checkbox" checked class="sr-only peer" />
              <div class="relative w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-due-600"></div>
              <span class="text-xs font-medium text-slate-700">Gom cụm thông minh khi zoom xa</span>
            </label>
          </div>

          <!-- Nút thu phóng nhanh khu vực -->
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] font-medium text-slate-400 mr-1">Góc nhìn nhanh:</span>
            <button onclick="flyToRegion('GLOBAL')" class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-due-700 hover:bg-blue-100 transition-colors">
              Toàn cầu
            </button>
            <button onclick="flyToRegion('ASIA_PACIFIC')" class="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-due-700 transition-colors">
              Châu Á - TBD
            </button>
            <button onclick="flyToRegion('EUROPE')" class="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-due-700 transition-colors">
              Châu Âu
            </button>
            <button onclick="flyToRegion('NORTH_AMERICA')" class="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-due-700 transition-colors">
              Bắc Mỹ
            </button>
            <button onclick="flyToDueOrigin()" class="px-2.5 py-1 rounded-lg text-xs font-medium bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 transition-colors flex items-center gap-1">
              <i data-lucide="navigation" class="w-3 h-3"></i>
              <span>Trụ sở DUE</span>
            </button>
          </div>
        </div>
      </section>

      <!-- ==================== KHU VỰC BẢN ĐỒ D3.JS TOPOJSON + DANH SÁCH ĐỐI TÁC 2 CHIỀU ==================== -->
      <section id="map-section" class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        <!-- Cột Trái (8/12): Bản đồ D3.js Natural Earth + TopoJSON World-Atlas -->
        <div class="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col relative">
          
          <!-- Thanh trạng thái trên bản đồ -->
          <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="flex items-center gap-2 font-medium text-slate-700">
              <span class="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block"></span>
              <span>Trụ sở xuất phát: <strong>71 Ngũ Hành Sơn, Đà Nẵng</strong> (16.0472° N, 108.2427° E)</span>
            </div>
            <div class="text-slate-500 flex items-center gap-2">
              <span id="zoom-level-badge" class="font-mono text-[11px] bg-white border border-slate-200 px-2 py-0.5 rounded-md text-slate-600">Zoom: 1.0x</span>
              <span class="hidden sm:inline">Cuộn chuột để zoom · Kéo thả để di chuyển</span>
            </div>
          </div>

          <!-- Khung SVG D3 Vector Map -->
          <div id="vector-map-container" class="relative flex-1 min-h-[550px] overflow-hidden">
            <svg id="world-svg" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid meet" class="w-full h-full block">
              <defs>
                <linearGradient id="arcGradientBlue" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#f97316" stop-opacity="0.88" />
                  <stop offset="100%" stop-color="#2563eb" stop-opacity="0.72" />
                </linearGradient>
                <filter id="pinShadow" x="-35%" y="-35%" width="170%" height="170%">
                  <feDropShadow dx="0" dy="1.5" stdDeviation="1.3" flood-color="#0f172a" flood-opacity="0.32" />
                </filter>
              </defs>

              <!-- Viewport Transform Group (Controlled by d3.zoom) -->
              <g id="map-viewport-group">
                <!-- 1. Khối cầu & Lưới kinh vĩ tuyến -->
                <g id="graticules-layer"></g>

                <!-- 2. Ranh giới từng quốc gia TopoJSON (Choropleth) -->
                <g id="countries-layer"></g>

                <!-- 3. Đường cung kết nối từ DUE Đà Nẵng -->
                <g id="arcs-layer"></g>

                <!-- 4. Mốc trụ sở gốc DUE tại Đà Nẵng -->
                <g id="origin-layer"></g>

                <!-- 5. 49 Mốc địa chỉ đối tác (Pins & Clusters) -->
                <g id="markers-layer"></g>
              </g>
            </svg>

            <!-- Tooltip nổi khi di chuột qua từng quốc gia -->
            <div id="country-hover-tooltip" class="hidden pointer-events-none fixed z-40 bg-slate-900/95 text-white px-3 py-2 rounded-xl shadow-lg border border-slate-700 text-xs max-w-[230px]">
              <div id="cht-name" class="font-bold text-white flex items-center gap-1.5">Quốc gia</div>
              <div id="cht-stats" class="text-[11px] text-blue-300 mt-0.5">0 đối tác hợp tác</div>
            </div>

            <!-- Bộ nút điều khiển Zoom (+ / - / Reset) góc trên phải -->
            <div class="absolute top-3.5 right-3.5 z-20 flex flex-col bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl shadow-md overflow-hidden">
              <button onclick="zoomMapBy(1.5)" title="Phóng to (+)" class="p-2.5 text-slate-700 hover:bg-blue-50 hover:text-due-700 border-b border-slate-100 transition-colors">
                <i data-lucide="plus" class="w-4 h-4"></i>
              </button>
              <button onclick="zoomMapBy(1 / 1.5)" title="Thu nhỏ (-)" class="p-2.5 text-slate-700 hover:bg-blue-50 hover:text-due-700 border-b border-slate-100 transition-colors">
                <i data-lucide="minus" class="w-4 h-4"></i>
              </button>
              <button onclick="flyToRegion('GLOBAL')" title="Đặt lại toàn cầu" class="p-2.5 text-slate-700 hover:bg-blue-50 hover:text-due-700 transition-colors">
                <i data-lucide="maximize-2" class="w-4 h-4"></i>
              </button>
            </div>

            <!-- Thẻ Popover địa chỉ nổi trực tiếp trên bản đồ khi chọn 1 Pin -->
            <div id="map-popover" class="hidden absolute z-30 w-72 sm:w-80 bg-white/98 backdrop-blur-xs rounded-2xl border border-slate-200 shadow-xl p-3.5 text-xs transition-all">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span id="pop-stt-badge" class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-900 text-white">#01</span>
                  <span id="pop-orgtype-badge" class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 text-due-700">Trường ĐH</span>
                  <span id="pop-date-badge" class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">2026</span>
                </div>
                <button onclick="closeMapPopover()" class="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100">
                  <i data-lucide="x" class="w-3.5 h-3.5"></i>
                </button>
              </div>

              <div id="pop-title" class="font-bold text-sm text-slate-900 mt-2 leading-snug">Tên đối tác</div>
              <div class="text-slate-500 mt-1 flex items-start gap-1">
                <i data-lucide="map-pin" class="w-3.5 h-3.5 text-due-600 shrink-0 mt-0.5"></i>
                <span id="pop-address">Thành phố, Quốc gia</span>
              </div>
              <div id="pop-coords" class="font-mono text-[10px] text-slate-400 mt-1 pl-4.5">GPS: 0.0000, 0.0000</div>

              <div class="mt-2.5 pt-2 border-t border-slate-100 space-y-1 text-[11px]">
                <div class="text-slate-600"><strong class="text-slate-800">Số công văn:</strong> <span id="pop-cv" class="font-mono text-due-700">-</span></div>
                <div class="text-slate-600"><strong class="text-slate-800">Nội dung 2026:</strong> <span id="pop-activity">-</span></div>
              </div>

              <button onclick="openFullPartnerModal()" class="mt-3 w-full py-1.5 px-3 bg-due-600 hover:bg-due-700 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5">
                <span>Mở hồ sơ đoàn đến (UC 02.4)</span>
                <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
              </button>
            </div>

            <!-- Chú giải màu sắc & ký hiệu góc dưới trái -->
            <div class="absolute bottom-3.5 left-3.5 z-20 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl p-3 shadow-md text-xs space-y-1.5 max-w-[250px]">
              <div class="font-bold text-slate-800 text-[11px] uppercase tracking-wider">Chú giải phân loại mốc Pins</div>
              <div class="flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-full bg-orange-500 border-2 border-white shadow-xs shrink-0"></span>
                <span class="text-slate-700 font-medium">Trường ĐHKT - ĐHĐN (Đà Nẵng)</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-[#16a34a] border border-white shadow-xs shrink-0"></span>
                <span class="text-slate-600 text-[11px]">Trường đại học / Học viện</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-[#7c3aed] border border-white shadow-xs shrink-0"></span>
                <span class="text-slate-600 text-[11px]">Hiệp hội / Tổ chức chuyên môn</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full bg-[#0284c7] border border-white shadow-xs shrink-0"></span>
                <span class="text-slate-600 text-[11px]">Doanh nghiệp / Cơ quan ngoại giao</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-full bg-[#1d4ed8] border-2 border-white shadow-xs shrink-0"></span>
                <span class="text-slate-600 text-[11px]">Cụm nhiều mốc gần nhau</span>
              </div>
              <div class="pt-1 border-t border-slate-100">
                <div class="text-[10px] text-slate-500 mb-1">Mật độ đơn vị theo quốc gia:</div>
                <div class="flex items-center gap-1 text-[10px] text-slate-500">
                  <span>1</span>
                  <span class="h-2.5 flex-1 rounded-xs bg-[#dbeafe] border border-slate-200"></span>
                  <span class="h-2.5 flex-1 rounded-xs bg-[#bfdbfe] border border-slate-200"></span>
                  <span class="h-2.5 flex-1 rounded-xs bg-[#93c5fd] border border-slate-200"></span>
                  <span class="h-2.5 flex-1 rounded-xs bg-[#60a5fa] border border-slate-200"></span>
                  <span>10+</span>
                </div>
              </div>
            </div>

            <!-- Nhãn trạng thái nguồn dữ liệu bản đồ (Chuẩn quốc tế / Dự phòng ngoại tuyến) góc dưới phải -->
            <div id="map-source-badge" class="absolute bottom-3.5 right-3.5 z-20 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-lg px-2.5 py-1.5 shadow-sm text-[11px] font-medium text-slate-600 flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              <span>Đang tải dữ liệu ranh giới quốc tế...</span>
            </div>
          </div>
        </div>

        


  <!-- ==================== MODAL HỒ SƠ ĐẦY ĐỦ ĐỐI TÁC (UC 02.4) ==================== -->
  <div id="full-partner-modal" class="fixed inset-0 z-50 hidden items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs">
    <div class="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50">
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <span id="modal-stt-badge" class="px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-900 text-white">#01</span>
            <span id="modal-orgtype-badge" class="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-blue-100 text-due-700">Trường đại học / Học viện</span>
            <span id="modal-date-badge" class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">2026</span>
          </div>
          <h3 id="modal-title" class="text-lg font-bold text-slate-900 mt-1.5">Tên tổ chức đối tác</h3>
          <p id="modal-subtitle" class="text-xs text-slate-500 mt-0.5">Địa chỉ · Quốc gia</p>
        </div>
        <button onclick="closeFullPartnerModal()" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="p-6 overflow-y-auto space-y-4 text-sm">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
          <div>
            <div class="text-xs text-slate-500">Thành phố & Quốc gia</div>
            <div id="modal-city-country" class="font-semibold text-slate-800 mt-0.5">-</div>
          </div>
          <div>
            <div class="text-xs text-slate-500">Tọa độ định vị GPS</div>
            <div id="modal-gps" class="font-mono text-xs font-semibold text-due-700 mt-1">-</div>
          </div>
          <div>
            <div class="text-xs text-slate-500">Thời gian làm việc (2026)</div>
            <div id="modal-visit-date" class="font-semibold text-slate-800 mt-0.5">-</div>
          </div>
          <div>
            <div class="text-xs text-slate-500">Số công văn lưu trữ</div>
            <div id="modal-cv" class="font-mono text-xs font-semibold text-emerald-700 mt-1">-</div>
          </div>
        </div>

        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Nội dung làm việc & Hợp tác (Trích từ Danh mục đoàn đến 2026)</h4>
          <p id="modal-history" class="text-slate-700 bg-blue-50/60 p-3.5 rounded-xl border border-blue-100 text-xs leading-relaxed">-</p>
        </div>
      </div>

      <div class="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
        <span class="text-[11px] text-slate-400">Nguồn dữ liệu: Danh mục đoàn đến HTQT 2026 · Phòng KH&HTQT</span>
        <button onclick="closeFullPartnerModal()" class="px-4 py-2 bg-due-600 hover:bg-due-700 text-white text-xs font-semibold rounded-lg">
          Đóng hồ sơ
        </button>
      </div>
    </div>
  </div>



  <!-- ==================== JAVASCRIPT: D3.JS TOPOJSON WORLD-ATLAS + AUTO-FALLBACK + 49 PARTNERS ==================== -->
  <script>
    const MAP_WIDTH = 1000;
    const MAP_HEIGHT = 520;

    /**
     * 1. PHÉP CHIẾU D3 NATURAL EARTH 1 (TỐI ƯU HIỂN THỊ BẢN ĐỒ QUỐC TẾ)
     */
    const projection = d3.geoNaturalEarth1()
      .scale(192)
      .translate([MAP_WIDTH / 2, MAP_HEIGHT / 2 + 18]);

    const geoPathGenerator = d3.geoPath().projection(projection);

    /**
     * 2. BẢNG ÁNH XẠ MÃ SỐ ISO-3166-1 NUMERIC TRONG WORLD-ATLAS -> TÊN QUỐC GIA TRONG HỆ THỐNG DUE
     */
    const ISO_TO_DUE_COUNTRY = {
      "840": "Hoa Kỳ",
      "124": "Canada",
      "826": "Anh Quốc",
      "372": "Ireland",
      "250": "Pháp",
      "276": "Đức",
      "528": "Hà Lan",
      "056": "Bỉ",
      "752": "Thụy Điển",
      "642": "Rumani",
      "380": "Ý",
      "040": "Áo",
      "392": "Nhật Bản",
      "410": "Hàn Quốc",
      "156": "Trung Quốc",
      "158": "Đài Loan (Trung Quốc)",
      "702": "Singapore",
      "458": "Malaysia",
      "764": "Thái Lan",
      "418": "Lào",
      "608": "Philippines",
      "036": "Úc",
      "554": "New Zealand",
      "704": "Việt Nam (Quốc tế)"
    };

    const ISO_ENGLISH_NAMES = {
      "484": "Mexico", "076": "Brazil", "032": "Argentina",
      "643": "Liên bang Nga", "356": "Ấn Độ", "360": "Indonesia", "116": "Campuchia",
      "104": "Myanmar", "724": "Tây Ban Nha", "620": "Bồ Đào Nha", "616": "Ba Lan",
      "578": "Na Uy", "246": "Phần Lan", "208": "Đan Mạch", "756": "Thụy Sĩ",
      "300": "Hy Lạp", "792": "Thổ Nhĩ Kỳ", "682": "Ả Rập Xê Út", "784": "UAE",
      "818": "Ai Cập", "710": "Nam Phi", "566": "Nigeria", "404": "Kenya"
    };

    /**
     * 3. BỘ DỮ LIỆU GEOJSON DỰ PHÒNG NỘI BỘ (AUTO-FALLBACK KHI MẤT MẠNG / LỖI CDN)
     * Các đa giác được làm mịn tự nhiên theo đúng chuẩn GeoJSON [lng, lat] để đảm bảo không bao giờ lỗi.
     */
    const FALLBACK_GEOJSON = {
      type: "FeatureCollection",
      features: [
        { type: "Feature", id: "840", properties: { name: "United States" }, geometry: { type: "Polygon", coordinates: [[[-124.7,48.4],[-123.0,49.0],[-114.0,49.0],[-104.0,49.0],[-95.1,49.3],[-89.5,48.0],[-84.8,46.5],[-82.4,43.0],[-79.0,43.3],[-75.0,45.0],[-71.5,45.0],[-67.0,45.1],[-69.9,41.7],[-74.0,40.6],[-75.5,38.5],[-76.0,35.2],[-80.8,32.0],[-80.1,25.8],[-81.8,24.6],[-82.9,29.1],[-89.4,29.3],[-94.8,29.3],[-97.2,26.0],[-99.5,27.5],[-103.3,29.0],[-106.5,31.8],[-111.0,31.3],[-114.7,32.7],[-117.1,32.6],[-120.6,34.5],[-122.4,37.8],[-124.2,40.4],[-124.4,43.4],[-124.7,48.4]]] } },
        { type: "Feature", id: "124", properties: { name: "Canada" }, geometry: { type: "Polygon", coordinates: [[[-141.0,60.3],[-141.0,69.6],[-133.0,69.5],[-123.0,70.2],[-110.0,73.5],[-95.0,73.0],[-82.0,69.5],[-78.5,62.5],[-64.5,60.2],[-55.7,52.0],[-60.0,46.2],[-67.0,45.1],[-75.0,45.0],[-82.4,43.0],[-89.5,48.0],[-95.1,49.3],[-114.0,49.0],[-123.0,49.0],[-128.0,52.0],[-133.0,55.0],[-141.0,60.3]]] } },
        { type: "Feature", id: "484", properties: { name: "Mexico" }, geometry: { type: "Polygon", coordinates: [[[-117.1,32.6],[-111.0,31.3],[-106.5,31.8],[-99.5,27.5],[-97.2,26.0],[-97.5,21.5],[-92.5,18.2],[-87.1,21.5],[-88.2,18.5],[-92.2,14.8],[-96.5,15.8],[-105.2,20.4],[-109.5,25.5],[-114.7,31.5],[-117.1,32.6]]] } },
        { type: "Feature", id: "076", properties: { name: "South America" }, geometry: { type: "Polygon", coordinates: [[[-78.0,9.0],[-72.0,12.0],[-61.5,10.2],[-51.0,2.2],[-44.0,-2.3],[-35.0,-6.0],[-38.5,-13.0],[-41.0,-22.5],[-48.5,-26.5],[-53.5,-33.5],[-58.5,-38.5],[-63.5,-41.5],[-66.5,-48.0],[-68.5,-54.5],[-73.5,-53.0],[-75.0,-46.0],[-72.0,-36.5],[-70.3,-24.0],[-71.2,-18.0],[-77.5,-12.0],[-81.0,-5.0],[-79.0,2.0],[-78.0,9.0]]] } },
        { type: "Feature", id: "826", properties: { name: "United Kingdom" }, geometry: { type: "Polygon", coordinates: [[[-5.6,50.1],[-1.3,50.7],[1.4,51.3],[1.7,52.6],[0.1,53.6],[-1.5,55.0],[-2.1,56.0],[-1.8,57.6],[-3.2,58.6],[-5.1,58.5],[-5.6,56.8],[-4.8,55.0],[-3.2,54.5],[-3.1,53.4],[-4.6,53.2],[-5.2,51.9],[-3.2,51.4],[-5.6,50.1]]] } },
        { type: "Feature", id: "372", properties: { name: "Ireland" }, geometry: { type: "Polygon", coordinates: [[[-10.2,51.8],[-9.9,53.4],[-8.3,54.6],[-6.1,55.1],[-5.6,54.4],[-6.2,53.3],[-6.4,52.2],[-8.5,51.7],[-10.2,51.8]]] } },
        { type: "Feature", id: "250", properties: { name: "France" }, geometry: { type: "Polygon", coordinates: [[[-4.6,48.4],[-1.5,49.6],[2.3,51.0],[6.0,49.5],[7.8,48.9],[7.1,46.5],[6.8,44.2],[7.4,43.7],[4.8,43.4],[3.1,42.5],[-1.7,43.4],[-1.2,46.0],[-4.6,48.4]]] } },
        { type: "Feature", id: "276", properties: { name: "Germany" }, geometry: { type: "Polygon", coordinates: [[[6.0,51.8],[7.2,53.6],[8.8,54.8],[11.2,54.3],[14.2,53.9],[14.8,51.2],[12.2,50.3],[13.5,48.5],[10.2,47.5],[7.6,47.6],[7.8,48.9],[6.2,49.6],[6.0,51.8]]] } },
        { type: "Feature", id: "528", properties: { name: "Netherlands" }, geometry: { type: "Polygon", coordinates: [[[3.4,51.4],[4.8,52.9],[6.8,53.4],[7.1,52.2],[6.0,51.8],[4.5,51.3],[3.4,51.4]]] } },
        { type: "Feature", id: "056", properties: { name: "Belgium" }, geometry: { type: "Polygon", coordinates: [[[2.6,51.1],[4.5,51.4],[6.1,50.8],[5.8,49.6],[4.2,50.0],[2.6,51.1]]] } },
        { type: "Feature", id: "752", properties: { name: "Sweden" }, geometry: { type: "Polygon", coordinates: [[[11.2,58.8],[12.8,55.5],[16.2,56.2],[18.2,59.3],[20.5,63.5],[24.0,65.8],[20.5,68.8],[16.0,67.5],[12.2,63.5],[11.2,58.8]]] } },
        { type: "Feature", id: "642", properties: { name: "Romania" }, geometry: { type: "Polygon", coordinates: [[[20.5,46.0],[23.5,48.0],[27.5,48.2],[29.5,45.2],[28.5,43.8],[23.0,43.8],[20.5,46.0]]] } },
        { type: "Feature", id: "380", properties: { name: "Italy" }, geometry: { type: "Polygon", coordinates: [[[7.4,43.8],[10.5,46.5],[13.6,46.2],[12.5,44.2],[16.2,41.8],[18.3,40.2],[15.7,38.0],[13.2,38.1],[15.0,37.1],[13.6,41.2],[10.3,43.8],[7.4,43.8]]] } },
        { type: "Feature", id: "040", properties: { name: "Austria" }, geometry: { type: "Polygon", coordinates: [[[9.6,47.3],[13.5,48.6],[16.9,48.6],[16.6,47.0],[13.6,46.5],[10.4,46.8],[9.6,47.3]]] } },
        { type: "Feature", id: "724", properties: { name: "Iberia & Central Europe" }, geometry: { type: "Polygon", coordinates: [[[-9.2,37.0],[-9.1,43.1],[-1.8,43.4],[3.1,42.5],[0.5,40.5],[-2.2,36.8],[-5.6,36.1],[-9.2,37.0]]] } },
        { type: "Feature", id: "643", properties: { name: "Russia & Eurasia" }, geometry: { type: "Polygon", coordinates: [[[28.0,60.0],[31.0,69.8],[44.0,67.0],[60.0,69.5],[75.0,72.5],[105.0,77.2],[135.0,71.5],[168.0,68.5],[178.0,65.0],[162.0,56.0],[142.0,54.0],[135.0,44.0],[131.0,43.0],[120.0,50.0],[95.0,50.5],[75.0,54.0],[52.0,47.0],[40.0,47.0],[32.0,52.0],[28.0,60.0]]] } },
        { type: "Feature", id: "818", properties: { name: "Africa" }, geometry: { type: "Polygon", coordinates: [[[-17.2,14.8],[-16.5,21.0],[-13.2,27.5],[-6.0,35.6],[10.5,37.2],[25.0,31.6],[32.5,31.3],[38.5,21.5],[43.2,11.8],[51.2,11.8],[41.0,-2.0],[35.5,-18.0],[31.0,-29.8],[18.4,-34.4],[14.5,-22.5],[12.2,-6.0],[9.5,4.0],[1.0,6.0],[-8.0,4.5],[-17.2,14.8]]] } },
        { type: "Feature", id: "156", properties: { name: "China" }, geometry: { type: "Polygon", coordinates: [[[75.0,39.0],[85.0,47.0],[96.0,44.0],[112.0,45.0],[121.0,52.5],[134.0,48.0],[130.5,42.8],[124.2,40.0],[118.0,38.8],[122.2,37.2],[121.8,31.2],[121.5,28.0],[119.5,25.2],[114.0,22.3],[108.0,21.5],[102.5,22.2],[98.0,24.5],[97.5,28.2],[88.0,27.8],[79.0,32.0],[75.0,39.0]]] } },
        { type: "Feature", id: "356", properties: { name: "India" }, geometry: { type: "Polygon", coordinates: [[[68.5,23.8],[74.0,32.0],[79.0,31.5],[88.5,27.2],[92.0,22.5],[88.5,21.8],[85.0,19.5],[80.2,13.0],[77.5,8.2],[74.2,15.2],[72.6,21.5],[68.5,23.8]]] } },
        { type: "Feature", id: "410", properties: { name: "South Korea" }, geometry: { type: "Polygon", coordinates: [[[126.1,37.8],[128.4,38.4],[129.5,36.8],[129.1,35.1],[126.3,34.6],[126.1,37.8]]] } },
        { type: "Feature", id: "392", properties: { name: "Japan" }, geometry: { type: "Polygon", coordinates: [[[130.2,31.5],[133.5,34.4],[136.8,34.6],[139.8,35.5],[141.5,41.3],[140.2,41.2],[137.2,37.2],[132.5,35.2],[130.2,31.5]]] } },
        { type: "Feature", id: "158", properties: { name: "Taiwan" }, geometry: { type: "Polygon", coordinates: [[[120.2,22.5],[120.1,23.8],[121.5,25.2],[121.9,24.8],[121.4,22.8],[120.8,21.9],[120.2,22.5]]] } },
        { type: "Feature", id: "704", properties: { name: "Vietnam" }, geometry: { type: "Polygon", coordinates: [[[102.2,22.4],[105.0,23.2],[108.0,21.5],[106.8,20.6],[105.8,19.2],[106.6,17.5],[108.3,16.0],[109.2,13.5],[109.1,11.5],[106.8,10.2],[104.9,8.6],[104.5,10.4],[106.2,11.5],[107.5,14.5],[106.5,16.2],[105.5,18.0],[103.5,20.5],[102.2,22.4]]] } },
        { type: "Feature", id: "418", properties: { name: "Laos" }, geometry: { type: "Polygon", coordinates: [[[100.5,21.5],[104.0,22.4],[103.5,20.5],[105.5,18.0],[106.5,16.2],[106.8,14.2],[105.2,14.5],[105.0,16.5],[102.2,18.0],[100.5,20.2],[100.5,21.5]]] } },
        { type: "Feature", id: "764", properties: { name: "Thailand" }, geometry: { type: "Polygon", coordinates: [[[98.0,19.8],[100.5,20.4],[102.2,18.0],[105.0,16.5],[105.2,14.5],[102.6,12.5],[100.5,13.5],[99.5,9.5],[101.2,6.2],[99.5,6.5],[98.3,8.5],[98.5,13.5],[98.0,19.8]]] } },
        { type: "Feature", id: "458", properties: { name: "Malaysia" }, geometry: { type: "Polygon", coordinates: [[[100.1,6.4],[102.2,6.1],[103.8,1.5],[102.5,2.1],[100.3,4.5],[100.1,6.4]]] } },
        { type: "Feature", id: "702", properties: { name: "Singapore" }, geometry: { type: "Polygon", coordinates: [[[103.6,1.25],[104.0,1.25],[104.0,1.45],[103.6,1.45],[103.6,1.25]]] } },
        { type: "Feature", id: "608", properties: { name: "Philippines" }, geometry: { type: "Polygon", coordinates: [[[120.0,18.2],[122.2,18.0],[124.2,13.0],[126.2,7.2],[124.0,6.2],[121.8,9.5],[120.2,15.2],[120.0,18.2]]] } },
        { type: "Feature", id: "036", properties: { name: "Australia" }, geometry: { type: "Polygon", coordinates: [[[114.2,-21.8],[122.2,-17.8],[131.0,-12.0],[136.5,-12.2],[140.8,-17.5],[142.5,-10.8],[149.2,-21.2],[153.2,-27.5],[149.8,-37.5],[140.5,-37.8],[131.5,-31.8],[115.2,-34.2],[113.5,-26.5],[114.2,-21.8]]] } },
        { type: "Feature", id: "554", properties: { name: "New Zealand" }, geometry: { type: "Polygon", coordinates: [[[173.0,-34.6],[178.2,-37.8],[174.2,-41.8],[168.5,-46.6],[166.6,-45.8],[172.8,-40.8],[173.0,-34.6]]] } }
      ]
    };

    /**
     * 4. TRỤ SỞ GỐC: TRƯỜNG ĐẠI HỌC KINH TẾ - ĐHĐN (DUE)
     */
    const DUE_ORIGIN = {
      name: "Trường Đại học Kinh tế - ĐHĐN (DUE)",
      address: "71 Ngũ Hành Sơn, Quận Ngũ Hành Sơn, TP. Đà Nẵng, Việt Nam",
      lat: 16.0472,
      lng: 108.2427
    };

    /**
     * 5. DANH SÁCH ĐẦY ĐỦ 58 ĐƠN VỊ THỰC TẾ TRÍCH XUẤT TỪ FILE "danh mục đoàn đến HTQT đã che bảo mật.pdf" (2026)
     * Tuyệt đối KHÔNG có mock data. Đánh số #01 -> #58 để đối chiếu trực tiếp với file PDF.
     */
    const PARTNERS_DATA = [
      { id: 1, name: "Trường Đại học Texas tại El Paso (UTEP)", city: "El Paso, Texas", country: "Hoa Kỳ", flag: "🇺🇸", region: "NORTH_AMERICA", lat: 31.7709, lng: -106.5047, orgCategory: "UNIVERSITY", visitDate: "01–14/01/2026", cvCode: "CV 5113/ĐHKT-KH&HTQT", recentActivity: "Chương trình tham quan học tập trải nghiệm trong khuôn khổ hợp tác giữa hai trường." },
      { id: 2, name: "UK Partnership", city: "London, UK", country: "Anh Quốc", flag: "🇬🇧", region: "EUROPE", lat: 51.5074, lng: -0.1278, orgCategory: "ASSOCIATION", visitDate: "08/01/2026", cvCode: "Không ghi số CV", recentActivity: "Thảo luận về cơ hội hợp tác trong tương lai." },
      { id: 3, name: "Đại học Palermo (University of Palermo)", city: "Palermo, Sicily", country: "Ý", flag: "🇮🇹", region: "EUROPE", lat: 38.1157, lng: 13.3615, orgCategory: "UNIVERSITY", visitDate: "23/01/2026", cvCode: "CV 13/ĐHKT-KH&HTQT", recentActivity: "Tham gia lễ ký kết thỏa thuận giữa hai trường và trình bày chuyên đề học thuật cho giảng viên." },
      { id: 4, name: "Đại học Huddersfield (University of Huddersfield)", city: "Huddersfield, West Yorkshire", country: "Anh Quốc", flag: "🇬🇧", region: "EUROPE", lat: 53.6423, lng: -1.7783, orgCategory: "UNIVERSITY", visitDate: "23/01/2026", cvCode: "CV 149/ĐHKT-KH&HTQT", recentActivity: "Gặp gỡ và thảo luận về các cơ hội hợp tác trong tương lai." },
      { id: 5, name: "Đại học Champasak (Champasak University)", city: "Pakse, Champasak", country: "Lào", flag: "🇱🇦", region: "ASIA_PACIFIC", lat: 15.1202, lng: 105.7989, orgCategory: "UNIVERSITY", visitDate: "2026", cvCode: "Không ghi số CV", recentActivity: "Trao đổi hoạt động giảng dạy và học tập trong chương trình đào tạo trình độ thạc sĩ." },
      { id: 6, name: "Đại học Côte d'Azur (Université Côte d'Azur)", city: "Nice, Provence-Alpes-Côte d'Azur", country: "Pháp", flag: "🇫🇷", region: "EUROPE", lat: 43.7102, lng: 7.2620, orgCategory: "UNIVERSITY", visitDate: "05/02/2026", cvCode: "Không ghi số CV", recentActivity: "Chuyên đề học thuật với các giảng viên Nhà trường." },
      { id: 7, name: "Đại học Kỹ thuật King Mongkut Bắc Bangkok (KMUTNB)", city: "Bangkok", country: "Thái Lan", flag: "🇹🇭", region: "ASIA_PACIFIC", lat: 13.8220, lng: 100.5143, orgCategory: "UNIVERSITY", visitDate: "04/02/2026", cvCode: "CV 432/ĐHKT-KH&HTQT", recentActivity: "Lễ ký kết biên bản ghi nhớ hợp tác (MOU) và thảo luận cơ hội hợp tác tương lai." },
      { id: 8, name: "Đại học Osnabrück (Osnabrück University)", city: "Osnabrück, Lower Saxony", country: "Đức", flag: "🇩🇪", region: "EUROPE", lat: 52.2799, lng: 8.0472, orgCategory: "UNIVERSITY", visitDate: "26/02/2026", cvCode: "Không ghi số CV", recentActivity: "Chuyên đề học thuật với các giảng viên Nhà trường." },
      { id: 9, name: "Đại học Khoa học Ứng dụng Darmstadt (h_da)", city: "Darmstadt, Hesse", country: "Đức", flag: "🇩🇪", region: "EUROPE", lat: 49.8663, lng: 8.6382, orgCategory: "UNIVERSITY", visitDate: "02/03/2026 & 10/08/2026", cvCode: "CV 835 & 3001/ĐHKT-KH&HTQT", recentActivity: "Thảo luận dự án hợp tác, nghiên cứu chung và trao đổi giảng dạy Erasmus." },
      { id: 10, name: "GOEN Business Training", city: "Tokyo", country: "Nhật Bản", flag: "🇯🇵", region: "ASIA_PACIFIC", lat: 35.6762, lng: 139.6503, orgCategory: "ENTERPRISE", visitDate: "05/03/2026", cvCode: "Không ghi số CV", recentActivity: "Thảo luận về các cơ hội hợp tác đào tạo doanh nghiệp." },
      { id: 11, name: "Đại học Sains Malaysia (USM)", city: "George Town, Penang", country: "Malaysia", flag: "🇲🇾", region: "ASIA_PACIFIC", lat: 5.3559, lng: 100.3025, orgCategory: "UNIVERSITY", visitDate: "14–28/03/2026", cvCode: "CV 910/ĐHKT-KH&HTQT", recentActivity: "Giáo viên thỉnh giảng tham gia giảng dạy các học phần thuộc chương trình liên kết quốc tế." },
      { id: 12, name: "Hải quân Hoàng gia Canada (Royal Canadian Navy - HMCS Charlottetown)", city: "Ottawa / Halifax", country: "Canada", flag: "🇨🇦", region: "NORTH_AMERICA", lat: 44.6488, lng: -63.5752, orgCategory: "DIPLOMATIC", visitDate: "11/03, 22/04, 13–16/05/2026", cvCode: "CV 916, 1613, 1780/ĐHKT-KH&HTQT", recentActivity: "Tiền trạm và lễ tiếp đón, giao lưu cùng phái đoàn Hải quân Hoàng gia Canada theo công hàm UBND TP. Đà Nẵng." },
      { id: 13, name: "Dei Savion", city: "Amsterdam", country: "Hà Lan", flag: "🇳🇱", region: "EUROPE", lat: 52.3676, lng: 4.9041, orgCategory: "ASSOCIATION", visitDate: "15/02/2026", cvCode: "Không ghi số CV", recentActivity: "Thảo luận các cơ hội hợp tác trong nghiên cứu và đào tạo." },
      { id: 14, name: "Đại học Babeș-Bolyai (Babeș-Bolyai University)", city: "Cluj-Napoca", country: "Rumani", flag: "🇷🇴", region: "EUROPE", lat: 46.7677, lng: 23.5917, orgCategory: "UNIVERSITY", visitDate: "15–21/03, 30/03–03/04, 11/06, 22/09/2026", cvCode: "CV 1128, 1179, 2268, 3871/ĐHKT-KH&HTQT", recentActivity: "Trao đổi giảng viên, sinh viên trong khuôn khổ dự án Erasmus+ và triển khai hợp tác." },
      { id: 15, name: "Học viện William Angliss (William Angliss Institute)", city: "Melbourne, Victoria", country: "Úc", flag: "🇦🇺", region: "ASIA_PACIFIC", lat: -37.8136, lng: 144.9631, orgCategory: "UNIVERSITY", visitDate: "23/03/2026", cvCode: "Không ghi số CV", recentActivity: "Tìm hiểu các cơ hội hợp tác đào tạo du lịch – khách sạn." },
      { id: 16, name: "Học viện TMC (TMC Academy)", city: "Singapore", country: "Singapore", flag: "🇸🇬", region: "ASIA_PACIFIC", lat: 1.2988, lng: 103.8495, orgCategory: "UNIVERSITY", visitDate: "19/03, 06–07/04, 22/04/2026", cvCode: "CV 1164, 1411, 1606/ĐHKT-KH&HTQT", recentActivity: "Thảo luận hợp tác đang triển khai và giảng dạy khóa học Artificial Intelligence Essentials." },
      { id: 17, name: "Đại học Trine (Trine University)", city: "Angola, Indiana", country: "Hoa Kỳ", flag: "🇺🇸", region: "NORTH_AMERICA", lat: 41.6584, lng: -85.0066, orgCategory: "UNIVERSITY", visitDate: "27/03/2026", cvCode: "Không ghi số CV", recentActivity: "Thảo luận về các cơ hội hợp tác trong tương lai." },
      { id: 18, name: "Tổ chức InUni Global", city: "New York", country: "Hoa Kỳ", flag: "🇺🇸", region: "NORTH_AMERICA", lat: 40.7128, lng: -74.0060, orgCategory: "ASSOCIATION", visitDate: "23/03/2026", cvCode: "CV 1202/ĐHKT-KH&HTQT", recentActivity: "Thảo luận về các cơ hội hợp tác giáo dục quốc tế trong tương lai." },
      { id: 19, name: "Hiệp hội ABE (Association of Business Executives)", city: "London, UK", country: "Anh Quốc", flag: "🇬🇧", region: "EUROPE", lat: 51.3762, lng: -0.0982, orgCategory: "ASSOCIATION", visitDate: "23/03/2026", cvCode: "CV 1212/ĐHKT-KH&HTQT", recentActivity: "Hợp tác đào tạo ngắn hạn lãnh đạo doanh nghiệp và tích hợp chứng chỉ quốc tế trong CTĐT." },
      { id: 20, name: "Đại học Công nghệ Iligan (MSU - Iligan Institute of Technology)", city: "Iligan City, Lanao del Norte", country: "Philippines", flag: "🇵🇭", region: "ASIA_PACIFIC", lat: 8.2414, lng: 124.2439, orgCategory: "UNIVERSITY", visitDate: "27/03/2026", cvCode: "CV 1260/ĐHKT-KH&HTQT", recentActivity: "Làm việc và trao đổi học thuật với Khoa Kinh tế nhà trường." },
      { id: 21, name: "Văn phòng Kinh tế và Văn hóa Đài Bắc tại TP.HCM (TECO)", city: "Đài Bắc / Văn phòng đại diện", country: "Đài Loan (Trung Quốc)", flag: "🇹🇼", region: "ASIA_PACIFIC", lat: 25.0330, lng: 121.5654, orgCategory: "DIPLOMATIC", visitDate: "20/04/2026", cvCode: "Không ghi số CV", recentActivity: "Trao đổi chính sách học bổng Đài Loan, hỗ trợ kết nối hợp tác với các trường đại học Đài Loan." },
      { id: 22, name: "Tổ chức khảo thí Edexcel - Tập đoàn Giáo dục Pearson", city: "London, UK", country: "Anh Quốc", flag: "🇬🇧", region: "EUROPE", lat: 51.5095, lng: -0.1157, orgCategory: "ASSOCIATION", visitDate: "17–18/04, 08–09/06, 12–13/06/2026", cvCode: "CV 1395, 1586, 2195/ĐHKT-KH&HTQT", recentActivity: "Kiểm định đánh giá chất lượng chương trình BTEC-HND tại Trung tâm Đào tạo Quốc tế, ĐHKT." },
      { id: 23, name: "Đại học City St George's, University of London", city: "London, UK", country: "Anh Quốc", flag: "🇬🇧", region: "EUROPE", lat: 51.5280, lng: -0.1025, orgCategory: "UNIVERSITY", visitDate: "14/04, 09/06, 16/09, 14/10/2026", cvCode: "CV 1561, 2194, 3841, 4576/ĐHKT-KH&HTQT", recentActivity: "Ký kết thỏa thuận hợp tác, chuyên đề học thuật và triển khai chương trình liên kết." },
      { id: 24, name: "Đại học Cardiff Metropolitan (Cardiff Metropolitan University)", city: "Cardiff, Wales", country: "Anh Quốc", flag: "🇬🇧", region: "EUROPE", lat: 51.4959, lng: -3.2147, orgCategory: "UNIVERSITY", visitDate: "22/04/2026", cvCode: "CV 1606/ĐHKT-KH&HTQT", recentActivity: "Thảo luận về cơ hội hợp tác trong đào tạo." },
      { id: 25, name: "Đại học Nottingham Trent (Nottingham Trent University)", city: "Nottingham, England", country: "Anh Quốc", flag: "🇬🇧", region: "EUROPE", lat: 52.9581, lng: -1.1544, orgCategory: "UNIVERSITY", visitDate: "22/04/2026", cvCode: "CV 1645/ĐHKT-KH&HTQT", recentActivity: "Thảo luận về cơ hội hợp tác trong đào tạo." },
      { id: 26, name: "Đại học Khoa học Ứng dụng Saxion (Saxion University of Applied Sciences)", city: "Deventer / Enschede", country: "Hà Lan", flag: "🇳🇱", region: "EUROPE", lat: 52.2215, lng: 6.8937, orgCategory: "UNIVERSITY", visitDate: "08/05/2026", cvCode: "CV 1747/ĐHKT-KH&HTQT", recentActivity: "Thảo luận về hợp tác đang triển khai giữa hai đơn vị." },
      { id: 27, name: "Đại học Tzu Chi (Tzu Chi University)", city: "Hoa Liên, Đài Loan", country: "Đài Loan (Trung Quốc)", flag: "🇹🇼", region: "ASIA_PACIFIC", lat: 23.9977, lng: 121.5936, orgCategory: "UNIVERSITY", visitDate: "26/05/2026 & 22/09/2026", cvCode: "CV 3956/ĐHKT-KH&HTQT", recentActivity: "Thảo luận về các cơ hội hợp tác học thuật trong tương lai." },
      { id: 28, name: "Đại học Lincoln (Lincoln University)", city: "Lincoln, Canterbury", country: "New Zealand", flag: "🇳🇿", region: "ASIA_PACIFIC", lat: -43.6435, lng: 172.4679, orgCategory: "UNIVERSITY", visitDate: "28/05/2026", cvCode: "Không ghi số CV", recentActivity: "Thảo luận về hợp tác đang triển khai giữa hai đơn vị." },
      { id: 29, name: "Tổng lãnh sự quán Pháp (Consulate General of France)", city: "Paris / Lãnh sự quán tại Việt Nam", country: "Pháp", flag: "🇫🇷", region: "EUROPE", lat: 48.8566, lng: 2.3522, orgCategory: "DIPLOMATIC", visitDate: "29/05/2026", cvCode: "CV 1957/ĐHKT-KH&HTQT", recentActivity: "Tham dự Hội thảo Khoa học quốc tế tại DUE." },
      { id: 30, name: "Cơ quan Điều hành Trung tâm Tài chính Quốc tế tại Đà Nẵng (VIFC-DN)", city: "Đà Nẵng, Việt Nam", country: "Việt Nam (Quốc tế)", flag: "🇻🇳", region: "ASIA_PACIFIC", lat: 16.0544, lng: 108.2022, orgCategory: "DIPLOMATIC", visitDate: "29/05/2026", cvCode: "Không ghi số CV", recentActivity: "Tham dự Hội thảo Khoa học quốc tế tại DUE." },
      { id: 31, name: "Tập đoàn Ellacy Global Group", city: "California, Hoa Kỳ", country: "Hoa Kỳ", flag: "🇺🇸", region: "NORTH_AMERICA", lat: 37.3382, lng: -121.8863, orgCategory: "ENTERPRISE", visitDate: "06/06/2026", cvCode: "CV 2172/ĐHKT-KH&HTQT", recentActivity: "Thảo luận về các cơ hội hợp tác giáo dục trong tương lai." },
      { id: 32, name: "Better Earth Ventures & Xylem Capital", city: "Singapore", country: "Singapore", flag: "🇸🇬", region: "ASIA_PACIFIC", lat: 1.2834, lng: 103.8607, orgCategory: "ENTERPRISE", visitDate: "18/06/2026", cvCode: "CV 2328/ĐHKT-KH&HTQT", recentActivity: "Tham dự lễ ký kết thỏa thuận hợp tác với Nhà trường." },
      { id: 33, name: "Trường Kinh doanh Stockholm (Stockholm Business School - Stockholm University)", city: "Stockholm", country: "Thụy Điển", flag: "🇸🇪", region: "EUROPE", lat: 59.3652, lng: 18.0550, orgCategory: "UNIVERSITY", visitDate: "22/06/2026", cvCode: "Không ghi số CV", recentActivity: "Trình bày chuyên đề học thuật với giảng viên Nhà trường." },
      { id: 34, name: "Công ty TNHH My Eco Products", city: "Lyon, Pháp", country: "Pháp", flag: "🇫🇷", region: "EUROPE", lat: 45.7640, lng: 4.8357, orgCategory: "ENTERPRISE", visitDate: "24/06/2026", cvCode: "CV 2407/ĐHKT-KH&HTQT", recentActivity: "Giám khảo khách mời cuộc thi Marketing Insight Poster Day 2026." },
      { id: 35, name: "Đại học Ngoại ngữ Busan (Busan University of Foreign Studies - BUFS)", city: "Busan", country: "Hàn Quốc", flag: "🇰🇷", region: "ASIA_PACIFIC", lat: 35.2665, lng: 129.0789, orgCategory: "UNIVERSITY", visitDate: "29/06–24/07/2026 & 08/08/2026", cvCode: "CV 2442, 2907/ĐHKT-KH&HTQT", recentActivity: "Chương trình học tập, giao lưu văn hóa và trao đổi hợp tác." },
      { id: 36, name: "Đại học Okayama (Okayama University)", city: "Okayama", country: "Nhật Bản", flag: "🇯🇵", region: "ASIA_PACIFIC", lat: 34.6873, lng: 133.9182, orgCategory: "UNIVERSITY", visitDate: "30/06/2026", cvCode: "CV 2592/ĐHKT-KH&HTQT", recentActivity: "Thảo luận về các cơ hội hợp tác trong tương lai." },
      { id: 37, name: "Đại học Sahmyook (Sahmyook University)", city: "Seoul", country: "Hàn Quốc", flag: "🇰🇷", region: "ASIA_PACIFIC", lat: 37.6435, lng: 127.1056, orgCategory: "UNIVERSITY", visitDate: "13–24/07/2026", cvCode: "CV 2561/ĐHKT-KH&HTQT", recentActivity: "Tham gia khóa học ngắn hạn cùng sinh viên Nhà trường." },
      { id: 38, name: "Vietnam Foundation (VNF)", city: "Sydney, New South Wales", country: "Úc", flag: "🇦🇺", region: "ASIA_PACIFIC", lat: -33.8688, lng: 151.2093, orgCategory: "ASSOCIATION", visitDate: "18/07/2026", cvCode: "CV 2562/ĐHKT-KH&HTQT", recentActivity: "Tổ chức buổi giới thiệu thông tin về Trường Đại học Kinh tế - ĐHĐN." },
      { id: 39, name: "Tổng lãnh sự quán Vương quốc Anh & Viện Bảo hiểm Hoàng gia Anh (CII)", city: "London, UK", country: "Anh Quốc", flag: "🇬🇧", region: "EUROPE", lat: 51.5136, lng: -0.0777, orgCategory: "DIPLOMATIC", visitDate: "10/07/2026", cvCode: "Không ghi số CV", recentActivity: "Thăm xã giao trong khuôn khổ Tuần lễ Kinh tế, Tài chính và Công nghệ Đà Nẵng 2026." },
      { id: 40, name: "Đại học Nam Seoul (Namseoul University)", city: "Cheonan, Chungcheongnam", country: "Hàn Quốc", flag: "🇰🇷", region: "ASIA_PACIFIC", lat: 36.9098, lng: 127.1436, orgCategory: "UNIVERSITY", visitDate: "07/07/2026", cvCode: "CV 2607/ĐHKT-KH&HTQT", recentActivity: "Tham quan và tìm hiểu các cơ hội hợp tác." },
      { id: 41, name: "Nhóm Tokenization và Tài sản thực (RWA) - Đoàn chuyên gia Áo", city: "Vienna", country: "Áo", flag: "🇦🇹", region: "EUROPE", lat: 48.2082, lng: 16.3738, orgCategory: "ASSOCIATION", visitDate: "14/07/2026", cvCode: "CV 2627/ĐHKT-KH&HTQT", recentActivity: "Buổi nói chuyện chuyên đề với giảng viên và sinh viên Nhà trường." },
      { id: 42, name: "Đại học Nguyên Trí (Yuan Ze University)", city: "Đào Viên, Đài Loan", country: "Đài Loan (Trung Quốc)", flag: "🇹🇼", region: "ASIA_PACIFIC", lat: 24.9703, lng: 121.2635, orgCategory: "UNIVERSITY", visitDate: "20/07/2026", cvCode: "CV 2742/ĐHKT-KH&HTQT", recentActivity: "Lễ ký kết thỏa thuận hợp tác và trình bày chuyên đề học thuật." },
      { id: 43, name: "Đại học Mae Fah Luang (Mae Fah Luang University)", city: "Chiang Rai", country: "Thái Lan", flag: "🇹🇭", region: "ASIA_PACIFIC", lat: 20.0458, lng: 99.8946, orgCategory: "UNIVERSITY", visitDate: "28/07/2026", cvCode: "CV 2866/ĐHKT-KH&HTQT", recentActivity: "Thảo luận các cơ hội hợp tác đào tạo và nghiên cứu." },
      { id: 44, name: "Đại học Liège (University of Liège)", city: "Liège", country: "Bỉ", flag: "🇧🇪", region: "EUROPE", lat: 50.6403, lng: 5.5718, orgCategory: "UNIVERSITY", visitDate: "06–27/08/2026", cvCode: "CV 3001/ĐHKT-KH&HTQT", recentActivity: "Thực hiện nghiên cứu chung với giảng viên Nhà trường." },
      { id: 45, name: "Đại học Akron (University of Akron)", city: "Akron, Ohio", country: "Hoa Kỳ", flag: "🇺🇸", region: "NORTH_AMERICA", lat: 41.0762, lng: -81.5115, orgCategory: "UNIVERSITY", visitDate: "10/08/2026", cvCode: "CV 3001/ĐHKT-KH&HTQT", recentActivity: "Lễ ký kết thỏa thuận hợp tác và chuyên đề học thuật." },
      { id: 46, name: "Đại học Ajou (Ajou University)", city: "Suwon, Gyeonggi", country: "Hàn Quốc", flag: "🇰🇷", region: "ASIA_PACIFIC", lat: 37.2829, lng: 127.0435, orgCategory: "UNIVERSITY", visitDate: "10/08/2026", cvCode: "CV 3239/ĐHKT-KH&HTQT", recentActivity: "Thảo luận hợp tác trao đổi sinh viên và nghiên cứu." },
      { id: 47, name: "Công ty TNHH Công nghệ Minto", city: "Bắc Kinh / Thượng Hải", country: "Trung Quốc", flag: "🇨🇳", region: "ASIA_PACIFIC", lat: 31.2304, lng: 121.4737, orgCategory: "ENTERPRISE", visitDate: "19/08/2026", cvCode: "CV 3082/ĐHKT-KH&HTQT", recentActivity: "Trao đổi hợp tác công nghệ và kết nối doanh nghiệp." },
      { id: 48, name: "Tổng lãnh sự quán Hàn Quốc tại Đà Nẵng", city: "Seoul / Lãnh sự quán tại Đà Nẵng", country: "Hàn Quốc", flag: "🇰🇷", region: "ASIA_PACIFIC", lat: 37.5665, lng: 126.9780, orgCategory: "DIPLOMATIC", visitDate: "28/08/2026", cvCode: "CV 3623/ĐHKT-KH&HTQT", recentActivity: "Thăm và làm việc chính thức tại Trường Đại học Kinh tế - ĐHĐN." },
      { id: 49, name: "Đại học New England (University of New England - UNE)", city: "Armidale, New South Wales", country: "Úc", flag: "🇦🇺", region: "ASIA_PACIFIC", lat: -30.4864, lng: 151.6426, orgCategory: "UNIVERSITY", visitDate: "07/09/2026", cvCode: "CV 3649/ĐHKT-KH&HTQT", recentActivity: "Thảo luận về các cơ hội hợp tác đào tạo." },
      { id: 50, name: "Tổ chức TheCityUK", city: "London, UK", country: "Anh Quốc", flag: "🇬🇧", region: "EUROPE", lat: 51.5155, lng: -0.0922, orgCategory: "ASSOCIATION", visitDate: "10/09/2026", cvCode: "CV 3794/ĐHKT-KH&HTQT", recentActivity: "Trao đổi về tiềm năng hợp tác tài chính – kinh tế." },
      { id: 51, name: "Đại học Bang Surigao del Norte (Surigao del Norte State University)", city: "Surigao City", country: "Philippines", flag: "🇵🇭", region: "ASIA_PACIFIC", lat: 9.7890, lng: 125.4950, orgCategory: "UNIVERSITY", visitDate: "17/09/2026", cvCode: "CV 3871/ĐHKT-KH&HTQT", recentActivity: "Tham quan trường và thảo luận về các cơ hội hợp tác." },
      { id: 52, name: "Hiệp hội Kế toán Công chứng Anh Quốc (ACCA)", city: "London, UK", country: "Anh Quốc", flag: "🇬🇧", region: "EUROPE", lat: 51.5033, lng: -0.1048, orgCategory: "ASSOCIATION", visitDate: "18/09/2026", cvCode: "CV 3871/ĐHKT-KH&HTQT", recentActivity: "Tọa đàm chia sẻ kinh nghiệm đào tạo chương trình tích hợp." },
      { id: 53, name: "Đại học Công nghệ Atlantic (Atlantic Technological University - ATU)", city: "Galway, Ireland", country: "Ireland", flag: "🇮🇪", region: "EUROPE", lat: 53.2787, lng: -9.0105, orgCategory: "UNIVERSITY", visitDate: "23/09/2026", cvCode: "CV 3825/ĐHKT-KH&HTQT", recentActivity: "Thảo luận các cơ hội hợp tác đào tạo." },
      { id: 54, name: "Đại học Hull (University of Hull)", city: "Kingston upon Hull, England", country: "Anh Quốc", flag: "🇬🇧", region: "EUROPE", lat: 53.7706, lng: -0.3683, orgCategory: "UNIVERSITY", visitDate: "23/09/2026", cvCode: "CV 3871/ĐHKT-KH&HTQT", recentActivity: "Gặp gỡ và giới thiệu cơ hội chuyển tiếp và học bổng cho sinh viên." },
      { id: 55, name: "Lãnh sự quán Nhật Bản tại Đà Nẵng", city: "Tokyo / Lãnh sự quán tại Đà Nẵng", country: "Nhật Bản", flag: "🇯🇵", region: "ASIA_PACIFIC", lat: 35.6895, lng: 139.6917, orgCategory: "DIPLOMATIC", visitDate: "30/09/2026", cvCode: "CV 4249/ĐHKT-KH&HTQT", recentActivity: "Thảo luận các cơ hội hợp tác giáo dục và văn hóa." },
      { id: 56, name: "Đại học St. La Salle (University of St. La Salle)", city: "Bacolod, Negros Occidental", country: "Philippines", flag: "🇵🇭", region: "ASIA_PACIFIC", lat: 10.6765, lng: 122.9622, orgCategory: "UNIVERSITY", visitDate: "01/10/2026", cvCode: "CV 4297/ĐHKT-KH&HTQT", recentActivity: "Thăm hỏi và thảo luận về các cơ hội hợp tác." },
      { id: 57, name: "Đại học Quản lý Singapore (Singapore Management University - SMU)", city: "Singapore", country: "Singapore", flag: "🇸🇬", region: "ASIA_PACIFIC", lat: 1.2963, lng: 103.8502, orgCategory: "UNIVERSITY", visitDate: "06/10/2026", cvCode: "CV 4397/ĐHKT-KH&HTQT", recentActivity: "Ký kết thỏa thuận hợp tác đào tạo Sau đại học và lớp học trải nghiệm cho sinh viên." },
      { id: 58, name: "Four Points by Sheraton Danang & Courtyard by Marriott", city: "Đà Nẵng, Việt Nam", country: "Việt Nam (Quốc tế)", flag: "🇻🇳", region: "ASIA_PACIFIC", lat: 16.0715, lng: 108.2486, orgCategory: "ENTERPRISE", visitDate: "07/10/2026", cvCode: "CV 4576/ĐHKT-KH&HTQT", recentActivity: "Lễ trao học bổng cho sinh viên các lớp chương trình Marriott." }
    ];

    const ORG_CATEGORY_META = {
      UNIVERSITY:  { label: "Trường ĐH / Học viện", shortLabel: "Trường ĐH", color: "#16a34a", emoji: "🎓", badgeClass: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
      ASSOCIATION: { label: "Hiệp hội / Tổ chức", shortLabel: "Hiệp hội/TC", color: "#7c3aed", emoji: "🏛️", badgeClass: "bg-purple-50 text-purple-700 border border-purple-200" },
      ENTERPRISE:  { label: "Doanh nghiệp / Tập đoàn", shortLabel: "Doanh nghiệp", color: "#0284c7", emoji: "🏢", badgeClass: "bg-sky-50 text-sky-700 border border-sky-200" },
      DIPLOMATIC:  { label: "Cơ quan ngoại giao / QT", shortLabel: "Ngoại giao/QT", color: "#0d9488", emoji: "🌐", badgeClass: "bg-teal-50 text-teal-700 border border-teal-200" }
    };

    /**
     * 6. TRẠNG THÁI ỨNG DỤNG & D3 ZOOM
     */
    let appState = {
      search: "",
      countryFilter: "ALL",
      orgCategoryFilter: "ALL",
      showArcs: true,
      enableClustering: true,
      selectedPartnerId: null,
      viewMode: "map",
      transform: d3.zoomIdentity,
      worldFeatures: [],
      isTopoJsonLoaded: false
    };

    let d3Svg, d3Viewport, d3ZoomBehavior;

    // ==================== INITIALIZATION ====================
    document.addEventListener("DOMContentLoaded", async () => {
      lucide.createIcons();
      populateCountryDropdown();
      setupSidebarAndFilters();
      initD3MapEngine();
      await loadWorldAtlasWithFallback();
      applyFilters();
    });

    function populateCountryDropdown() {
      const group = document.getElementById("country-options-group");
      const uniqueCountries = [...new Set(PARTNERS_DATA.map(p => p.country))].sort((a, b) => a.localeCompare(b, 'vi'));
      group.innerHTML = uniqueCountries.map(c => {
        const flag = PARTNERS_DATA.find(p => p.country === c)?.flag || "🌐";
        return \`<option value="COUNTRY:\${c}">\${flag} \${c}</option>\`;
      }).join("");
    }

    function setupSidebarAndFilters() {
      document.getElementById("filter-search").addEventListener("input", (event) => {
        appState.search = event.target.value.trim().toLowerCase();
        applyFilters();
      });
      document.getElementById("filter-country").addEventListener("change", (event) => {
        appState.countryFilter = event.target.value;
        applyFilters();
      });
      document.getElementById("filter-orgtype").addEventListener("change", (event) => {
        appState.orgCategoryFilter = event.target.value;
        applyFilters();
      });
      document.getElementById("toggle-arcs").addEventListener("change", (event) => {
        appState.showArcs = event.target.checked;
        renderDynamicMapLayers();
      });
      document.getElementById("toggle-cluster").addEventListener("change", (event) => {
        appState.enableClustering = event.target.checked;
        renderDynamicMapLayers();
      });
    }

    // ==================== KHỞI TẠO D3.JS & TẢI DỮ LIỆU TOPOJSON WORLD-ATLAS ====================
    function initD3MapEngine() {
      d3Svg = d3.select("#world-svg");
      d3Viewport = d3.select("#map-viewport-group");

      // Vẽ Sphere & Graticule lưới kinh vĩ tuyến chuẩn D3
      const gratLayer = d3.select("#graticules-layer");
      gratLayer.append("path")
        .datum({ type: "Sphere" })
        .attr("class", "map-sphere")
        .attr("d", geoPathGenerator);

      const graticule = d3.geoGraticule().step([20, 20]);
      gratLayer.append("path")
        .datum(graticule)
        .attr("class", "graticule-path")
        .attr("stroke-width", 0.6)
        .attr("d", geoPathGenerator);

      // Vẽ Mốc trụ sở gốc DUE tại Đà Nẵng
      const [dueX, dueY] = projection([DUE_ORIGIN.lng, DUE_ORIGIN.lat]);
      const originLayer = d3.select("#origin-layer");
      const originG = originLayer.append("g")
        .attr("transform", \`translate(\${dueX}, \${dueY})\`)
        .style("cursor", "pointer")
        .on("click", () => flyToDueOrigin());

      originG.append("circle").attr("r", 9).attr("fill", "#f97316").attr("fill-opacity", 0.35).attr("class", "due-radar-ring");
      originG.append("circle").attr("r", 4.8).attr("fill", "#ea580c").attr("stroke", "#ffffff").attr("stroke-width", 1.5);
      originG.append("circle").attr("r", 1.6).attr("fill", "#ffffff");

      const labelG = originG.append("g").attr("transform", "translate(8, -6)");
      labelG.append("rect").attr("x", 0).attr("y", -7).attr("width", 84).attr("height", 13).attr("rx", 3.5).attr("fill", "#1e293b").attr("fill-opacity", 0.92);
      labelG.append("text").attr("x", 42).attr("y", 2).attr("text-anchor", "middle").attr("font-size", "6.8px").attr("font-weight", "700").attr("fill", "#ffffff").text("★ DUE · Đà Nẵng");

      // Thiết lập d3.zoom() mượt mà (1x -> 12x)
      d3ZoomBehavior = d3.zoom()
        .scaleExtent([1, 12])
        .translateExtent([[-120, -80], [MAP_WIDTH + 120, MAP_HEIGHT + 80]])
        .on("zoom", (event) => {
          appState.transform = event.transform;
          d3Viewport.attr("transform", event.transform);
          document.getElementById("zoom-level-badge").textContent = \`Zoom: \${event.transform.k.toFixed(1)}x\`;
          
          // Giữ nét viền quốc gia mảnh tinh tế khi zoom sâu
          d3.selectAll(".country-path").attr("stroke-width", 0.65 / Math.pow(event.transform.k, 0.55));
          d3.selectAll(".graticule-path").attr("stroke-width", 0.6 / Math.pow(event.transform.k, 0.55));

          renderDynamicMapLayers();
          if (appState.selectedPartnerId) {
            positionPopoverForPartner(appState.selectedPartnerId);
          }
        });

      d3Svg.call(d3ZoomBehavior);
    }

    /**
     * Cơ chế tự dự phòng đa tầng (Auto-Fallback):
     * Tầng 1: jsDelivr world-atlas@2/countries-110m.json
     * Tầng 2: unpkg world-atlas@2/countries-110m.json
     * Tầng 3: GeoJSON ranh giới nội bộ (Offline-safe 100%)
     */
    async function loadWorldAtlasWithFallback() {
      const badge = document.getElementById("map-source-badge");
      const cdnUrls = [
        "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json",
        "https://unpkg.com/world-atlas@2/countries-110m.json"
      ];

      for (const url of cdnUrls) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 4500);
          const response = await fetch(url, { signal: controller.signal });
          clearTimeout(timeoutId);

          if (!response.ok) continue;
          const topology = await response.json();
          if (topology && topology.objects && topology.objects.countries && typeof topojson !== "undefined") {
            const geo = topojson.feature(topology, topology.objects.countries);
            // Loại bỏ Nam Cực (010) để bố cục bản đồ cân đối đẹp mắt
            appState.worldFeatures = geo.features.filter(f => String(f.id).padStart(3, "0") !== "010");
            appState.isTopoJsonLoaded = true;
            badge.innerHTML = \`<span class="w-2 h-2 rounded-full bg-emerald-500"></span><span>Chế độ bản đồ chuẩn quốc tế (World-Atlas)</span>\`;
            renderChoroplethCountries();
            return;
          }
        } catch (err) {
          // Thử nguồn CDN kế tiếp hoặc chuyển sang Fallback nội bộ
        }
      }

      // Fallback nội bộ khi mất mạng hoàn toàn
      appState.worldFeatures = FALLBACK_GEOJSON.features;
      appState.isTopoJsonLoaded = false;
      badge.innerHTML = \`<span class="w-2 h-2 rounded-full bg-amber-500"></span><span>Chế độ dự phòng ngoại tuyến (Offline GeoJSON)</span>\`;
      renderChoroplethCountries();
    }

    /**
     * Tô màu Choropleth từng quốc gia dựa trên số lượng đối tác đang hiển thị
     */
    function getChoroplethFillColor(isoCode, countryPartnerCount) {
      if (isoCode === "704") return "#ffedd5"; // Việt Nam (Trụ sở DUE) màu cam nhạt nổi bật
      if (!countryPartnerCount || countryPartnerCount === 0) return "#ffffff";
      if (countryPartnerCount === 1) return "#dbeafe";
      if (countryPartnerCount <= 3) return "#bfdbfe";
      if (countryPartnerCount <= 6) return "#93c5fd";
      return "#60a5fa";
    }

    function renderChoroplethCountries(filteredInput) {
      const partners = filteredInput || getFilteredPartners();
      const countByCountry = {};
      partners.forEach(p => {
        countByCountry[p.country] = (countByCountry[p.country] || 0) + 1;
      });

      const countriesLayer = d3.select("#countries-layer");
      const tooltip = document.getElementById("country-hover-tooltip");

      const paths = countriesLayer.selectAll("path.country-path")
        .data(appState.worldFeatures, d => String(d.id).padStart(3, "0"));

      paths.join(
        enter => enter.append("path")
          .attr("class", "country-path")
          .attr("d", geoPathGenerator)
          .attr("stroke-width", 0.65 / Math.pow(appState.transform.k, 0.55))
          .style("cursor", d => {
            const iso = String(d.id).padStart(3, "0");
            const dueCountry = ISO_TO_DUE_COUNTRY[iso];
            return dueCountry && countByCountry[dueCountry] ? "pointer" : "default";
          })
          .on("mousemove", (event, d) => {
            const iso = String(d.id).padStart(3, "0");
            const dueCountry = ISO_TO_DUE_COUNTRY[iso];
            const displayName = dueCountry || d.properties?.name || ISO_ENGLISH_NAMES[iso] || "Quốc gia / Vùng lãnh thổ";
            const cnt = dueCountry ? (countByCountry[dueCountry] || 0) : 0;

            document.getElementById("cht-name").textContent = displayName;
            if (iso === "704") {
              document.getElementById("cht-stats").textContent = "Trụ sở chính: Trường ĐHKT - ĐHĐN (Đà Nẵng)";
            } else if (cnt > 0) {
              document.getElementById("cht-stats").textContent = \`\${cnt} đối tác hợp tác (Nhấn để lọc quốc gia)\`;
            } else {
              document.getElementById("cht-stats").textContent = "Chưa có đối tác ký kết";
            }

            tooltip.classList.remove("hidden");
            tooltip.style.left = \`\${event.clientX + 14}px\`;
            tooltip.style.top = \`\${event.clientY - 12}px\`;
          })
          .on("mouseleave", () => {
            tooltip.classList.add("hidden");
          })
          .on("click", (event, d) => {
            const iso = String(d.id).padStart(3, "0");
            const dueCountry = ISO_TO_DUE_COUNTRY[iso];
            if (dueCountry && countByCountry[dueCountry]) {
              document.getElementById("filter-country").value = \`COUNTRY:\${dueCountry}\`;
              appState.countryFilter = \`COUNTRY:\${dueCountry}\`;
              applyFilters();
              showToast(\`Đã lọc danh sách đơn vị tại \${dueCountry} (\${countByCountry[dueCountry]} mốc).\`);
            }
          }),
        update => update,
        exit => exit.remove()
      )
      .attr("fill", d => {
        const iso = String(d.id).padStart(3, "0");
        const dueCountry = ISO_TO_DUE_COUNTRY[iso];
        const cnt = dueCountry ? (countByCountry[dueCountry] || 0) : 0;
        return getChoroplethFillColor(iso, cnt);
      })
      .attr("stroke", d => {
        const iso = String(d.id).padStart(3, "0");
        if (iso === "704") return "#f97316";
        const dueCountry = ISO_TO_DUE_COUNTRY[iso];
        return dueCountry && countByCountry[dueCountry] ? "#93c5fd" : "#cbd5e1";
      });
    }

    // ==================== CAMERA FLY-TO & ZOOM CONTROLS ====================
    function zoomMapBy(factor) {
      d3Svg.transition().duration(320).call(d3ZoomBehavior.scaleBy, factor);
    }

    function flyToLatLng(lat, lng, targetScale = 5.5, onComplete) {
      const [px, py] = projection([lng, lat]);
      const tx = MAP_WIDTH / 2 - px * targetScale;
      const ty = MAP_HEIGHT / 2 - py * targetScale;
      const targetTransform = d3.zoomIdentity.translate(tx, ty).scale(targetScale);

      d3Svg.transition()
        .duration(650)
        .ease(d3.easeCubicOut)
        .call(d3ZoomBehavior.transform, targetTransform)
        .on("end", () => {
          if (onComplete) onComplete();
        });
    }

    function flyToRegion(region) {
      if (appState.viewMode !== "map") setViewMode("map");
      closeMapPopover();
      if (region === "GLOBAL") {
        d3Svg.transition().duration(600).ease(d3.easeCubicOut).call(d3ZoomBehavior.transform, d3.zoomIdentity);
      } else if (region === "ASIA_PACIFIC") {
        flyToLatLng(15, 118, 2.35);
      } else if (region === "EUROPE") {
        flyToLatLng(50.5, 8.5, 4.1);
      } else if (region === "NORTH_AMERICA") {
        flyToLatLng(39, -95, 2.75);
      }
    }

    function flyToDueOrigin() {
      if (appState.viewMode !== "map") setViewMode("map");
      flyToLatLng(DUE_ORIGIN.lat, DUE_ORIGIN.lng, 5.2);
      showToast("Đã căn giữa tại Trụ sở Trường Đại học Kinh tế - ĐHĐN (71 Ngũ Hành Sơn, Đà Nẵng).");
    }

    // ==================== FILTERING & RENDERING LAYERS ====================
    function getFilteredPartners() {
      return PARTNERS_DATA.filter(p => {
        const sttFormatted = \`#\${String(p.id).padStart(2, "0")}\`;
        const matchSearch = !appState.search ||
          sttFormatted.includes(appState.search) ||
          p.name.toLowerCase().includes(appState.search) ||
          p.city.toLowerCase().includes(appState.search) ||
          p.country.toLowerCase().includes(appState.search) ||
          p.cvCode.toLowerCase().includes(appState.search) ||
          p.recentActivity.toLowerCase().includes(appState.search);

        let matchCountry = true;
        if (appState.countryFilter.startsWith("REGION:")) {
          matchCountry = p.region === appState.countryFilter.replace("REGION:", "");
        } else if (appState.countryFilter.startsWith("COUNTRY:")) {
          matchCountry = p.country === appState.countryFilter.replace("COUNTRY:", "");
        }

        const matchOrgCat = appState.orgCategoryFilter === "ALL" || p.orgCategory === appState.orgCategoryFilter;

        return matchSearch && matchCountry && matchOrgCat;
      });
    }

    function applyFilters() {
      const filtered = getFilteredPartners();
      renderChoroplethCountries(filtered);
      renderDynamicMapLayers(filtered);
      lucide.createIcons();
    }

    /**
     * VẼ ĐƯỜNG CUNG KẾT NỐI VÀ 49 MỐC ĐỊA CHỈ (CÓ GOM CỤM THÔNG MINH THEO MỨC ZOOM)
     */
    function renderDynamicMapLayers(filteredInput) {
      const partners = filteredInput || getFilteredPartners();
      const arcsLayer = document.getElementById("arcs-layer");
      const markersLayer = document.getElementById("markers-layer");
      const [dueX, dueY] = projection([DUE_ORIGIN.lng, DUE_ORIGIN.lat]);

      const currentScale = appState.transform.k;
      const invScale = 1 / Math.pow(currentScale, 0.72);

      // 1. Render Connection Arcs
      if (appState.showArcs) {
        arcsLayer.innerHTML = partners.map(p => {
          const [px, py] = projection([p.lng, p.lat]);
          const isSelected = appState.selectedPartnerId === p.id;
          const midX = (dueX + px) / 2;
          const midY = (dueY + py) / 2;
          const dist = Math.hypot(px - dueX, py - dueY);
          const ctrlY = midY - Math.min(72, dist * 0.22);

          const strokeColor = isSelected ? "#f97316" : "url(#arcGradientBlue)";
          const strokeW = (isSelected ? 1.8 : 0.85) * invScale;
          const opacity = isSelected ? 0.95 : 0.48;
          const dash = \`\${3.5 * invScale} \${3.5 * invScale}\`;

          return \`<path d="M \${dueX.toFixed(1)} \${dueY.toFixed(1)} Q \${midX.toFixed(1)} \${ctrlY.toFixed(1)} \${px.toFixed(1)} \${py.toFixed(1)}"
            stroke="\${strokeColor}" stroke-width="\${strokeW.toFixed(3)}" stroke-opacity="\${opacity}"
            stroke-dasharray="\${dash}" class="connection-arc" />\`;
        }).join("");
      } else {
        arcsLayer.innerHTML = "";
      }

      // 2. Smart Clustering based on screen pixel distance
      const shouldCluster = appState.enableClustering && currentScale < 5.2;
      const clusterRadiusSvg = 14 / currentScale;
      const itemsToDraw = [];

      if (shouldCluster) {
        const visited = new Set();
        partners.forEach((p, idx) => {
          if (visited.has(p.id)) return;
          const [px, py] = projection([p.lng, p.lat]);
          const group = [p];
          visited.add(p.id);

          if (appState.selectedPartnerId !== p.id) {
            for (let j = idx + 1; j < partners.length; j++) {
              const other = partners[j];
              if (visited.has(other.id) || appState.selectedPartnerId === other.id) continue;
              const [ox, oy] = projection([other.lng, other.lat]);
              if (Math.hypot(px - ox, py - oy) <= clusterRadiusSvg) {
                group.push(other);
                visited.add(other.id);
              }
            }
          }

          if (group.length > 1) {
            const avgLat = group.reduce((s, m) => s + m.lat, 0) / group.length;
            const avgLng = group.reduce((s, m) => s + m.lng, 0) / group.length;
            itemsToDraw.push({ type: "CLUSTER", members: group, lat: avgLat, lng: avgLng });
          } else {
            itemsToDraw.push({ type: "SINGLE", partner: p });
          }
        });
      } else {
        partners.forEach(p => itemsToDraw.push({ type: "SINGLE", partner: p }));
      }

      itemsToDraw.sort((a, b) => {
        const aSel = a.type === "SINGLE" && a.partner.id === appState.selectedPartnerId ? 1 : 0;
        const bSel = b.type === "SINGLE" && b.partner.id === appState.selectedPartnerId ? 1 : 0;
        return aSel - bSel;
      });

      // 3. Render SVG Pins & Cluster Badges
      markersLayer.innerHTML = itemsToDraw.map(item => {
        if (item.type === "CLUSTER") {
          const [cx, cy] = projection([item.lng, item.lat]);
          const count = item.members.length;
          const sampleCountry = item.members[0].country;
          return \`
            <g class="map-pin-group" transform="translate(\${cx.toFixed(2)}, \${cy.toFixed(2)}) scale(\${invScale.toFixed(3)})"
               onclick="expandCluster(\${item.lat}, \${item.lng})">
              <title>Cụm \${count} đối tác tại \${sampleCountry} (Nhấn để phóng to tách mốc)</title>
              <circle r="11.5" fill="#2563eb" fill-opacity="0.22" />
              <circle r="8.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.6" filter="url(#pinShadow)" />
              <text y="3" text-anchor="middle" font-size="7.8" font-weight="800" fill="#ffffff">\${count}</text>
            </g>
          \`;
        } else {
          const p = item.partner;
          const [px, py] = projection([p.lng, p.lat]);
          const isSelected = appState.selectedPartnerId === p.id;
          const catMeta = ORG_CATEGORY_META[p.orgCategory] || ORG_CATEGORY_META.UNIVERSITY;
          const pinColor = isSelected ? "#f97316" : catMeta.color;
          const pinScale = invScale * (isSelected ? 1.32 : 1.0);
          const sttStr = \`#\${String(p.id).padStart(2, "0")}\`;

          return \`
            <g class="map-pin-group" transform="translate(\${px.toFixed(2)}, \${py.toFixed(2)}) scale(\${pinScale.toFixed(3)})"
               onclick="focusAndSelectPartner(\${p.id}, false)">
              <title>\${sttStr} \${p.name} — \${p.city}, \${p.country} (\${p.visitDate})</title>
              <path class="pin-shape" d="M 0,0 C -4.5,-5.5 -7.5,-9.5 -7.5,-13.5 A 7.5,7.5 0 1,1 7.5,-13.5 C 7.5,-9.5 4.5,-5.5 0,0 Z"
                    fill="\${pinColor}" stroke="#ffffff" stroke-width="1.4" filter="url(#pinShadow)" />
              <circle cx="0" cy="-13.5" r="3" fill="#ffffff" />
              \${isSelected || currentScale >= 4.0 ? \`
                <g transform="translate(0, -24)">
                  <rect x="-52" y="-8" width="104" height="12" rx="3" fill="\${isSelected ? '#1e293b' : '#ffffff'}"
                        stroke="\${isSelected ? '#f97316' : '#cbd5e1'}" stroke-width="0.7" fill-opacity="0.95" />
                  <text y="0.5" text-anchor="middle" font-size="6.0" font-weight="700" fill="\${isSelected ? '#ffffff' : '#1e293b'}">
                    \${sttStr} \${truncateText(p.name, 19)}
                  </text>
                </g>
              \` : ""}
            </g>
          \`;
        }
      }).join("");
    }

    function expandCluster(lat, lng) {
      const nextScale = Math.min(12, Math.max(5.8, appState.transform.k * 2.3));
      flyToLatLng(lat, lng, nextScale);
    }

    function truncateText(str, max) {
      return str.length > max ? str.slice(0, max - 1) + "…" : str;
    }

    // ==================== 2-WAY INTERACTION (LIST <-> MAP & POPOVER) ====================
    function renderRightPartnerList(partners) {
      const container = document.getElementById("partner-cards-list");
      document.getElementById("list-count-badge").textContent = \`\${partners.length} đơn vị\`;

      if (partners.length === 0) {
        container.innerHTML = \`
          <div class="text-center py-12 px-4">
            <div class="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2.5">
              <i data-lucide="map-pin-off" class="w-5 h-5"></i>
            </div>
            <p class="text-sm font-semibold text-slate-700">Không tìm thấy đơn vị phù hợp</p>
            <p class="text-xs text-slate-500 mt-1">Vui lòng thử từ khóa khác hoặc nhấn Đặt lại bộ lọc.</p>
          </div>
        \`;
        return;
      }

      container.innerHTML = partners.map(p => {
        const cat = ORG_CATEGORY_META[p.orgCategory] || ORG_CATEGORY_META.UNIVERSITY;
        const isSelected = appState.selectedPartnerId === p.id;
        const sttStr = \`#\${String(p.id).padStart(2, "0")}\`;

        return \`
          <div onclick="focusAndSelectPartner(\${p.id}, true)" 
            class="group p-3 rounded-xl border \${isSelected ? "border-due-500 bg-blue-50/75" : "border-slate-200/90 bg-white hover:border-due-400 hover:bg-blue-50/30"} cursor-pointer transition-all">
            <div class="flex items-start justify-between gap-2">
              <div class="font-semibold text-xs sm:text-sm text-slate-900 group-hover:text-due-700 leading-snug">
                <span class="inline-block font-mono text-[11px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 mr-1">\${sttStr}</span>
                \${p.flag} \${p.name}
              </div>
              <span class="w-2.5 h-2.5 rounded-full shrink-0 mt-1" style="background:\${cat.color};" title="\${cat.label}"></span>
            </div>
            <div class="text-[11px] text-slate-500 mt-1 flex items-center justify-between gap-2">
              <span class="flex items-center gap-1 truncate">
                <i data-lucide="map-pin" class="w-3 h-3 text-slate-400 shrink-0"></i>
                <span class="truncate">\${p.city}, \${p.country}</span>
              </span>
              <span class="font-mono text-[10px] text-slate-400 shrink-0">\${p.visitDate}</span>
            </div>
            <div class="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[11px] gap-1">
              <span class="font-mono text-[10px] text-due-700 font-medium truncate">\${p.cvCode}</span>
              <span class="font-semibold text-due-600 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-0.5 shrink-0">
                <span>Định vị</span>
                <i data-lucide="navigation-2" class="w-3 h-3"></i>
              </span>
            </div>
          </div>
        \`;
      }).join("");
    }

    function focusAndSelectPartner(partnerId, shouldFly = true) {
      const partner = PARTNERS_DATA.find(p => p.id === partnerId);
      if (!partner) return;

      appState.selectedPartnerId = partnerId;


      lucide.createIcons();

      if (appState.viewMode !== "map") setViewMode("map");

      if (shouldFly) {
        const targetZoom = Math.max(6.2, appState.transform.k);
        flyToLatLng(partner.lat, partner.lng, targetZoom, () => {
          showMapPopover(partner);
        });
      } else {
        renderDynamicMapLayers();
        showMapPopover(partner);
      }
    }

    function showMapPopover(partner) {
      const pop = document.getElementById("map-popover");
      const cat = ORG_CATEGORY_META[partner.orgCategory] || ORG_CATEGORY_META.UNIVERSITY;
      const sttStr = \`#\${String(partner.id).padStart(2, "0")}\`;

      document.getElementById("pop-stt-badge").textContent = sttStr;
      document.getElementById("pop-orgtype-badge").textContent = \`\${cat.emoji} \${cat.shortLabel}\`;
      document.getElementById("pop-date-badge").textContent = partner.visitDate;

      document.getElementById("pop-title").textContent = \`\${partner.flag} \${partner.name}\`;
      document.getElementById("pop-address").textContent = \`\${partner.city}, \${partner.country}\`;
      document.getElementById("pop-coords").textContent = \`GPS: \${partner.lat.toFixed(4)}° N, \${partner.lng.toFixed(4)}° E\`;
      document.getElementById("pop-cv").textContent = partner.cvCode;
      document.getElementById("pop-activity").textContent = partner.recentActivity;

      pop.classList.remove("hidden");
      positionPopoverForPartner(partner.id);
      lucide.createIcons();
    }

    function positionPopoverForPartner(partnerId) {
      const partner = PARTNERS_DATA.find(p => p.id === partnerId);
      const pop = document.getElementById("map-popover");
      const container = document.getElementById("vector-map-container");
      if (!partner || pop.classList.contains("hidden")) return;

      const [px, py] = projection([partner.lng, partner.lat]);
      const screenSvgX = appState.transform.applyX(px);
      const screenSvgY = appState.transform.applyY(py);

      const rect = container.getBoundingClientRect();
      const domX = (screenSvgX / MAP_WIDTH) * rect.width;
      const domY = (screenSvgY / MAP_HEIGHT) * rect.height;

      const popW = pop.offsetWidth || 300;
      const popH = pop.offsetHeight || 205;

      let left = domX - popW / 2;
      let top = domY - popH - 28;

      left = Math.max(12, Math.min(rect.width - popW - 12, left));
      if (top < 12) top = domY + 18;
      top = Math.max(12, Math.min(rect.height - popH - 12, top));

      pop.style.left = \`\${left}px\`;
      pop.style.top = \`\${top}px\`;
    }

    function closeMapPopover() {
      document.getElementById("map-popover").classList.add("hidden");
    }

    function selectPartnerDrawer(partnerId) {
      const partner = PARTNERS_DATA.find(p => p.id === partnerId);
      if (!partner) return;
      appState.selectedPartnerId = partnerId;

      const cat = ORG_CATEGORY_META[partner.orgCategory] || ORG_CATEGORY_META.UNIVERSITY;
      const sttStr = \`#\${String(partner.id).padStart(2, "0")}\`;

      document.getElementById("partner-list-view").classList.add("hidden");
      const detailView = document.getElementById("partner-detail-view");
      detailView.classList.remove("hidden");
      detailView.classList.add("flex");

      document.getElementById("drawer-stt-badge").textContent = sttStr;
      document.getElementById("drawer-flag").textContent = partner.flag;
      document.getElementById("drawer-name").textContent = partner.name;
      document.getElementById("drawer-city-country").textContent = \`\${partner.city} · \${partner.country}\`;
      document.getElementById("drawer-address").textContent = \`\${partner.city}, \${partner.country}\`;
      document.getElementById("drawer-coords").textContent = \`GPS: \${partner.lat.toFixed(4)}° N, \${partner.lng.toFixed(4)}° E\`;

      const orgBadge = document.getElementById("drawer-orgtype-badge");
      orgBadge.textContent = \`\${cat.emoji} \${cat.label}\`;
      orgBadge.className = \`px-2 py-0.5 rounded-full text-[10px] font-semibold \${cat.badgeClass}\`;

      document.getElementById("drawer-cv").textContent = partner.cvCode;
      document.getElementById("drawer-visit-date").textContent = partner.visitDate;
      document.getElementById("drawer-activity").textContent = partner.recentActivity;
    }

    function closePartnerDetailDrawer() {
      appState.selectedPartnerId = null;
      closeMapPopover();
      const detailView = document.getElementById("partner-detail-view");
      detailView.classList.add("hidden");
      detailView.classList.remove("flex");
      document.getElementById("partner-list-view").classList.remove("hidden");
      applyFilters();
    }

    function reFocusSelectedMarker() {
      if (appState.selectedPartnerId) {
        focusAndSelectPartner(appState.selectedPartnerId, true);
      }
    }

    function resetAllFilters() {
      appState.search = "";
      appState.countryFilter = "ALL";
      appState.orgCategoryFilter = "ALL";
      appState.selectedPartnerId = null;

      document.getElementById("filter-search").value = "";
      document.getElementById("filter-country").value = "ALL";
      document.getElementById("filter-orgtype").value = "ALL";


      flyToRegion("GLOBAL");
      showToast("Đã đặt lại bộ lọc và hiển thị toàn bộ 58 đơn vị thực tế từ danh mục 2026.");
    }

    // ==================== TABLE VIEW & CSV EXPORT ====================
    function renderCoordinatesTable(partners) {
      const tbody = document.getElementById("partners-table-body");
      tbody.innerHTML = partners.map(p => {
        const cat = ORG_CATEGORY_META[p.orgCategory] || ORG_CATEGORY_META.UNIVERSITY;
        const sttStr = \`#\${String(p.id).padStart(2, "0")}\`;
        return \`
          <tr class="hover:bg-blue-50/40 transition-colors">
            <td class="py-3 px-4 font-mono text-slate-600 font-bold">\${sttStr}</td>
            <td class="py-3 px-4 font-semibold text-slate-900">\${p.flag} \${p.name}</td>
            <td class="py-3 px-4 text-slate-700">\${p.city}, \${p.country}</td>
            <td class="py-3 px-4 whitespace-nowrap">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold \${cat.badgeClass}">\${cat.emoji} \${cat.shortLabel}</span>
            </td>
            <td class="py-3 px-4">
              <div class="font-semibold text-slate-800 text-xs">\${p.visitDate}</div>
              <div class="font-mono text-[11px] text-due-700 mt-0.5">\${p.cvCode}</div>
            </td>
            <td class="py-3 px-4 text-slate-600 max-w-md">\${p.recentActivity}</td>
            <td class="py-3 px-4 text-right whitespace-nowrap">
              <button onclick="focusAndSelectPartner(\${p.id}, true)" class="text-xs font-semibold text-due-600 hover:text-due-800 hover:underline inline-flex items-center gap-1">
                <i data-lucide="map-pin" class="w-3.5 h-3.5"></i>
                <span>Xem mốc</span>
              </button>
            </td>
          </tr>
        \`;
      }).join("");
    }

    function setViewMode(mode) {
      appState.viewMode = mode;
      const mapSec = document.getElementById("map-section");
      const tableSec = document.getElementById("table-section");
      const btnMap = document.getElementById("mode-btn-map");
      const btnTable = document.getElementById("mode-btn-table");

      if (mode === "map") {
        mapSec.classList.remove("hidden");
        tableSec.classList.add("hidden");
        btnMap.className = "flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-white text-due-700 shadow-xs transition-all";
        btnTable.className = "flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 transition-all";
      } else {
        mapSec.classList.add("hidden");
        tableSec.classList.remove("hidden");
        btnTable.className = "flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-white text-due-700 shadow-xs transition-all";
        btnMap.className = "flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 transition-all";
      }
      lucide.createIcons();
    }

    function switchSubTab(tab) {
      const mapTab = document.getElementById("subtab-map");
      const repTab = document.getElementById("subtab-report");
      if (tab === "map") {
        mapTab.className = "py-2.5 px-1 border-b-2 border-due-600 text-due-600 font-semibold text-sm whitespace-nowrap flex items-center gap-2";
        repTab.className = "py-2.5 px-1 border-b-2 border-transparent text-slate-500 hover:text-slate-800 font-medium text-sm whitespace-nowrap flex items-center gap-2";
        setViewMode("map");
      } else {
        repTab.className = "py-2.5 px-1 border-b-2 border-due-600 text-due-600 font-semibold text-sm whitespace-nowrap flex items-center gap-2";
        mapTab.className = "py-2.5 px-1 border-b-2 border-transparent text-slate-500 hover:text-slate-800 font-medium text-sm whitespace-nowrap flex items-center gap-2";
        setViewMode("table");
      }
    }

    // ==================== FULL PARTNER MODAL (UC 02.4) ====================
    function openFullPartnerModal() {
      const partner = PARTNERS_DATA.find(p => p.id === appState.selectedPartnerId);
      if (!partner) return;

      const cat = ORG_CATEGORY_META[partner.orgCategory] || ORG_CATEGORY_META.UNIVERSITY;
      const sttStr = \`#\${String(partner.id).padStart(2, "0")}\`;

      document.getElementById("modal-stt-badge").textContent = sttStr;
      document.getElementById("modal-orgtype-badge").textContent = \`\${cat.emoji} \${cat.label}\`;
      document.getElementById("modal-orgtype-badge").className = \`px-2.5 py-0.5 rounded-md text-xs font-semibold \${cat.badgeClass}\`;
      document.getElementById("modal-date-badge").textContent = partner.visitDate;

      document.getElementById("modal-title").textContent = \`\${partner.flag} \${partner.name}\`;
      document.getElementById("modal-subtitle").textContent = \`\${partner.city}, \${partner.country}\`;
      document.getElementById("modal-city-country").textContent = \`\${partner.city} (\${partner.country})\`;
      document.getElementById("modal-gps").textContent = \`\${partner.lat.toFixed(4)}° N, \${partner.lng.toFixed(4)}° E\`;
      document.getElementById("modal-visit-date").textContent = partner.visitDate;
      document.getElementById("modal-cv").textContent = partner.cvCode;
      document.getElementById("modal-history").textContent = partner.recentActivity;

      const modal = document.getElementById("full-partner-modal");
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      lucide.createIcons();
    }

    function closeFullPartnerModal() {
      const modal = document.getElementById("full-partner-modal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    }

    function exportPartnersCSV() {
      const filtered = getFilteredPartners();
      let csv = "\\\\uFEFFSTT,Tên đơn vị / Tổ chức,Thành phố,Quốc gia,Loại hình đơn vị,Vĩ độ (Lat),Kinh độ (Lng),Thời gian làm việc 2026,Số công văn lưu trữ,Nội dung làm việc\\\\n";
      filtered.forEach(p => {
        const cat = ORG_CATEGORY_META[p.orgCategory]?.label || p.orgCategory;
        csv += \`\${p.id},"\${p.name}","\${p.city}","\${p.country}","\${cat}",\${p.lat},\${p.lng},"\${p.visitDate}","\${p.cvCode}","\${p.recentActivity}"\\\\n\`;
      });
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Danh_muc_58_don_vi_doan_den_HTQT_DUE_2026.csv";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Đã xuất tệp CSV danh sách 58 đơn vị thực tế thành công.");
    }

    function closeFullPartnerModal() {
      const modal = document.getElementById("full-partner-modal");
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    }

    function exportPartnersCSV() {
      const filtered = getFilteredPartners();
      let csv = "\\\\uFEFFSTT,Tên đối tác,Thành phố,Quốc gia,Vĩ độ (Lat),Kinh độ (Lng),Trạng thái,Văn bản MOU/MOA,Ngày hết hạn,Nội dung hợp tác,Ghi nhận 2026\\\\n";
      filtered.forEach((p, idx) => {
        const st = STATUS_META[p.status]?.label || p.status;
        csv += \`\${idx + 1},"\${p.name}","\${p.city}","\${p.country}",\${p.lat},\${p.lng},"\${st}","\${p.mouCode}","\${p.expiryDate}","\${p.area}","\${p.recentActivity}"\\\\n\`;
      });
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Ban_do_49_moc_doi_tac_quoc_te_DUE_2026.csv";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Đã xuất tệp CSV danh sách 49 mốc đối tác thành công.");
    }

    let toastTimer;
    function showToast(msg) {
      const el = document.getElementById("toast");
      if (!el) return;
      el.classList.remove("hidden");
      el.classList.add("flex");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        el.classList.add("hidden");
        el.classList.remove("flex");
      }, 3200);
    }
  </script>
</body>
</html>





`;

export default partnerMapDocument;


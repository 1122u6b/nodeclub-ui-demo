/* ==========================================================================
   D&J Studio (NodeClub) — Interactive Multi-Screen Demo Engine
   Pure Vanilla JS · Hash Router · 13 Complete Views · Micro-Animations
   ========================================================================== */

(function () {
  const DATA = window.NODECLUB_DATA;

  // Application State
  const state = {
    theme: localStorage.getItem("nc_demo_theme") || "light",
    route: "home",
    homeCategory: "all",
    catalogCategory: "all",
    catalogDelivery: "all",
    catalogSearch: "",
    catalogSort: "featured",
    selectedProductSlug: "gpt-plus",
    selectedSkuIndex: 0,
    detailQty: 1,
    detailTab: "guide",
    cart: [
      { slug: "gpt-plus", skuIndex: 0, qty: 1 },
      { slug: "muse-1b", skuIndex: 0, qty: 1 }
    ],
    cartForceEmptyPreview: false,
    checkoutMode: "guest",
    checkoutChannel: "alipay",
    couponInput: "",
    couponApplied: false,
    paymentDone: false,
    cdkRevealed: false,
    paySecondsLeft: 892,
    radarLang: "zh",
    radarFilter: "all",
    radarSelectedDay: null,
    guestEmail: "buyer.demo@gmail.com",
    guestPwd: "••••••",
    guestQueried: true,
    activePostSlug: null,
    aboutTab: "brand",
    authMode: "login",
    meTab: "orders",
    resellerTab: "overview"
  };

  const SCREEN_TITLES = {
    "home": "D&J Studio — 数字权益与 AI 订阅自动交付平台",
    "products": "资源大厅 — D&J Studio",
    "product-detail": "商品详情 — D&J Studio",
    "cart": "购物车 — D&J Studio",
    "checkout": "确认订单与结算 — D&J Studio",
    "payment": "收银台与卡密提取 — D&J Studio",
    "guest-orders": "游客订单查询 — D&J Studio",
    "blog": "专栏与动态 — D&J Studio",
    "notice": "系统状态与公告 — D&J Studio",
    "about": "关于我们与服务条款 — D&J Studio",
    "auth": "会员登录与注册 — D&J Studio",
    "me": "会员个人中心 — D&J Studio",
    "reseller": "分销商控制台 — D&J Studio"
  };

  const DOCK_SCREENS = [
    { id: "home", label: "01 首页" },
    { id: "products", label: "02 资源大厅" },
    { id: "product-detail", label: "03 商品详情" },
    { id: "cart", label: "04 购物车" },
    { id: "checkout", label: "05 订单结算" },
    { id: "payment", label: "06 收银与发卡" },
    { id: "guest-orders", label: "07 游客查单" },
    { id: "blog", label: "08 博客文章" },
    { id: "notice", label: "09 系统公告" },
    { id: "about", label: "10 关于与条款" },
    { id: "auth", label: "11 登录注册" },
    { id: "me", label: "12 个人中心" },
    { id: "reseller", label: "13 分销后台" }
  ];

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function getProduct(slug) {
    return DATA.products.find(p => p.slug === slug) || DATA.products[0];
  }

  function formatPrice(num) {
    return Number(num).toFixed(2);
  }

  function getCartTotals() {
    if (state.cartForceEmptyPreview) {
      return { items: [], count: 0, subtotal: 0, discount: 0, total: 0 };
    }
    let count = 0;
    let subtotal = 0;
    const enriched = state.cart.map((item, idx) => {
      const prod = getProduct(item.slug);
      const sku = prod.skus[item.skuIndex] || prod.skus[0];
      const lineTotal = sku.price * item.qty;
      count += item.qty;
      subtotal += lineTotal;
      return { ...item, idx, prod, sku, lineTotal };
    });
    const discount = state.couponApplied && subtotal > 0 ? 6.00 : 0;
    const total = Math.max(0, subtotal - discount);
    return { items: enriched, count, subtotal, discount, total };
  }

  function toast(msg) {
    const rack = document.getElementById("toast-rack");
    if (!rack) return;
    const el = document.createElement("div");
    el.className = "toast-item";
    el.innerHTML = `<span style="color:var(--accent)">●</span><span>${msg}</span>`;
    rack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(-8px)";
      el.style.transition = "all 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    toast(`${label || "内容"}已复制到剪贴板`);
  }

  /* ------------------------------------------------------------------------
     Theme & Navigation
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("nc_demo_theme", theme);
    const btn = document.getElementById("theme-toggle-btn");
    if (btn) {
      btn.innerHTML = theme === "dark"
        ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-14.93 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
        : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
    }
    const dockThemeBtn = document.getElementById("dock-theme-btn");
    if (dockThemeBtn) {
      dockThemeBtn.textContent = theme === "dark" ? "☀️ 切换暖白纸感" : "🌙 切换暖碳翡翠";
    }
  }

  function navigate(route, opts = {}) {
    if (opts.productSlug) {
      state.selectedProductSlug = opts.productSlug;
      state.selectedSkuIndex = 0;
      state.detailQty = 1;
    }
    if (opts.postSlug !== undefined) {
      state.activePostSlug = opts.postSlug;
    }
    if (route === "payment" && opts.resetPay) {
      state.paymentDone = false;
      state.cdkRevealed = false;
    }
    state.route = DOCK_SCREENS.some(s => s.id === route) ? route : "home";
    document.title = SCREEN_TITLES[state.route] || SCREEN_TITLES.home;

    if (window.location.hash !== `#${state.route}`) {
      history.replaceState(null, "", `#${state.route}`);
    }
    closeAllOverlays();
    renderHeaderState();
    renderDock();
    renderStage();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ------------------------------------------------------------------------
     Shared UI Builders
     ------------------------------------------------------------------------ */
  function renderPassArtwork(prod, compact = false) {
    return `
      <div class="pass-artwork ${prod.foilClass} foil-tilt" style="${compact ? 'min-height:132px;padding:16px 18px;' : ''}">
        <div class="pass-top">
          <span>${prod.serialPrefix}</span>
          <span class="pass-chip" aria-hidden="true"></span>
        </div>
        <div class="pass-mid" style="${compact ? 'margin:10px 0 8px;' : ''}">
          <div class="pass-region">${prod.regionBadge}</div>
          <div class="pass-name" style="${compact ? 'font-size:0.98rem;' : ''}">${prod.shortTitle}</div>
        </div>
        <div class="pass-bottom">
          <span>${prod.deliveryType === "auto" ? "⚡ AUTO-FULFILL" : "🛡️ VERIFIED SLA"}</span>
          <span>¥${formatPrice(prod.price)}</span>
        </div>
      </div>
    `;
  }

  function renderProductCard(prod, index = 0) {
    const stockPct = Math.max(8, Math.min(100, Math.round((prod.stock / prod.maxStock) * 100)));
    const isLow = prod.stock <= 5;
    return `
      <article class="product-card stagger" style="--i:${index}" data-open-product="${prod.slug}">
        ${renderPassArtwork(prod)}
        <div class="product-card-body">
          <div class="product-cat-row">
            <span class="mono" style="font-size:0.72rem;color:var(--ink-muted)">${prod.categoryLabel}</span>
            <span class="tag ${isLow ? 'tag-gold' : 'tag-neutral'}">${isLow ? `库存紧张 · 仅剩 ${prod.stock}` : `库存充足 · ${prod.stock}`}</span>
          </div>
          <h3 class="product-title">${prod.title}</h3>
          <p class="product-summary">${prod.summary}</p>
          <div class="product-tags">
            <span class="tag ${prod.deliveryType === 'auto' ? 'tag-emerald' : 'tag-info'}">
              ${prod.deliveryType === 'auto' ? '⚡ 自动秒发' : '🛡️ 人工核验'}
            </span>
            ${prod.guestAllowed
              ? `<span class="tag tag-neutral">游客免登可购</span>`
              : `<span class="tag tag-gold">需会员登录</span>`}
          </div>
          <div class="stock-bar-wrap">
            <span>余量进度</span>
            <div class="stock-track">
              <div class="stock-fill meter-fill ${isLow ? 'low' : ''}" style="width:${stockPct}%"></div>
            </div>
            <span class="mono">${prod.stock}/${prod.maxStock}</span>
          </div>
          <div class="product-card-foot">
            <div>
              <span class="price-display tabular">${formatPrice(prod.price)}</span>
              <span class="price-currency">${prod.currency}</span>
              <span class="price-orig">${formatPrice(prod.origPrice)}</span>
            </div>
            <button class="btn btn-primary btn-sm" data-quick-add="${prod.slug}" aria-label="加入购物车 ${prod.shortTitle}">
              <span>选购</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  /* ------------------------------------------------------------------------
     1. HOME VIEW (/)
     ------------------------------------------------------------------------ */
  function renderRadarSection() {
    const r = DATA.radar;
    const weekdays = ["一", "二", "三", "四", "五", "六", "日"];
    let dayCells = "";
    for (let i = 0; i < r.mondayOffset; i++) {
      dayCells += `<div class="cal-day empty"></div>`;
    }
    for (let d = 1; d <= r.daysInMonth; d++) {
      const evs = r.eventsByDay[d] || [];
      const isSelected = state.radarSelectedDay === d;
      const isToday = d === r.today;
      const dots = evs.map(e => `<span class="cal-dot ${e.type}" title="${e.label}"></span>`).join("");
      dayCells += `
        <button type="button" class="cal-day ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}" data-radar-day="${d}">
          <span>${d}</span>
          <span class="cal-dots">${dots}</span>
        </button>
      `;
    }

    const filteredFeed = r.feed.filter(item => {
      if (state.radarSelectedDay !== null) return item.day === state.radarSelectedDay;
      if (state.radarFilter === "all") return true;
      return item.kind === state.radarFilter;
    });

    const dayBanner = state.radarSelectedDay !== null
      ? `<div style="display:flex;align-items:center;justify-content:space-between;padding:9px 13px;border-radius:9px;background:var(--accent-soft);color:var(--accent);font-size:0.8rem;margin-bottom:12px;">
           <span>正在查看 <strong>11 月 ${state.radarSelectedDay} 日</strong> 的归档信号（共 ${filteredFeed.length} 条）</span>
           <button type="button" class="mono" style="font-weight:700;text-decoration:underline" id="radar-clear-day">查看全月</button>
         </div>`
      : "";

    return `
      <section class="section-block" id="home-radar-section">
        <div class="radar-shell">
          <div class="radar-top-bar">
            <div>
              <span class="section-index">03 / CODEX · TIBO RESET TELEMETRY RADAR</span>
              <h2 class="section-title">Tibo 重置日历与实时概率雷达</h2>
              <p class="section-desc" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;">
                <span class="live-dot"></span>
                <span>上游每 2 分钟自动轮询同步 · 最近核验：<strong class="mono">${r.syncedAt}</strong></span>
              </p>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div style="display:inline-flex;padding:3px;border-radius:99px;background:var(--bg-subtle);border:1px solid var(--border-subtle);">
                <button type="button" class="dock-chip ${state.radarLang === 'zh' ? 'active' : ''}" data-radar-lang="zh">中文译文</button>
                <button type="button" class="dock-chip ${state.radarLang === 'en' ? 'active' : ''}" data-radar-lang="en">English 原文</button>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" id="radar-refresh-btn">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
                <span>同步上游</span>
              </button>
            </div>
          </div>

          <div class="radar-kpi-strip">
            <div class="radar-kpi-card">
              <div class="radar-dial" aria-hidden="true">
                <div class="radar-sweep-arm"></div>
                <div class="radar-center-dot"></div>
              </div>
              <div>
                <div style="font-size:0.75rem;color:var(--ink-muted)">最近全局重置</div>
                <div class="mono" style="font-size:1.08rem;font-weight:700;margin-top:2px;">${r.lastReset}</div>
                <div style="font-size:0.73rem;color:var(--accent)">已收录 ${r.totalResets} 次重置</div>
              </div>
            </div>

            <div class="radar-kpi-card">
              <div style="flex:1">
                <div style="font-size:0.75rem;color:var(--ink-muted)">最近 Banked 重置卡发放</div>
                <div class="mono" style="font-size:1.08rem;font-weight:700;margin-top:2px;">${r.lastBankedCard}</div>
                <div style="font-size:0.73rem;color:var(--gold)">累计收录 ${r.totalBankedCards} 次发卡动态</div>
              </div>
            </div>

            <div class="radar-kpi-card">
              <div style="flex:1">
                <div style="display:flex;justify-content:space-between;font-size:0.76rem;color:var(--ink-muted)">
                  <span>未来 24 小时重置估算</span>
                  <strong class="mono" style="color:var(--ink-primary);font-size:0.95rem;">${r.prob24h}%</strong>
                </div>
                <div class="stock-track" style="height:6px;margin:9px 0 6px;">
                  <div class="stock-fill meter-fill" style="width:${r.prob24h}%"></div>
                </div>
                <div style="font-size:0.72rem;color:var(--ink-muted)">处于周期前段平稳窗口</div>
              </div>
            </div>

            <div class="radar-kpi-card">
              <div style="flex:1">
                <div style="display:flex;justify-content:space-between;font-size:0.76rem;color:var(--ink-muted)">
                  <span>未来 48 小时重置估算</span>
                  <strong class="mono" style="color:var(--gold);font-size:0.95rem;">${r.prob48h}%</strong>
                </div>
                <div class="stock-track" style="height:6px;margin:9px 0 6px;">
                  <div class="stock-fill low meter-fill" style="width:${r.prob48h}%"></div>
                </div>
                <div style="font-size:0.72rem;color:var(--ink-muted)">第三方统计模型仅供参考</div>
              </div>
            </div>
          </div>

          <div class="radar-body-grid">
            <div class="calendar-box">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <strong style="font-size:0.95rem;">📅 ${r.monthLabel} · 信号日历</strong>
                <span style="font-size:0.75rem;color:var(--ink-muted)">点击带圆点日期筛选</span>
              </div>
              <div class="cal-weekdays">
                ${weekdays.map(w => `<span>${w}</span>`).join("")}
              </div>
              <div class="cal-days">${dayCells}</div>
              <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--border-subtle);font-size:0.75rem;color:var(--ink-muted);">
                <span style="display:inline-flex;align-items:center;gap:5px;"><i class="cal-dot reset"></i>已重置</span>
                <span style="display:inline-flex;align-items:center;gap:5px;"><i class="cal-dot card"></i>Banked 重置卡</span>
                <span style="display:inline-flex;align-items:center;gap:5px;"><i class="cal-dot signal"></i>扩容/预告信号</span>
              </div>
            </div>

            <div class="feed-box">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:9px;">
                  <div style="width:32px;height:32px;border-radius:50%;background:var(--ink-primary);color:var(--bg-canvas);display:grid;place-items:center;font-weight:700;font-size:0.8rem;">T</div>
                  <div>
                    <div style="font-weight:700;font-size:0.9rem;">Tibo 实时动态流</div>
                    <div class="mono" style="font-size:0.72rem;color:var(--ink-muted)">@thsottiaux · Codex Lead</div>
                  </div>
                </div>
                <div class="filter-pills">
                  ${[
                    { id: "all", label: "全部" },
                    { id: "reset", label: "已重置" },
                    { id: "card", label: "重置卡" },
                    { id: "signal", label: "信号预告" }
                  ].map(f => `
                    <button type="button" class="dock-chip ${state.radarFilter === f.id && state.radarSelectedDay === null ? 'active' : ''}" data-radar-filter="${f.id}">${f.label}</button>
                  `).join("")}
                </div>
              </div>

              ${dayBanner}

              <div class="feed-list">
                ${filteredFeed.length ? filteredFeed.map(item => `
                  <div class="feed-item">
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                      <span class="tag ${item.kind === 'reset' ? 'tag-emerald' : item.kind === 'card' ? 'tag-gold' : 'tag-neutral'}">${item.kindLabel}</span>
                      <span class="mono" style="font-size:0.74rem;color:var(--ink-muted)">${item.time}</span>
                    </div>
                    <p style="font-size:0.86rem;line-height:1.58;color:var(--ink-primary);">
                      ${state.radarLang === "zh" ? item.zh : item.en}
                    </p>
                  </div>
                `).join("") : `
                  <div style="text-align:center;padding:38px 16px;color:var(--ink-muted);font-size:0.85rem;">
                    该日期暂无采集到的重置信号记录，点击「查看全月」恢复完整时间流。
                  </div>
                `}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderHomeView() {
    const filteredProducts = state.homeCategory === "all"
      ? DATA.products
      : DATA.products.filter(p => p.category === state.homeCategory);

    return `
      <div class="view-stage container">
        <!-- Hero Section: Unified Editorial Digital Voucher Showcase -->
        <section class="hero-grid">
          <div class="hero-editorial">
            <div>
              <div class="hero-meta-line">
                <span class="live-dot"></span>
                <span>D&J STUDIO · INSTANT DIGITAL FULFILLMENT</span>
              </div>
              <h1 class="hero-h1">面向开发者的 AI 订阅卡密与算力自动交付台</h1>
              <p class="hero-lead">
                精选 ChatGPT Plus 菲区首期半价 CDK、Muse 十亿词元算力包、Claude Pro 原生订阅与直连 API 令牌。支持资格免费预检、付款即刻出码与 Tibo 重置雷达实时监控。
              </p>
              <div class="hero-cta-row">
                <button type="button" class="btn btn-primary btn-lg" id="hero-explore-btn" data-nav="products">
                  <span>浏览全部资源</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
                </button>
                <button type="button" class="btn btn-secondary btn-lg" id="hero-precheck-btn">
                  <span>🔍 Plus 半价资格 5 秒预检</span>
                </button>
                <button type="button" class="btn btn-ghost btn-lg" data-nav="guest-orders">
                  <span>游客快速查单</span>
                </button>
              </div>
            </div>

            <div class="hero-metrics">
              ${DATA.brand.metrics.map(m => `
                <div>
                  <div class="hero-metric-val tabular">${m.value}</div>
                  <div class="hero-metric-label">${m.label}</div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="hero-showcase-deck">
            <div class="deck-header">
              <span class="mono">FEATURED VOUCHERS · 热销凭证</span>
              <span>点击卡面直达详情 →</span>
            </div>
            <div class="voucher-stack">
              <div data-open-product="gpt-plus" style="cursor:pointer;">
                ${renderPassArtwork(DATA.products[0], true)}
              </div>
              <div data-open-product="muse-1b" style="cursor:pointer;">
                ${renderPassArtwork(DATA.products[1], true)}
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-top:14px;font-size:0.78rem;color:var(--ink-secondary);">
              <span>⚡ 支持支付宝 / 微信 / USDT 零手续费结算</span>
              <button type="button" style="font-weight:700;color:var(--accent);" id="open-audit-btn">查看 UI 改版对比 →</button>
            </div>
          </div>
        </section>

        <!-- 3-Step Fulfillment Strip -->
        <section class="guide-strip">
          <div class="guide-top">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="tag tag-emerald">01 · 购买与兑换流转说明</span>
              <strong style="font-size:0.95rem;">三步完成自助核验与卡密交付</strong>
            </div>
            <span style="font-size:0.8rem;color:var(--ink-muted)">C/B 端同价透明结算 · 遇到问题凭订单号 15 分钟内响应</span>
          </div>
          <div class="guide-steps">
            <div class="guide-step-item">
              <span class="step-num">01</span>
              <div>
                <strong style="font-size:0.88rem;display:block;margin-bottom:2px;">核验资格与选规下单</strong>
                <p style="font-size:0.8rem;color:var(--ink-muted);">半价商品先通过预检台确认命中 50% 优惠；标准直充与成品号可直接锁单。</p>
              </div>
            </div>
            <div class="guide-step-item">
              <span class="step-num">02</span>
              <div>
                <strong style="font-size:0.88rem;display:block;margin-bottom:2px;">自动秒发或专人代充</strong>
                <p style="font-size:0.8rem;color:var(--ink-muted);">自动发卡商品付款后 5 秒内弹出 CDK 票据；人工商品实时推送核验进度至邮箱。</p>
              </div>
            </div>
            <div class="guide-step-item">
              <span class="step-num">03</span>
              <div>
                <strong style="font-size:0.88rem;display:block;margin-bottom:2px;">自助兑换与售后质保</strong>
                <p style="font-size:0.8rem;color:var(--ink-muted);">打开订单内专属兑换台填入 CDK 完成开通，订阅期内享清晰合规质保。</p>
              </div>
            </div>
          </div>
          <div class="guide-notice-bar">
            <span>⚠️ 温馨提示：菲区半价 CDK 仅限 ChatGPT Free 或已到期账号使用；原订阅尚未到期请选购「Team 独立席位」或「成品号」。</span>
            <button type="button" style="font-weight:700;text-decoration:underline;" id="guide-precheck-link">立即免费预检账号 →</button>
          </div>
        </section>

        <!-- Curated Resource Hub -->
        <section class="section-block">
          <div class="section-head">
            <div>
              <span class="section-index">02 / CURATED DIGITAL RESOURCES</span>
              <h2 class="section-title">精选资源大厅</h2>
            </div>
            <div class="filter-pills">
              ${DATA.categories.map(c => `
                <button type="button" class="pill-btn ${state.homeCategory === c.id ? 'active' : ''}" data-home-cat="${c.id}">
                  <span>${c.name}</span>
                  <span class="mono" style="opacity:0.68;font-size:0.74rem;">${c.count}</span>
                </button>
              `).join("")}
            </div>
          </div>
          <div class="product-grid">
            ${filteredProducts.map((p, idx) => renderProductCard(p, idx)).join("")}
          </div>
        </section>

        <!-- Tibo Reset Radar -->
        ${renderRadarSection()}

        <!-- Balanced 3-Column Editorial Updates & Notices (Fixes 600px dead whitespace!) -->
        <section class="section-block" style="margin-bottom:0;">
          <div class="section-head">
            <div>
              <span class="section-index">04 / UPDATES & OPERATIONAL NOTICES</span>
              <h2 class="section-title">最新动态与必读指南</h2>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="blog">查看全部专栏 →</button>
          </div>
          <div class="product-grid">
            ${DATA.posts.map((post, idx) => `
              <article class="surface-card stagger" style="--i:${idx};display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;" data-open-post="${post.slug}">
                <div>
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
                    <span class="tag tag-neutral">${post.category}</span>
                    <span class="mono" style="font-size:0.75rem;color:var(--ink-muted)">${post.date}</span>
                  </div>
                  <h3 style="font-size:1.02rem;font-weight:700;line-height:1.4;margin-bottom:8px;">${post.title}</h3>
                  <p style="font-size:0.84rem;color:var(--ink-muted);line-height:1.6;">${post.summary}</p>
                </div>
                <div style="margin-top:18px;padding-top:12px;border-top:1px solid var(--border-subtle);display:flex;justify-content:space-between;font-size:0.82rem;font-weight:600;color:var(--accent);">
                  <span>阅读全文</span>
                  <span>${post.readTime} →</span>
                </div>
              </article>
            `).join("")}
          </div>
        </section>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     2. PRODUCTS CATALOG VIEW (/products)
     ------------------------------------------------------------------------ */
  function renderProductsView() {
    let list = DATA.products.filter(p => {
      if (state.catalogCategory !== "all" && p.category !== state.catalogCategory) return false;
      if (state.catalogDelivery !== "all" && p.deliveryType !== state.catalogDelivery) return false;
      if (state.catalogSearch.trim()) {
        const q = state.catalogSearch.toLowerCase();
        return p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q);
      }
      return true;
    });
    if (state.catalogSort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (state.catalogSort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);

    return `
      <div class="view-stage container">
        <div style="margin-bottom:26px;">
          <span class="section-index">STOREFRONT / RESOURCE HUB</span>
          <h1 class="section-title" style="font-size:2rem;">资源大厅</h1>
          <p class="section-desc">实时库存同步 · 支持按交付方式、业务生态与预算区间快速筛选</p>
        </div>

        <div class="catalog-layout">
          <aside class="sidebar-panel">
            <div style="margin-bottom:20px;">
              <label style="font-size:0.78rem;font-weight:700;color:var(--ink-muted);display:block;margin-bottom:8px;">关键词检索</label>
              <input id="catalog-search-input" class="input-field" type="search" placeholder="搜索 Plus / Muse / API..." value="${state.catalogSearch}" />
            </div>

            <div style="margin-bottom:20px;">
              <div style="font-size:0.78rem;font-weight:700;color:var(--ink-muted);margin-bottom:8px;">商品分类</div>
              <div class="side-nav-list">
                ${DATA.categories.map(c => `
                  <button type="button" class="side-nav-btn ${state.catalogCategory === c.id ? 'active' : ''}" data-cat-filter="${c.id}">
                    <span>${c.name}</span>
                    <span class="mono" style="font-size:0.75rem;opacity:0.75">${c.count}</span>
                  </button>
                `).join("")}
              </div>
            </div>

            <div style="margin-bottom:20px;">
              <div style="font-size:0.78rem;font-weight:700;color:var(--ink-muted);margin-bottom:8px;">交付模式</div>
              <div class="side-nav-list">
                <button type="button" class="side-nav-btn ${state.catalogDelivery === 'all' ? 'active' : ''}" data-deliv-filter="all"><span>全部方式</span></button>
                <button type="button" class="side-nav-btn ${state.catalogDelivery === 'auto' ? 'active' : ''}" data-deliv-filter="auto"><span>⚡ 自动秒发卡密</span></button>
                <button type="button" class="side-nav-btn ${state.catalogDelivery === 'manual' ? 'active' : ''}" data-deliv-filter="manual"><span>🛡️ 人工核验代充</span></button>
              </div>
            </div>

            <div>
              <label style="font-size:0.78rem;font-weight:700;color:var(--ink-muted);display:block;margin-bottom:8px;">价格排序</label>
              <select id="catalog-sort-select" class="input-field">
                <option value="featured" ${state.catalogSort === 'featured' ? 'selected' : ''}>默认精选推荐</option>
                <option value="price-asc" ${state.catalogSort === 'price-asc' ? 'selected' : ''}>价格从低到高</option>
                <option value="price-desc" ${state.catalogSort === 'price-desc' ? 'selected' : ''}>价格从高到低</option>
              </select>
            </div>
          </aside>

          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
              <span style="font-size:0.86rem;color:var(--ink-muted)">共找到 <strong style="color:var(--ink-primary)">${list.length}</strong> 款在售数字商品</span>
              ${state.catalogCategory !== "all" || state.catalogDelivery !== "all" || state.catalogSearch
                ? `<button type="button" class="btn btn-ghost btn-sm" id="catalog-reset-btn">重置筛选条件</button>`
                : ""}
            </div>
            ${list.length ? `
              <div class="product-grid" style="grid-template-columns:repeat(auto-fill,minmax(275px,1fr));">
                ${list.map((p, idx) => renderProductCard(p, idx)).join("")}
              </div>
            ` : `
              <div class="surface-card" style="text-align:center;padding:56px 24px;">
                <p style="font-size:1rem;font-weight:700;margin-bottom:8px;">未找到匹配筛选条件的商品</p>
                <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:18px;">尝试清空搜索词或切换回「全部资源」查看完整货架</p>
                <button type="button" class="btn btn-primary btn-sm" id="catalog-empty-reset">恢复全部商品</button>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     3. PRODUCT DETAIL VIEW (/products/:slug)
     ------------------------------------------------------------------------ */
  function renderProductDetailView() {
    const prod = getProduct(state.selectedProductSlug);
    const sku = prod.skus[state.selectedSkuIndex] || prod.skus[0];

    return `
      <div class="view-stage container">
        <div style="display:flex;align-items:center;gap:8px;font-size:0.83rem;color:var(--ink-muted);margin-bottom:22px;">
          <button type="button" data-nav="home" style="color:var(--ink-muted)">首页</button>
          <span>/</span>
          <button type="button" data-nav="products" style="color:var(--ink-muted)">资源大厅</button>
          <span>/</span>
          <span style="color:var(--ink-primary);font-weight:600;">${prod.shortTitle}</span>
        </div>

        <div class="detail-grid">
          <!-- Left: Tactile Pass Preview + SLA Specs -->
          <div>
            <div style="padding:26px;border-radius:var(--radius-xl);background:var(--bg-surface);border:1px solid var(--border-subtle);box-shadow:var(--shadow-sm);">
              <div style="transform:scale(1);margin-bottom:20px;">
                <div class="pass-artwork ${prod.foilClass} foil-tilt" style="min-height:240px;padding:28px;">
                  <div class="pass-top">
                    <span>${prod.serialPrefix} · AUTHENTICATED</span>
                    <span class="pass-chip"></span>
                  </div>
                  <div class="pass-mid">
                    <div class="pass-region">${prod.regionBadge}</div>
                    <div class="pass-name" style="font-size:1.45rem;margin-top:6px;">${prod.title}</div>
                  </div>
                  <div class="pass-bottom">
                    <span>SLA: ${prod.sla}</span>
                    <span>D&J STUDIO VERIFIED</span>
                  </div>
                </div>
              </div>

              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;">
                <div style="padding:12px 14px;border-radius:10px;background:var(--bg-subtle);">
                  <div style="font-size:0.74rem;color:var(--ink-muted)">交付标准</div>
                  <div style="font-size:0.86rem;font-weight:700;margin-top:2px;">${prod.deliveryLabel}</div>
                </div>
                <div style="padding:12px 14px;border-radius:10px;background:var(--bg-subtle);">
                  <div style="font-size:0.74rem;color:var(--ink-muted)">履约时效</div>
                  <div style="font-size:0.86rem;font-weight:700;margin-top:2px;">${prod.sla}</div>
                </div>
              </div>

              ${prod.slug === "gpt-plus" ? `
                <div style="margin-top:14px;padding:13px 16px;border-radius:12px;background:var(--accent-soft);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                  <span style="font-size:0.82rem;color:var(--accent);font-weight:600;">不确定账号是否享有 50% 首月半价资格？</span>
                  <button type="button" class="btn btn-primary btn-sm" id="detail-precheck-btn">免费预检账号</button>
                </div>
              ` : ""}
            </div>
          </div>

          <!-- Right: SKU Configuration & Purchase Panel -->
          <div class="surface-card" style="padding:30px;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <span class="tag tag-emerald">${prod.categoryLabel}</span>
              <span class="tag ${sku.stock <= 5 ? 'tag-gold' : 'tag-neutral'}">当前规格余量 ${sku.stock} 件</span>
              ${prod.guestAllowed ? `<span class="tag tag-neutral">支持游客免登录下单</span>` : `<span class="tag tag-gold">需会员登录下单</span>`}
            </div>

            <h1 style="font-size:1.55rem;font-weight:800;letter-spacing:-0.025em;line-height:1.28;margin-bottom:10px;">${prod.title}</h1>
            <p style="font-size:0.9rem;color:var(--ink-secondary);margin-bottom:22px;">${prod.summary}</p>

            <div style="padding:16px 20px;border-radius:var(--radius-md);background:var(--bg-subtle);display:flex;align-items:baseline;justify-content:space-between;margin-bottom:22px;flex-wrap:wrap;gap:10px;">
              <div>
                <span style="font-size:0.76rem;color:var(--ink-muted);display:block;">当前选定规格单价</span>
                <span class="mono tabular" style="font-size:1.85rem;font-weight:800;color:var(--ink-primary);">${formatPrice(sku.price)}</span>
                <span class="mono" style="font-size:0.85rem;color:var(--ink-muted);"> ${prod.currency}</span>
                <span class="price-orig">¥${formatPrice(prod.origPrice)}</span>
              </div>
              <span style="font-size:0.78rem;color:var(--accent);font-weight:600;">✓ C/B 同价 · 无隐藏溢价</span>
            </div>

            <div style="font-size:0.82rem;font-weight:700;margin-bottom:6px;">选择交付规格</div>
            <div class="sku-grid">
              ${prod.skus.map((s, idx) => `
                <button type="button" class="sku-option ${idx === state.selectedSkuIndex ? 'active' : ''}" data-select-sku="${idx}">
                  <div style="font-weight:700;font-size:0.86rem;margin-bottom:3px;">${s.name}</div>
                  <div style="font-size:0.76rem;color:var(--ink-muted);margin-bottom:6px;">${s.desc}</div>
                  <div style="display:flex;justify-content:space-between;font-size:0.78rem;" class="mono">
                    <strong>¥${formatPrice(s.price)}</strong>
                    <span style="color:var(--ink-muted)">剩 ${s.stock} 件</span>
                  </div>
                </button>
              `).join("")}
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:24px;flex-wrap:wrap;">
              <div>
                <div style="font-size:0.82rem;font-weight:700;margin-bottom:6px;">购买数量</div>
                <div class="qty-stepper">
                  <button type="button" id="detail-qty-minus" aria-label="减少数量">−</button>
                  <span>${state.detailQty}</span>
                  <button type="button" id="detail-qty-plus" aria-label="增加数量">+</button>
                </div>
              </div>
              <div style="text-align:right;">
                <div style="font-size:0.76rem;color:var(--ink-muted)">预计小计</div>
                <div class="mono" style="font-size:1.2rem;font-weight:700;">¥${formatPrice(sku.price * state.detailQty)}</div>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:1.25fr 0.75fr;gap:12px;">
              <button type="button" class="btn btn-primary btn-lg" id="detail-buy-now">
                <span>⚡ 立即购买并锁单</span>
              </button>
              <button type="button" class="btn btn-secondary btn-lg" id="detail-add-cart">
                <span>加入购物车</span>
              </button>
            </div>

            <div style="margin-top:16px;padding:12px 14px;border-radius:10px;background:var(--bg-subtle);font-size:0.8rem;color:var(--ink-secondary);">
              ${prod.deliveryType === "auto"
                ? "⚡ 本规格已接入 24h 自动发卡池，支付回调确认后秒级弹出卡密凭证。"
                : "🛡️ 本规格由人工专员为您一对一核验处理，处理进度与结果实时同步至订单页与邮箱。"}
            </div>
          </div>
        </div>

        <!-- Bottom Detail Steps & Policy Tabs -->
        <div class="surface-card">
          <div style="display:flex;gap:8px;border-bottom:1px solid var(--border-subtle);padding-bottom:14px;margin-bottom:22px;flex-wrap:wrap;">
            <button type="button" class="pill-btn ${state.detailTab === 'guide' ? 'active' : ''}" data-detail-tab="guide">使用流程与说明</button>
            <button type="button" class="pill-btn ${state.detailTab === 'faq' ? 'active' : ''}" data-detail-tab="faq">常见问题解答</button>
            <button type="button" class="pill-btn ${state.detailTab === 'policy' ? 'active' : ''}" data-detail-tab="policy">风控与售后规则</button>
          </div>

          ${state.detailTab === "guide" ? `
            <div class="guide-steps">
              ${prod.steps.map((st, i) => `
                <div class="guide-step-item">
                  <span class="step-num">0${i + 1}</span>
                  <div>
                    <strong style="font-size:0.92rem;display:block;margin-bottom:4px;">${st.title}</strong>
                    <p style="font-size:0.84rem;color:var(--ink-secondary);line-height:1.6;">${st.text}</p>
                  </div>
                </div>
              `).join("")}
            </div>
          ` : state.detailTab === "faq" ? `
            <div style="display:grid;gap:14px;">
              <div style="padding:14px 16px;border-radius:10px;background:var(--bg-subtle);">
                <strong>Q：游客下单忘记保存卡密怎么办？</strong>
                <p style="font-size:0.85rem;color:var(--ink-secondary);margin-top:4px;">点击顶部导航「游客查单」，输入下单时填写的邮箱与查单密码即可随时找回历史 CDK 卡密。</p>
              </div>
              <div style="padding:14px 16px;border-radius:10px;background:var(--bg-subtle);">
                <strong>Q：支持批量采购或 API 对接吗？</strong>
                <p style="font-size:0.85rem;color:var(--ink-secondary);margin-top:4px;">支持！前往「分销后台」申请成为合作伙伴即可享受 88 折拿货价与独立域名小店部署。</p>
              </div>
            </div>
          ` : `
            <div style="font-size:0.88rem;color:var(--ink-secondary);line-height:1.75;">
              <p>• 为防范恶意套现与资金中转风险，本站支付宝通道不支持主观无理由退款（未交付或卡密异常除外）。</p>
              <p>• 数字卡密一经展示/核销即视为完成交付；如遇官方通道波动导致代充失败，全额原路退回。</p>
            </div>
          `}
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     4. CART VIEW (/cart)
     ------------------------------------------------------------------------ */
  function renderCartView() {
    const totals = getCartTotals();

    return `
      <div class="view-stage container">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
          <div>
            <span class="section-index">SHOPPING BAG / STEP 01</span>
            <h1 class="section-title" style="font-size:1.9rem;">购物车</h1>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="toggle-empty-cart-preview">
            ${state.cartForceEmptyPreview ? "↺ 恢复有商品演示状态" : "👀 预览「空购物车」引导设计"}
          </button>
        </div>

        <div class="checkout-steps">
          <div class="step-pill active"><span class="dot">1</span><span>确认购物车</span></div>
          <div class="step-line"></div>
          <div class="step-pill"><span class="dot">2</span><span>填写信息与结算</span></div>
          <div class="step-line"></div>
          <div class="step-pill"><span class="dot">3</span><span>扫码支付并提取卡密</span></div>
        </div>

        ${totals.items.length ? `
          <div class="detail-grid" style="grid-template-columns:1.35fr 0.65fr;">
            <div class="surface-card" style="display:flex;flex-direction:column;gap:16px;">
              ${totals.items.map(it => `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding-bottom:16px;border-bottom:1px solid var(--border-subtle);flex-wrap:wrap;">
                  <div style="display:flex;align-items:center;gap:14px;">
                    <div class="${it.prod.foilClass}" style="width:68px;height:48px;border-radius:10px;display:grid;place-items:center;color:#fff;font-family:var(--font-mono);font-size:0.7rem;font-weight:700;flex-shrink:0;">CDK</div>
                    <div>
                      <strong style="font-size:0.95rem;display:block;cursor:pointer;" data-open-product="${it.prod.slug}">${it.prod.title}</strong>
                      <span style="font-size:0.8rem;color:var(--ink-muted)">规格：${it.sku.name}</span>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:16px;">
                    <div class="qty-stepper" style="height:34px;">
                      <button type="button" data-cart-dec="${it.idx}">−</button>
                      <span>${it.qty}</span>
                      <button type="button" data-cart-inc="${it.idx}">+</button>
                    </div>
                    <strong class="mono" style="min-width:88px;text-align:right;">¥${formatPrice(it.lineTotal)}</strong>
                    <button type="button" style="color:var(--ink-muted);font-size:0.82rem;" data-cart-del="${it.idx}">移除</button>
                  </div>
                </div>
              `).join("")}
            </div>

            <div class="surface-card">
              <h3 style="font-size:1.05rem;font-weight:700;margin-bottom:16px;">结算摘要</h3>
              <div style="display:grid;gap:10px;font-size:0.88rem;padding-bottom:16px;border-bottom:1px solid var(--border-subtle);">
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--ink-muted)">商品件数</span><span class="mono">${totals.count} 件</span></div>
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--ink-muted)">商品总计</span><span class="mono">¥${formatPrice(totals.subtotal)}</span></div>
                <div style="display:flex;justify-content:space-between;"><span style="color:var(--ink-muted)">平台服务费</span><span class="mono" style="color:var(--accent)">¥0.00</span></div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:baseline;margin:18px 0 22px;">
                <span style="font-weight:700;">应付总额</span>
                <span class="mono" style="font-size:1.45rem;font-weight:800;">¥${formatPrice(totals.total)}</span>
              </div>
              <button type="button" class="btn btn-primary btn-lg" style="width:100%;" data-nav="checkout">
                前往订单结算 →
              </button>
            </div>
          </div>
        ` : `
          <!-- Redesigned Rich Empty State (No More Dead Blank Box!) -->
          <div class="surface-card" style="text-align:center;padding:48px 24px;margin-bottom:32px;">
            <div style="width:54px;height:54px;border-radius:16px;background:var(--bg-subtle);margin:0 auto 14px;display:grid;place-items:center;font-size:1.4rem;">🛍️</div>
            <h2 style="font-size:1.2rem;font-weight:700;margin-bottom:6px;">您的购物车暂时为空</h2>
            <p style="font-size:0.88rem;color:var(--ink-muted);max-width:42ch;margin:0 auto 20px;">
              改版后的空状态不再是一片死白，而是直接呈现热销现货推荐与快速恢复入口，大幅降低跳出率。
            </p>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" data-nav="products">去逛资源大厅</button>
              <button type="button" class="btn btn-secondary" id="restore-demo-cart-btn">一键填入演示商品</button>
            </div>
          </div>
          <h3 style="font-size:1.05rem;font-weight:700;margin-bottom:14px;">为您推荐的热销现货凭证</h3>
          <div class="product-grid">
            ${DATA.products.slice(0, 3).map((p, idx) => renderProductCard(p, idx)).join("")}
          </div>
        `}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     5. CHECKOUT VIEW (/checkout)
     ------------------------------------------------------------------------ */
  function renderCheckoutView() {
    state.cartForceEmptyPreview = false;
    if (!state.cart.length) {
      state.cart.push({ slug: "gpt-plus", skuIndex: 0, qty: 1 });
    }
    const totals = getCartTotals();

    const channels = [
      { id: "alipay", name: "支付宝当面付", desc: "官方直连回调 · 0 手续费秒确认", badge: "推荐" },
      { id: "usdt", name: "USDT-TRC20 链上支付", desc: "自动汇率折算 · 1 区块极速放行", badge: "免实名" },
      { id: "wechat", name: "微信扫码支付", desc: "支持手机端长按识别", badge: "" },
      { id: "wallet", name: "站内钱包余额抵扣", desc: "当前演示余额 ¥386.50", badge: "秒级" }
    ];

    return `
      <div class="view-stage container">
        <span class="section-index">CHECKOUT / STEP 02</span>
        <h1 class="section-title" style="font-size:1.9rem;margin-bottom:18px;">订单结算</h1>

        <div class="checkout-steps">
          <div class="step-pill done"><span class="dot">✓</span><span>确认购物车</span></div>
          <div class="step-line"></div>
          <div class="step-pill active"><span class="dot">2</span><span>填写信息与结算</span></div>
          <div class="step-line"></div>
          <div class="step-pill"><span class="dot">3</span><span>扫码支付并提取卡密</span></div>
        </div>

        <div class="detail-grid" style="grid-template-columns:1.3fr 0.7fr;">
          <div style="display:flex;flex-direction:column;gap:20px;">
            <!-- Buyer Identity -->
            <div class="surface-card">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
                <h3 style="font-size:1.02rem;font-weight:700;">1. 接收凭证与查单信息</h3>
                <div style="display:inline-flex;padding:3px;border-radius:99px;background:var(--bg-subtle);">
                  <button type="button" class="dock-chip ${state.checkoutMode === 'guest' ? 'active' : ''}" data-chk-mode="guest">游客免登录购买</button>
                  <button type="button" class="dock-chip ${state.checkoutMode === 'member' ? 'active' : ''}" data-chk-mode="member">会员余额购买</button>
                </div>
              </div>

              ${state.checkoutMode === "guest" ? `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">
                  <div>
                    <label style="font-size:0.8rem;font-weight:600;display:block;margin-bottom:6px;">接收卡密邮箱 *</label>
                    <input class="input-field" type="email" value="buyer.demo@gmail.com" />
                  </div>
                  <div>
                    <label style="font-size:0.8rem;font-weight:600;display:block;margin-bottom:6px;">设置查单密码（用于日后提取）*</label>
                    <input class="input-field" type="text" value="NC2026pass" />
                  </div>
                </div>
                <p style="font-size:0.78rem;color:var(--ink-muted);margin-top:10px;">
                  ✓ 付款成功后除网页直接弹出卡密外，系统还将同步发送一份加密备份至该邮箱。
                </p>
              ` : `
                <div style="padding:14px 16px;border-radius:12px;background:var(--accent-soft);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                  <div>
                    <strong style="font-size:0.9rem;">当前登录演示会员：lin.dev@proton.me</strong>
                    <div style="font-size:0.78rem;color:var(--ink-secondary)">订单将自动归档至「个人中心 → 我的订单」，无需记忆查单密码</div>
                  </div>
                  <span class="tag tag-emerald">可用余额 ¥386.50</span>
                </div>
              `}
            </div>

            <!-- Payment Channel -->
            <div class="surface-card">
              <h3 style="font-size:1.02rem;font-weight:700;margin-bottom:14px;">2. 选择支付网关（修复原站“暂无可用支付方式”断流体验）</h3>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
                ${channels.map(ch => `
                  <button type="button" class="sku-option ${state.checkoutChannel === ch.id ? 'active' : ''}" data-chk-channel="${ch.id}">
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
                      <strong style="font-size:0.88rem;">${ch.name}</strong>
                      ${ch.badge ? `<span class="tag tag-emerald">${ch.badge}</span>` : ""}
                    </div>
                    <div style="font-size:0.76rem;color:var(--ink-muted)">${ch.desc}</div>
                  </button>
                `).join("")}
              </div>
            </div>

            <!-- Coupon -->
            <div class="surface-card">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
                <h3 style="font-size:1.02rem;font-weight:700;">3. 优惠码核销</h3>
                <button type="button" style="font-size:0.78rem;color:var(--accent);font-weight:600;" id="fill-demo-coupon">填入演示优惠码 NODE95（立减 ¥6.00）</button>
              </div>
              <div style="display:flex;gap:10px;">
                <input id="coupon-code-input" class="input-field" placeholder="输入优惠券代码（可选）" value="${state.couponApplied ? 'NODE95' : state.couponInput}" />
                <button type="button" class="btn btn-secondary" id="apply-coupon-btn">${state.couponApplied ? "已核销 ✓" : "使用优惠券"}</button>
              </div>
            </div>
          </div>

          <!-- Right Sticky Summary -->
          <div class="surface-card" style="position:sticky;top:92px;">
            <h3 style="font-size:1.05rem;font-weight:700;margin-bottom:14px;">订单清单</h3>
            <div style="display:grid;gap:12px;padding-bottom:16px;border-bottom:1px solid var(--border-subtle);margin-bottom:16px;">
              ${totals.items.map(it => `
                <div style="display:flex;justify-content:space-between;gap:10px;font-size:0.84rem;">
                  <div>
                    <div style="font-weight:600;">${it.prod.shortTitle} × ${it.qty}</div>
                    <div style="font-size:0.75rem;color:var(--ink-muted)">${it.sku.name}</div>
                  </div>
                  <strong class="mono">¥${formatPrice(it.lineTotal)}</strong>
                </div>
              `).join("")}
            </div>

            <div style="display:grid;gap:8px;font-size:0.85rem;padding-bottom:14px;border-bottom:1px solid var(--border-subtle);">
              <div style="display:flex;justify-content:space-between;"><span style="color:var(--ink-muted)">原始小计</span><span class="mono">¥${formatPrice(totals.subtotal)}</span></div>
              <div style="display:flex;justify-content:space-between;"><span style="color:var(--ink-muted)">优惠券抵扣</span><span class="mono" style="color:var(--accent)">−¥${formatPrice(totals.discount)}</span></div>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:baseline;margin:16px 0 20px;">
              <span style="font-weight:700;">实付金额</span>
              <span class="mono" style="font-size:1.55rem;font-weight:800;color:var(--accent);">¥${formatPrice(totals.total)}</span>
            </div>

            <button type="button" class="btn btn-primary btn-lg" style="width:100%;" id="submit-order-btn">
              提交订单并拉起收银台 →
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     6. PAYMENT & FULFILLMENT TICKET VIEW (/pay & /orders/:no)
     ------------------------------------------------------------------------ */
  function renderPaymentView() {
    const totals = getCartTotals();
    const mins = String(Math.floor(state.paySecondsLeft / 60)).padStart(2, "0");
    const secs = String(state.paySecondsLeft % 60).padStart(2, "0");

    if (!state.paymentDone) {
      return `
        <div class="view-stage container" style="max-width:860px;">
          <div class="checkout-steps">
            <div class="step-pill done"><span class="dot">✓</span><span>确认购物车</span></div>
            <div class="step-line"></div>
            <div class="step-pill done"><span class="dot">✓</span><span>填写信息与结算</span></div>
            <div class="step-line"></div>
            <div class="step-pill active"><span class="dot">3</span><span>扫码支付并提取卡密</span></div>
          </div>

          <div class="surface-card" style="padding:34px;">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding-bottom:20px;border-bottom:1px solid var(--border-subtle);margin-bottom:26px;">
              <div>
                <span class="mono" style="font-size:0.76rem;color:var(--ink-muted)">ORDER NO · NC20261128190844</span>
                <h1 style="font-size:1.45rem;font-weight:800;margin-top:3px;">等待扫码完成支付</h1>
              </div>
              <div class="tag tag-gold" style="font-size:0.84rem;padding:6px 13px;">
                ⏱ 库存锁定倒计时 <strong class="mono">${mins}:${secs}</strong>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:220px 1fr;gap:32px;align-items:center;" class="detail-grid">
              <!-- Styled Crisp QR Box with Subtle Scan Line -->
              <div style="position:relative;width:210px;height:210px;margin:0 auto;padding:16px;border-radius:18px;background:#FFFFFF;border:1px solid var(--border-default);box-shadow:var(--shadow-sm);overflow:hidden;">
                <svg viewBox="0 0 120 120" width="100%" height="100%" fill="#131B17">
                  <rect x="6" y="6" width="32" height="32" rx="4" fill="none" stroke="#131B17" stroke-width="6"/>
                  <rect x="15" y="15" width="14" height="14" rx="2"/>
                  <rect x="82" y="6" width="32" height="32" rx="4" fill="none" stroke="#131B17" stroke-width="6"/>
                  <rect x="91" y="15" width="14" height="14" rx="2"/>
                  <rect x="6" y="82" width="32" height="32" rx="4" fill="none" stroke="#131B17" stroke-width="6"/>
                  <rect x="15" y="91" width="14" height="14" rx="2"/>
                  <rect x="48" y="10" width="8" height="8"/><rect x="62" y="10" width="8" height="18"/>
                  <rect x="48" y="26" width="8" height="14"/><rect x="46" y="48" width="24" height="8"/>
                  <rect x="12" y="48" width="22" height="8"/><rect x="12" y="64" width="10" height="8"/>
                  <rect x="32" y="62" width="18" height="10"/><rect x="58" y="62" width="12" height="22"/>
                  <rect x="78" y="48" width="14" height="8"/><rect x="98" y="48" width="14" height="18"/>
                  <rect x="78" y="66" width="14" height="14"/><rect x="48" y="92" width="16" height="18"/>
                  <rect x="72" y="88" width="20" height="10"/><rect x="98" y="84" width="14" height="26"/>
                </svg>
                <div style="position:absolute;left:12px;right:12px;height:2px;background:var(--accent);box-shadow:0 0 10px var(--accent);animation:scanLine 2.8s ease-in-out infinite;"></div>
              </div>

              <div>
                <div style="font-size:0.82rem;color:var(--ink-muted)">应付实收金额</div>
                <div class="mono" style="font-size:2.1rem;font-weight:800;color:var(--ink-primary);margin:4px 0 14px;">
                  ¥${formatPrice(totals.total || 140)} <span style="font-size:0.86rem;font-weight:600;color:var(--ink-muted)">CNY</span>
                </div>
                <p style="font-size:0.88rem;color:var(--ink-secondary);margin-bottom:20px;line-height:1.6;">
                  请使用支付宝 / 对应钱包扫描左侧二维码。支付回调确认后页面将<strong>自动跳转至拟物齿孔发卡票据</strong>，无需手动刷新。
                </p>
                <div style="display:flex;gap:12px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-primary btn-lg" id="simulate-pay-success-btn">
                    ⚡ 演示交互：模拟买家付款成功
                  </button>
                  <button type="button" class="btn btn-secondary btn-lg" data-nav="checkout">返回修改支付方式</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // Payment Fulfilled -> Perforated CDK Ticket with Blur Dissolve!
    return `
      <div class="view-stage container" style="max-width:860px;">
        <div class="cdk-ticket">
          <div class="cdk-ticket-head">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:42px;height:42px;border-radius:50%;background:var(--accent);color:var(--ink-on-accent);display:grid;place-items:center;font-size:1.15rem;font-weight:700;">✓</div>
              <div>
                <div style="font-size:1.18rem;font-weight:800;">支付成功 · 卡密凭证已签发</div>
                <div class="mono" style="font-size:0.78rem;color:var(--ink-secondary)">订单号：NC20261128190844 · 备份已发往 buyer.demo@gmail.com</div>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="reset-pay-demo-btn">↺ 重新演示收银扫码</button>
          </div>

          <div class="cdk-ticket-body">
            <div style="font-size:0.82rem;font-weight:700;color:var(--ink-muted);margin-bottom:10px;">
              交付卡密 / CDK 激活凭证（点击涂层溶解揭示，防截屏窥视）
            </div>

            <div class="cdk-code-box">
              <span id="cdk-secret-text" class="cdk-code-secret ${state.cdkRevealed ? 'revealed' : ''}">
                NC-PHP50-9K4M-7X2P-88Q1
              </span>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-secondary btn-sm" id="toggle-cdk-reveal-btn">
                  ${state.cdkRevealed ? "🙈 隐藏卡密" : "👁️ 点击揭示卡密"}
                </button>
                <button type="button" class="btn btn-primary btn-sm" id="copy-cdk-btn">
                  复制 CDK
                </button>
              </div>
            </div>

            <div class="guide-steps" style="margin-top:22px;">
              <div class="guide-step-item">
                <span class="step-num">01</span>
                <div>
                  <strong style="font-size:0.86rem;">复制上方 CDK</strong>
                  <p style="font-size:0.78rem;color:var(--ink-muted)">卡密支持一键复制，请勿泄露给他人。</p>
                </div>
              </div>
              <div class="guide-step-item">
                <span class="step-num">02</span>
                <div>
                  <strong style="font-size:0.86rem;">打开自助核验兑换页</strong>
                  <p style="font-size:0.78rem;color:var(--ink-muted)">粘贴目标账号 Session JSON 核验 50% 首期资格。</p>
                </div>
              </div>
              <div class="guide-step-item">
                <span class="step-num">03</span>
                <div>
                  <strong style="font-size:0.86rem;">3 分钟内到账生效</strong>
                  <p style="font-size:0.78rem;color:var(--ink-muted)">刷新 ChatGPT 左下角即可看到 Plus 标识。</p>
                </div>
              </div>
            </div>

            <div style="margin-top:24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
              <button type="button" class="btn btn-primary" id="open-precheck-from-ticket">前往自助兑换核验台 →</button>
              <button type="button" class="btn btn-ghost" data-nav="guest-orders">在游客查单中查看归档</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     7. GUEST ORDER LOOKUP (/guest/orders)
     ------------------------------------------------------------------------ */
  function renderGuestOrdersView() {
    return `
      <div class="view-stage container">
        <span class="section-index">ORDER RETRIEVAL / GUEST PORTAL</span>
        <h1 class="section-title" style="font-size:1.9rem;">游客订单查询</h1>
        <p class="section-desc" style="margin-bottom:22px;">输入下单时的邮箱与查单密码，随时提取历史 CDK 卡密或查看人工代充实时进度</p>

        <div class="surface-card" style="margin-bottom:26px;">
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:12px;align-items:end;" class="radar-kpi-strip">
            <div>
              <label style="font-size:0.78rem;font-weight:600;display:block;margin-bottom:6px;">下单邮箱</label>
              <input class="input-field" value="${state.guestEmail}" />
            </div>
            <div>
              <label style="font-size:0.78rem;font-weight:600;display:block;margin-bottom:6px;">订单查询密码</label>
              <input class="input-field" type="password" value="NC2026pass" />
            </div>
            <div>
              <label style="font-size:0.78rem;font-weight:600;display:block;margin-bottom:6px;">指定订单号（可选）</label>
              <input class="input-field" placeholder="如 NC20261128..." />
            </div>
            <button type="button" class="btn btn-primary" id="guest-query-btn">查询历史订单</button>
          </div>
        </div>

        <div style="display:grid;gap:16px;">
          ${DATA.guestOrders.map((o, idx) => `
            <div class="surface-card stagger" style="--i:${idx}">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding-bottom:14px;border-bottom:1px solid var(--border-subtle);margin-bottom:14px;">
                <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                  <strong class="mono" style="font-size:0.9rem;">${o.orderNo}</strong>
                  <span style="font-size:0.8rem;color:var(--ink-muted)">${o.createdAt}</span>
                  <span class="tag tag-neutral">${o.channel}</span>
                </div>
                <span class="tag ${o.status === 'fulfilled' ? 'tag-emerald' : 'tag-gold'}">${o.statusLabel}</span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;">
                <div>
                  <div style="font-weight:700;font-size:1rem;">${o.title}</div>
                  <div style="font-size:0.82rem;color:var(--ink-muted);margin-top:2px;">${o.sku}</div>
                </div>
                <strong class="mono" style="font-size:1.12rem;">${o.amount}</strong>
              </div>
              <div style="margin-top:14px;padding:11px 15px;border-radius:10px;background:var(--bg-subtle);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                <span class="mono" style="font-size:0.84rem;">交付卡密 / 进度：<strong>${o.cdk}</strong></span>
                <button type="button" class="btn btn-secondary btn-sm" data-copy-val="${o.cdk}">复制凭证</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     8. BLOG & ARTICLE READER (/blog & /blog/:slug)
     ------------------------------------------------------------------------ */
  function renderBlogView() {
    if (state.activePostSlug) {
      const post = DATA.posts.find(p => p.slug === state.activePostSlug) || DATA.posts[0];
      return `
        <div class="view-stage container" style="max-width:820px;">
          <button type="button" class="btn btn-ghost btn-sm" id="back-to-blog-list" style="margin-bottom:18px;">
            ← 返回专栏列表
          </button>
          <article class="surface-card" style="padding:38px;">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
              <span class="tag tag-emerald">${post.category}</span>
              <span class="mono" style="font-size:0.78rem;color:var(--ink-muted)">${post.date} · ${post.readTime}</span>
            </div>
            <h1 style="font-size:1.85rem;font-weight:800;letter-spacing:-0.025em;line-height:1.28;margin-bottom:22px;">${post.title}</h1>
            <div style="font-size:0.95rem;line-height:1.82;color:var(--ink-secondary);display:grid;gap:14px;">
              ${post.content}
            </div>
            <div style="margin-top:32px;padding-top:20px;border-top:1px solid var(--border-subtle);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <span style="font-size:0.85rem;color:var(--ink-muted)">阅读完毕？可直接前往资源大厅选购对应现货卡密</span>
              <button type="button" class="btn btn-primary btn-sm" data-nav="products">前往资源大厅 →</button>
            </div>
          </article>
        </div>
      `;
    }

    return `
      <div class="view-stage container">
        <span class="section-index">EDITORIAL JOURNAL / GUIDES</span>
        <h1 class="section-title" style="font-size:1.95rem;">博客专栏与实操指南</h1>
        <p class="section-desc" style="margin-bottom:26px;">涵盖账号半价资格核验、Tibo 重置雷达解读与分销 API 接入教程（点击任意卡片进入沉浸阅读页）</p>

        <div class="product-grid">
          ${DATA.posts.map((post, idx) => `
            <article class="surface-card stagger" style="--i:${idx};display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;" data-open-post="${post.slug}">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                  <span class="tag tag-emerald">${post.category}</span>
                  <span class="mono" style="font-size:0.76rem;color:var(--ink-muted)">${post.date}</span>
                </div>
                <h2 style="font-size:1.12rem;font-weight:700;line-height:1.4;margin-bottom:10px;">${post.title}</h2>
                <p style="font-size:0.86rem;color:var(--ink-secondary);line-height:1.65;">${post.summary}</p>
              </div>
              <div style="margin-top:20px;padding-top:14px;border-top:1px solid var(--border-subtle);display:flex;justify-content:space-between;font-size:0.83rem;font-weight:700;color:var(--accent);">
                <span>阅读全文</span>
                <span>${post.readTime} →</span>
              </div>
            </article>
          `).join("")}
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     9. SYSTEM NOTICES & LIVE STATUS (/notice) — Replaces Empty Box!
     ------------------------------------------------------------------------ */
  function renderNoticeView() {
    return `
      <div class="view-stage container" style="max-width:960px;">
        <span class="section-index">OPERATIONAL STATUS & ANNOUNCEMENTS</span>
        <h1 class="section-title" style="font-size:1.95rem;">系统状态与站内公告</h1>
        <p class="section-desc" style="margin-bottom:24px;">实时展示发卡引擎、支付网关与补货排期动态（彻底解决原站公告页大面积空白裸奔问题）</p>

        <!-- Live Telemetry Status Bar -->
        <div class="surface-card" style="margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;background:var(--accent-soft);border-color:var(--accent-medium);">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="live-dot"></span>
            <strong style="font-size:0.94rem;">全部核心服务运行正常（All Systems Operational）</strong>
          </div>
          <div style="display:flex;gap:18px;flex-wrap:wrap;font-size:0.8rem;" class="mono">
            <span>自动发卡池: <strong>99.98%</strong></span>
            <span>支付宝回调: <strong>正常 (180ms)</strong></span>
            <span>Tibo 雷达流: <strong>正常</strong></span>
          </div>
        </div>

        <div style="display:grid;gap:14px;">
          ${DATA.notices.map((n, idx) => `
            <div class="surface-card stagger" style="--i:${idx}">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
                <div style="display:flex;align-items:center;gap:8px;">
                  ${n.pinned ? `<span class="tag tag-gold">📌 置顶公告</span>` : ""}
                  <span class="tag tag-neutral">${n.tag}</span>
                </div>
                <span class="mono" style="font-size:0.78rem;color:var(--ink-muted)">${n.date}</span>
              </div>
              <h3 style="font-size:1.05rem;font-weight:700;margin-bottom:6px;">${n.title}</h3>
              <p style="font-size:0.88rem;color:var(--ink-secondary);line-height:1.68;">${n.body}</p>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     10. ABOUT & LEGAL (/about, /terms, /privacy) — Fixes Empty Blank Bar Bug!
     ------------------------------------------------------------------------ */
  function renderAboutView() {
    return `
      <div class="view-stage container" style="max-width:980px;">
        <div style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:14px;margin-bottom:24px;">
          <div>
            <span class="section-index">COMPANY & COMPLIANCE</span>
            <h1 class="section-title" style="font-size:1.95rem;">关于 D&J Studio 与合规条款</h1>
            <p class="section-desc">修复原站 /about 因配置为空导致页面只剩一条空白圆角框的前端缺陷</p>
          </div>
          <div class="filter-pills">
            <button type="button" class="pill-btn ${state.aboutTab === 'brand' ? 'active' : ''}" data-about-tab="brand">关于平台与 SLA</button>
            <button type="button" class="pill-btn ${state.aboutTab === 'terms' ? 'active' : ''}" data-about-tab="terms">服务条款</button>
            <button type="button" class="pill-btn ${state.aboutTab === 'privacy' ? 'active' : ''}" data-about-tab="privacy">隐私与反洗钱声明</button>
          </div>
        </div>

        ${state.aboutTab === "brand" ? `
          <div class="product-grid" style="margin-bottom:24px;">
            <div class="surface-card">
              <div class="mono" style="font-size:1.6rem;font-weight:800;color:var(--accent);margin-bottom:6px;">99.6%</div>
              <strong>预检核验准确率</strong>
              <p style="font-size:0.83rem;color:var(--ink-muted);margin-top:4px;">先查半价资格再付款，杜绝盲目买错规格造成的损耗。</p>
            </div>
            <div class="surface-card">
              <div class="mono" style="font-size:1.6rem;font-weight:800;color:var(--ink-primary);margin-bottom:6px;">&lt; 10s</div>
              <strong>24h 全自动卡密出库</strong>
              <p style="font-size:0.83rem;color:var(--ink-muted);margin-top:4px;">自研库存锁与异步回调总线，高峰期依旧秒级发放凭证。</p>
            </div>
            <div class="surface-card">
              <div class="mono" style="font-size:1.6rem;font-weight:800;color:var(--gold);margin-bottom:6px;">C/B 同轨</div>
              <strong>零售与分销设施共建</strong>
              <p style="font-size:0.83rem;color:var(--ink-muted);margin-top:4px;">为独立工作室与极客社群提供零门槛独立域名分销小店。</p>
            </div>
          </div>
          <div class="surface-card">
            <h3 style="font-size:1.08rem;font-weight:700;margin-bottom:12px;">联系售后与商务合作</h3>
            <p style="font-size:0.88rem;color:var(--ink-secondary);line-height:1.7;margin-bottom:16px;">
              如遇人工代充排单咨询、卡密核验异常或大额 API 采购，请准备好<strong>订单号（NC 开头）</strong>与<strong>脱敏报错截图</strong>，通过以下官方渠道联系我们：
            </p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              <span class="tag tag-emerald" style="padding:8px 14px;font-size:0.82rem;">✈️ Telegram 客服：@DJStudio_Support</span>
              <span class="tag tag-neutral" style="padding:8px 14px;font-size:0.82rem;">✉️ 售后邮箱：support@nodeclub.top</span>
              <span class="tag tag-neutral" style="padding:8px 14px;font-size:0.82rem;">🕘 人工核验在线：10:00 – 24:00 (UTC+8)</span>
            </div>
          </div>
        ` : state.aboutTab === "terms" ? `
          <div class="surface-card" style="line-height:1.8;font-size:0.9rem;color:var(--ink-secondary);display:grid;gap:12px;">
            <h3 style="color:var(--ink-primary);">D&J Studio 数字权益服务条款</h3>
            <p>1. 本平台提供的充值卡密（CDK）、算力成品号及 API 令牌均用于合法合规的软件研发、学术辅助与个人效率提升。</p>
            <p>2. 鉴于数字卡密具有一经查看即可复制核销的特殊属性，已成功提取或已完成代充写入的订单不支持主观无理由退换；如确系卡密本身无效，平台承诺 100% 免费补发或原路退款。</p>
            <p>3. 购买带有地区或首期优惠限制的商品前，买方有义务按照页面指引完成资格核验。</p>
          </div>
        ` : `
          <div class="surface-card" style="line-height:1.8;font-size:0.9rem;color:var(--ink-secondary);display:grid;gap:12px;">
            <h3 style="color:var(--ink-primary);">隐私保护与反套现风控政策</h3>
            <p>1. 最小化采集原则：游客下单仅需接收回执邮箱与自设查单密码；自助兑换 Session 仅在内存态完成一次性官方接口交互，绝不落盘存储买方明文凭证。</p>
            <p>2. 反洗钱与反套现红线：严禁利用本站收银台从事任何套现、诈骗资金过桥行为，不接受将支付宝已付款项改退至其它第三方账户或数字货币地址。</p>
          </div>
        `}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     11. AUTH VIEW (/auth/login · /register · /forgot) — Zero DUJIAO-NEXT!
     ------------------------------------------------------------------------ */
  function renderAuthView() {
    return `
      <div class="view-stage container" style="max-width:940px;">
        <div class="detail-grid" style="align-items:stretch;">
          <div class="surface-card" style="background:var(--bg-subtle);display:flex;flex-direction:column;justify-content:space-between;padding:34px;">
            <div>
              <span class="section-index">D&J STUDIO PASSPORT</span>
              <h1 style="font-size:1.75rem;font-weight:800;letter-spacing:-0.03em;line-height:1.24;margin:8px 0 14px;">
                一个通行证，管理所有卡密、钱包与分销收益
              </h1>
              <p style="font-size:0.88rem;color:var(--ink-secondary);line-height:1.68;">
                彻底清除原登录页暴露的「DUJIAO-NEXT」开源模板字样，升级为具有品牌信任感的双栏通行证中心。
              </p>
            </div>
            <div style="display:grid;gap:12px;margin-top:28px;">
              <div style="font-size:0.84rem;">✓ 历史订单与 CDK 自动永久云端归档</div>
              <div style="font-size:0.84rem;">✓ 支持储值礼品卡充值与零等待余额秒付</div>
              <div style="font-size:0.84rem;">✓ 一键开通 API 密钥与 B2B 独立域名分销台</div>
            </div>
          </div>

          <div class="surface-card" style="padding:34px;">
            <div style="display:flex;gap:6px;padding:4px;border-radius:12px;background:var(--bg-subtle);margin-bottom:24px;">
              <button type="button" class="dock-chip ${state.authMode === 'login' ? 'active' : ''}" style="flex:1;padding:9px;" data-auth-mode="login">账号登录</button>
              <button type="button" class="dock-chip ${state.authMode === 'register' ? 'active' : ''}" style="flex:1;padding:9px;" data-auth-mode="register">注册新账号</button>
              <button type="button" class="dock-chip ${state.authMode === 'forgot' ? 'active' : ''}" style="flex:1;padding:9px;" data-auth-mode="forgot">找回密码</button>
            </div>

            <form id="demo-auth-form" style="display:grid;gap:14px;">
              <div>
                <label style="font-size:0.8rem;font-weight:600;display:block;margin-bottom:6px;">电子邮箱</label>
                <input class="input-field" type="email" value="lin.dev@proton.me" required />
              </div>
              ${state.authMode !== "forgot" ? `
                <div>
                  <label style="font-size:0.8rem;font-weight:600;display:block;margin-bottom:6px;">登录密码</label>
                  <input class="input-field" type="password" value="••••••••••••" required />
                </div>
              ` : ""}
              ${state.authMode === "register" ? `
                <div>
                  <label style="font-size:0.8rem;font-weight:600;display:block;margin-bottom:6px;">邮箱验证码</label>
                  <div style="display:flex;gap:8px;">
                    <input class="input-field" placeholder="6 位数字验证码" />
                    <button type="button" class="btn btn-secondary" onclick="window.ncToast('演示环境：验证码 829401 已发送')">获取验证码</button>
                  </div>
                </div>
              ` : ""}
              <button type="submit" class="btn btn-primary btn-lg" style="width:100%;margin-top:6px;">
                ${state.authMode === "login" ? "进入会员个人中心 →" : state.authMode === "register" ? "创建 D&J 通行证 →" : "发送密码重置邮件 →"}
              </button>
            </form>

            <div style="margin:20px 0 14px;text-align:center;font-size:0.76rem;color:var(--ink-muted);">或使用快捷身份认证</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <button type="button" class="btn btn-secondary btn-sm" data-nav="me">Google 快捷登录</button>
              <button type="button" class="btn btn-secondary btn-sm" data-nav="me">Telegram 快捷授权</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     12. PERSONAL CENTER (/me/*)
     ------------------------------------------------------------------------ */
  function renderMeView() {
    const u = DATA.personalCenter.user;
    return `
      <div class="view-stage container">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;margin-bottom:24px;">
          <div>
            <span class="section-index">MEMBER WORKSPACE / /me</span>
            <h1 class="section-title" style="font-size:1.9rem;">会员个人中心</h1>
          </div>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="tag tag-emerald">${u.tier}</span>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="reseller">切换至分销商控制台 →</button>
          </div>
        </div>

        <div class="workspace-grid">
          <aside class="surface-card" style="padding:16px;">
            <div style="padding:10px 12px 16px;border-bottom:1px solid var(--border-subtle);margin-bottom:10px;">
              <div style="font-weight:700;font-size:0.9rem;">${u.name}</div>
              <div class="mono" style="font-size:0.74rem;color:var(--ink-muted)">${u.uid}</div>
            </div>
            <div class="side-nav-list">
              ${[
                { id: "orders", label: "📦 我的订单记录" },
                { id: "wallet", label: "💳 站内钱包与流水" },
                { id: "giftcard", label: "🎁 礼品卡密兑换" },
                { id: "apikey", label: "🔑 开发者 API 密钥" }
              ].map(t => `
                <button type="button" class="side-nav-btn ${state.meTab === t.id ? 'active' : ''}" data-me-tab="${t.id}">${t.label}</button>
              `).join("")}
            </div>
          </aside>

          <div style="display:grid;gap:20px;">
            <!-- Top Balance Cards -->
            <div class="product-grid">
              <div class="surface-card">
                <div style="font-size:0.78rem;color:var(--ink-muted)">站内可用余额</div>
                <div class="mono" style="font-size:1.65rem;font-weight:800;margin:4px 0;">¥${formatPrice(u.balance)}</div>
                <span style="font-size:0.76rem;color:var(--accent)">支持全站商品零手续费秒付</span>
              </div>
              <div class="surface-card">
                <div style="font-size:0.78rem;color:var(--ink-muted)">累计推广返佣</div>
                <div class="mono" style="font-size:1.65rem;font-weight:800;margin:4px 0;">¥${formatPrice(u.rebateEarned)}</div>
                <span style="font-size:0.76rem;color:var(--ink-muted)">邀请好友享 8% 订单分润</span>
              </div>
              <div class="surface-card">
                <div style="font-size:0.78rem;color:var(--ink-muted)">已归档有效凭证</div>
                <div class="mono" style="font-size:1.65rem;font-weight:800;margin:4px 0;">12 张</div>
                <span style="font-size:0.76rem;color:var(--ink-muted)">云端加密永久留存</span>
              </div>
            </div>

            ${state.meTab === "orders" ? `
              <div class="surface-card">
                <h3 style="font-size:1.02rem;font-weight:700;margin-bottom:14px;">近期会员订单</h3>
                <div class="data-table-wrap">
                  <table class="data-table">
                    <thead><tr><th>订单号</th><th>商品名称</th><th>实付</th><th>状态</th><th>操作</th></tr></thead>
                    <tbody>
                      ${DATA.guestOrders.map(o => `
                        <tr>
                          <td class="mono">${o.orderNo}</td>
                          <td><strong>${o.title}</strong></td>
                          <td class="mono">${o.amount}</td>
                          <td><span class="tag ${o.status === 'fulfilled' ? 'tag-emerald' : 'tag-gold'}">${o.statusLabel}</span></td>
                          <td><button type="button" class="btn btn-secondary btn-sm" data-copy-val="${o.cdk}">提取卡密</button></td>
                        </tr>
                      `).join("")}
                    </tbody>
                  </table>
                </div>
              </div>
            ` : state.meTab === "wallet" ? `
              <div class="surface-card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
                  <h3 style="font-size:1.02rem;font-weight:700;">钱包收支明细</h3>
                  <button type="button" class="btn btn-primary btn-sm" onclick="window.ncToast('演示环境：已模拟拉起 ¥100 余额充值单')">在线充值余额</button>
                </div>
                <div class="data-table-wrap">
                  <table class="data-table">
                    <thead><tr><th>流水号</th><th>时间</th><th>类型</th><th>变动金额</th><th>变更后余额</th><th>备注</th></tr></thead>
                    <tbody>
                      ${DATA.personalCenter.walletLogs.map(w => `
                        <tr>
                          <td class="mono">${w.id}</td>
                          <td class="mono">${w.time}</td>
                          <td>${w.type}</td>
                          <td class="mono" style="font-weight:700;color:${w.delta.startsWith('+') ? 'var(--accent)' : 'var(--ink-primary)'}">${w.delta}</td>
                          <td class="mono">${w.balance}</td>
                          <td style="color:var(--ink-muted)">${w.note}</td>
                        </tr>
                      `).join("")}
                    </tbody>
                  </table>
                </div>
              </div>
            ` : state.meTab === "giftcard" ? `
              <div class="surface-card">
                <h3 style="font-size:1.02rem;font-weight:700;margin-bottom:8px;">兑换储值礼品卡</h3>
                <p style="font-size:0.85rem;color:var(--ink-muted);margin-bottom:16px;">输入 16 位 D&J 官方储值卡密，面额将即时充入您的站内钱包余额。</p>
                <div style="display:flex;gap:10px;max-width:520px;">
                  <input class="input-field mono" value="GIFT-2026-8890-VIPX" />
                  <button type="button" class="btn btn-primary" onclick="window.ncToast('🎉 兑换成功！¥50.00 已充入演示钱包')">立即核销兑换</button>
                </div>
              </div>
            ` : `
              <div class="surface-card">
                <h3 style="font-size:1.02rem;font-weight:700;margin-bottom:8px;">开发者自动进货 API 令牌</h3>
                <p style="font-size:0.85rem;color:var(--ink-muted);margin-bottom:16px;">用于通过 REST API 查询实时库存、自动锁单拉取卡密（请求签名遵循 HMAC-SHA256）。</p>
                <div class="cdk-code-box">
                  <span class="mono" style="font-size:0.92rem;">${u.apiKey}</span>
                  <button type="button" class="btn btn-primary btn-sm" data-copy-val="${u.apiKey}">复制密钥</button>
                </div>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     13. RESELLER CONSOLE (/reseller/*)
     ------------------------------------------------------------------------ */
  function renderResellerView() {
    const rs = DATA.reseller;
    return `
      <div class="view-stage container">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;margin-bottom:24px;">
          <div>
            <span class="section-index">RESELLER B2B CONSOLE / /reseller</span>
            <h1 class="section-title" style="font-size:1.9rem;">分销商经营控制台 · ${rs.shopName}</h1>
          </div>
          <span class="tag tag-gold" style="padding:6px 14px;font-size:0.82rem;">🏅 ${rs.level}</span>
        </div>

        <div class="radar-kpi-strip" style="margin-bottom:24px;">
          ${rs.kpis.map(k => `
            <div class="surface-card" style="padding:18px 20px;">
              <div style="font-size:0.78rem;color:var(--ink-muted)">${k.label}</div>
              <div class="mono" style="font-size:1.45rem;font-weight:800;margin:6px 0 4px;">${k.value}</div>
              <div style="font-size:0.75rem;color:var(--accent)">${k.sub}</div>
            </div>
          `).join("")}
        </div>

        <div style="display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap;">
          ${[
            { id: "overview", label: "商品拿货与加价策略" },
            { id: "domains", label: "独立域名与 SSL 管理" },
            { id: "withdraws", label: "佣金结算与提现记录" }
          ].map(t => `
            <button type="button" class="pill-btn ${state.resellerTab === t.id ? 'active' : ''}" data-rs-tab="${t.id}">${t.label}</button>
          `).join("")}
        </div>

        ${state.resellerTab === "overview" ? `
          <div class="surface-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
              <h3 style="font-size:1.02rem;font-weight:700;">分销选品与自动清分利润表</h3>
              <button type="button" class="btn btn-primary btn-sm" onclick="window.ncToast('已同步最新批量加价策略至子站点')">批量同步全站价格</button>
            </div>
            <div class="data-table-wrap">
              <table class="data-table">
                <thead><tr><th>对接货源商品</th><th>分销拿货成本</th><th>子站零售定价</th><th>单笔净润</th><th>上架状态</th></tr></thead>
                <tbody>
                  ${rs.pricing.map(p => `
                    <tr>
                      <td><strong>${p.title}</strong></td>
                      <td class="mono">¥${p.cost}</td>
                      <td class="mono">¥${p.retail}</td>
                      <td class="mono" style="color:var(--accent);font-weight:700;">${p.margin}</td>
                      <td><span class="tag tag-emerald">${p.status}</span></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        ` : state.resellerTab === "domains" ? `
          <div class="surface-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
              <h3 style="font-size:1.02rem;font-weight:700;">已绑定的自定义独立域名</h3>
              <button type="button" class="btn btn-primary btn-sm" onclick="window.ncToast('演示环境：请将新域名 CNAME 指向 cname.nodeclub.top')">+ 绑定新域名</button>
            </div>
            <div class="data-table-wrap">
              <table class="data-table">
                <thead><tr><th>独立域名</th><th>CNAME 接入记录</th><th>HTTPS 证书</th><th>运行状态</th></tr></thead>
                <tbody>
                  ${rs.domains.map(d => `
                    <tr>
                      <td class="mono"><strong>${d.domain}</strong></td>
                      <td class="mono" style="color:var(--ink-muted)">${d.cname}</td>
                      <td><span class="tag tag-neutral">${d.ssl}</span></td>
                      <td><span class="tag tag-emerald">${d.status}</span></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        ` : `
          <div class="surface-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
              <h3 style="font-size:1.02rem;font-weight:700;">佣金提现申请记录</h3>
              <button type="button" class="btn btn-primary btn-sm" onclick="window.ncToast('演示环境：可提现净润 ¥1,480.00 已提交审核')">申请提现净润</button>
            </div>
            <div class="data-table-wrap">
              <table class="data-table">
                <thead><tr><th>提现单号</th><th>申请时间</th><th>收款渠道</th><th>提现金额</th><th>处理状态</th></tr></thead>
                <tbody>
                  ${rs.withdraws.map(w => `
                    <tr>
                      <td class="mono">${w.no}</td>
                      <td class="mono">${w.time}</td>
                      <td>${w.channel}</td>
                      <td class="mono" style="font-weight:700;">${w.amount}</td>
                      <td><span class="tag tag-emerald">${w.state}</span></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Stage Renderer & Event Delegation
     ------------------------------------------------------------------------ */
  function renderStage() {
    const stage = document.getElementById("app-stage");
    if (!stage) return;

    const map = {
      "home": renderHomeView,
      "products": renderProductsView,
      "product-detail": renderProductDetailView,
      "cart": renderCartView,
      "checkout": renderCheckoutView,
      "payment": renderPaymentView,
      "guest-orders": renderGuestOrdersView,
      "blog": renderBlogView,
      "notice": renderNoticeView,
      "about": renderAboutView,
      "auth": renderAuthView,
      "me": renderMeView,
      "reseller": renderResellerView
    };
    stage.innerHTML = (map[state.route] || renderHomeView)();
    bindTiltCards();
    renderCartDrawer();
  }

  function renderHeaderState() {
    const totals = getCartTotals();
    const badge = document.getElementById("header-cart-badge");
    if (badge) {
      badge.textContent = totals.count;
      badge.style.display = totals.count > 0 ? "grid" : "none";
    }
    document.querySelectorAll(".main-nav .nav-link").forEach(btn => {
      const target = btn.getAttribute("data-nav");
      btn.classList.toggle("active", target === state.route);
    });
  }

  function renderDock() {
    const scroll = document.getElementById("dock-screens-scroll");
    if (!scroll) return;
    scroll.innerHTML = DOCK_SCREENS.map(s => `
      <button type="button" class="dock-chip ${state.route === s.id ? 'active' : ''}" data-nav="${s.id}">
        ${s.label}
      </button>
    `).join("");
  }

  function renderCartDrawer() {
    const body = document.getElementById("cart-drawer-body");
    const foot = document.getElementById("cart-drawer-foot");
    if (!body || !foot) return;
    const totals = getCartTotals();

    if (!totals.items.length) {
      body.innerHTML = `
        <div style="text-align:center;padding:64px 20px;color:var(--ink-muted);">
          <p style="font-weight:700;color:var(--ink-primary);margin-bottom:6px;">购物袋暂无商品</p>
          <p style="font-size:0.83rem;">点击任意数字凭证卡的「选购」即可加入</p>
        </div>
      `;
      foot.innerHTML = `<button type="button" class="btn btn-primary" style="width:100%" data-nav="products">去逛资源大厅</button>`;
      return;
    }

    body.innerHTML = totals.items.map(it => `
      <div style="display:flex;justify-content:space-between;gap:12px;padding:14px 0;border-bottom:1px solid var(--border-subtle);">
        <div>
          <div style="font-weight:700;font-size:0.9rem;">${it.prod.shortTitle}</div>
          <div style="font-size:0.76rem;color:var(--ink-muted);margin:2px 0 8px;">${it.sku.name}</div>
          <div class="qty-stepper" style="height:30px;">
            <button type="button" data-cart-dec="${it.idx}">−</button>
            <span style="min-width:32px;font-size:0.8rem;">${it.qty}</span>
            <button type="button" data-cart-inc="${it.idx}">+</button>
          </div>
        </div>
        <div style="text-align:right;display:flex;flex-direction:column;justify-content:space-between;">
          <strong class="mono">¥${formatPrice(it.lineTotal)}</strong>
          <button type="button" style="font-size:0.76rem;color:var(--ink-muted);" data-cart-del="${it.idx}">移除</button>
        </div>
      </div>
    `).join("");

    foot.innerHTML = `
      <div style="display:flex;justify-content:space-between;margin-bottom:14px;font-weight:700;">
        <span>小计 (${totals.count} 件)</span>
        <span class="mono" style="font-size:1.15rem;">¥${formatPrice(totals.subtotal)}</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1.3fr;gap:10px;">
        <button type="button" class="btn btn-secondary" data-nav="cart">查看完整购物车</button>
        <button type="button" class="btn btn-primary" data-nav="checkout">立即去结算 →</button>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     3D Foil Specular Hover Tracking
     ------------------------------------------------------------------------ */
  function bindTiltCards() {
    document.querySelectorAll(".foil-tilt").forEach(card => {
      card.addEventListener("mousemove", e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const px = Math.round((x / rect.width) * 100);
        const py = Math.round((y / rect.height) * 100);
        const rx = ((y / rect.height) - 0.5) * -6;
        const ry = ((x / rect.width) - 0.5) * 7;
        card.style.setProperty("--mx", `${px}%`);
        card.style.setProperty("--my", `${py}%`);
        card.style.transform = `perspective(800px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg)";
      });
    });
  }

  /* ------------------------------------------------------------------------
     Modals & Drawers Control
     ------------------------------------------------------------------------ */
  function openOverlay(id) {
    document.getElementById("global-backdrop")?.classList.add("open");
    document.getElementById(id)?.classList.add("open");
    if (id === "cmd-modal") {
      setTimeout(() => document.getElementById("cmd-search-input")?.focus(), 80);
      renderCmdResults("");
    }
  }

  function closeAllOverlays() {
    document.getElementById("global-backdrop")?.classList.remove("open");
    document.querySelectorAll(".drawer-panel, .modal-dialog").forEach(el => el.classList.remove("open"));
  }

  function renderCmdResults(q) {
    const box = document.getElementById("cmd-results");
    if (!box) return;
    const query = q.trim().toLowerCase();
    const matchedProds = DATA.products.filter(p => !query || p.title.toLowerCase().includes(query) || p.summary.toLowerCase().includes(query));
    const matchedScreens = DOCK_SCREENS.filter(s => !query || s.label.toLowerCase().includes(query));

    box.innerHTML = `
      <div style="font-size:0.73rem;font-weight:700;color:var(--ink-muted);padding:6px 10px;">现货商品直达</div>
      ${matchedProds.slice(0, 4).map(p => `
        <button type="button" class="side-nav-btn" style="width:100%" data-open-product="${p.slug}">
          <span>${p.title}</span>
          <span class="mono" style="color:var(--accent);font-weight:700;">¥${formatPrice(p.price)}</span>
        </button>
      `).join("")}
      <div style="font-size:0.73rem;font-weight:700;color:var(--ink-muted);padding:10px 10px 6px;">界面快速跳转</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;padding:0 8px 8px;">
        ${matchedScreens.map(s => `
          <button type="button" class="dock-chip" style="background:var(--bg-subtle)" data-nav="${s.id}">${s.label}</button>
        `).join("")}
      </div>
    `;
  }

  function renderAuditModalBody() {
    const box = document.getElementById("audit-modal-list");
    if (!box) return;
    box.innerHTML = DATA.auditChecklist.map((item, i) => `
      <div style="padding:14px 16px;border-radius:12px;background:var(--bg-subtle);border:1px solid var(--border-subtle);">
        <div style="font-size:0.81rem;color:var(--danger);font-weight:700;margin-bottom:5px;">
          0${i + 1} 原站痛点：${item.issue}
        </div>
        <div style="font-size:0.84rem;color:var(--accent);font-weight:600;">
          ✓ 改版方案：${item.fix}
        </div>
      </div>
    `).join("");
  }

  /* ------------------------------------------------------------------------
     Global Event Listeners
     ------------------------------------------------------------------------ */
  window.ncToast = toast;

  document.addEventListener("click", e => {
    const navBtn = e.target.closest("[data-nav]");
    if (navBtn) {
      e.preventDefault();
      navigate(navBtn.getAttribute("data-nav"));
      return;
    }

    const quickAdd = e.target.closest("[data-quick-add]");
    if (quickAdd) {
      e.stopPropagation();
      const slug = quickAdd.getAttribute("data-quick-add");
      state.cartForceEmptyPreview = false;
      const existing = state.cart.find(c => c.slug === slug && c.skuIndex === 0);
      if (existing) existing.qty += 1;
      else state.cart.push({ slug, skuIndex: 0, qty: 1 });
      renderHeaderState();
      renderCartDrawer();
      toast(`已将「${getProduct(slug).shortTitle}」加入购物车`);
      openOverlay("cart-drawer");
      return;
    }

    const openProd = e.target.closest("[data-open-product]");
    if (openProd) {
      navigate("product-detail", { productSlug: openProd.getAttribute("data-open-product") });
      return;
    }

    const openPost = e.target.closest("[data-open-post]");
    if (openPost) {
      navigate("blog", { postSlug: openPost.getAttribute("data-open-post") });
      return;
    }

    const homeCat = e.target.closest("[data-home-cat]");
    if (homeCat) {
      state.homeCategory = homeCat.getAttribute("data-home-cat");
      renderStage();
      return;
    }

    const catFilter = e.target.closest("[data-cat-filter]");
    if (catFilter) {
      state.catalogCategory = catFilter.getAttribute("data-cat-filter");
      renderStage();
      return;
    }

    const delivFilter = e.target.closest("[data-deliv-filter]");
    if (delivFilter) {
      state.catalogDelivery = delivFilter.getAttribute("data-deliv-filter");
      renderStage();
      return;
    }

    const radarLang = e.target.closest("[data-radar-lang]");
    if (radarLang) {
      state.radarLang = radarLang.getAttribute("data-radar-lang");
      renderStage();
      return;
    }

    const radarFilter = e.target.closest("[data-radar-filter]");
    if (radarFilter) {
      state.radarSelectedDay = null;
      state.radarFilter = radarFilter.getAttribute("data-radar-filter");
      renderStage();
      return;
    }

    const radarDay = e.target.closest("[data-radar-day]");
    if (radarDay) {
      const d = Number(radarDay.getAttribute("data-radar-day"));
      state.radarSelectedDay = state.radarSelectedDay === d ? null : d;
      renderStage();
      return;
    }

    if (e.target.closest("#radar-clear-day")) {
      state.radarSelectedDay = null;
      renderStage();
      return;
    }

    if (e.target.closest("#radar-refresh-btn")) {
      toast("已与上游 Codex Reset 节点同步最新快照");
      return;
    }

    const skuBtn = e.target.closest("[data-select-sku]");
    if (skuBtn) {
      state.selectedSkuIndex = Number(skuBtn.getAttribute("data-select-sku"));
      renderStage();
      return;
    }

    if (e.target.closest("#detail-qty-minus")) {
      state.detailQty = Math.max(1, state.detailQty - 1);
      renderStage();
      return;
    }
    if (e.target.closest("#detail-qty-plus")) {
      state.detailQty = Math.min(10, state.detailQty + 1);
      renderStage();
      return;
    }

    if (e.target.closest("#detail-add-cart")) {
      state.cartForceEmptyPreview = false;
      state.cart.push({ slug: state.selectedProductSlug, skuIndex: state.selectedSkuIndex, qty: state.detailQty });
      renderHeaderState();
      renderCartDrawer();
      toast("已加入购物车");
      openOverlay("cart-drawer");
      return;
    }

    if (e.target.closest("#detail-buy-now")) {
      state.cartForceEmptyPreview = false;
      state.cart = [{ slug: state.selectedProductSlug, skuIndex: state.selectedSkuIndex, qty: state.detailQty }];
      renderHeaderState();
      navigate("checkout");
      return;
    }

    const detailTab = e.target.closest("[data-detail-tab]");
    if (detailTab) {
      state.detailTab = detailTab.getAttribute("data-detail-tab");
      renderStage();
      return;
    }

    // Cart item mutations
    const cartInc = e.target.closest("[data-cart-inc]");
    if (cartInc) {
      const idx = Number(cartInc.getAttribute("data-cart-inc"));
      if (state.cart[idx]) state.cart[idx].qty += 1;
      renderHeaderState();
      renderStage();
      return;
    }
    const cartDec = e.target.closest("[data-cart-dec]");
    if (cartDec) {
      const idx = Number(cartDec.getAttribute("data-cart-dec"));
      if (state.cart[idx]) {
        if (state.cart[idx].qty > 1) state.cart[idx].qty -= 1;
        else state.cart.splice(idx, 1);
      }
      renderHeaderState();
      renderStage();
      return;
    }
    const cartDel = e.target.closest("[data-cart-del]");
    if (cartDel) {
      const idx = Number(cartDel.getAttribute("data-cart-del"));
      state.cart.splice(idx, 1);
      renderHeaderState();
      renderStage();
      return;
    }

    if (e.target.closest("#toggle-empty-cart-preview")) {
      state.cartForceEmptyPreview = !state.cartForceEmptyPreview;
      renderHeaderState();
      renderStage();
      return;
    }
    if (e.target.closest("#restore-demo-cart-btn")) {
      state.cartForceEmptyPreview = false;
      if (!state.cart.length) state.cart = [{ slug: "gpt-plus", skuIndex: 0, qty: 1 }, { slug: "muse-1b", skuIndex: 0, qty: 1 }];
      renderHeaderState();
      renderStage();
      return;
    }

    // Checkout interactions
    const chkMode = e.target.closest("[data-chk-mode]");
    if (chkMode) {
      state.checkoutMode = chkMode.getAttribute("data-chk-mode");
      renderStage();
      return;
    }
    const chkChan = e.target.closest("[data-chk-channel]");
    if (chkChan) {
      state.checkoutChannel = chkChan.getAttribute("data-chk-channel");
      renderStage();
      return;
    }
    if (e.target.closest("#fill-demo-coupon")) {
      state.couponInput = "NODE95";
      state.couponApplied = true;
      toast("已自动应用优惠码 NODE95，立减 ¥6.00");
      renderStage();
      return;
    }
    if (e.target.closest("#apply-coupon-btn")) {
      const inp = document.getElementById("coupon-code-input");
      if (inp && inp.value.trim()) {
        state.couponApplied = true;
        toast("优惠券核销成功：立减 ¥6.00");
        renderStage();
      } else {
        toast("请输入优惠码，或点击右上方一键填入 NODE95");
      }
      return;
    }
    if (e.target.closest("#submit-order-btn")) {
      navigate("payment", { resetPay: true });
      return;
    }

    // Payment & Ticket
    if (e.target.closest("#simulate-pay-success-btn")) {
      state.paymentDone = true;
      state.cdkRevealed = false;
      toast("⚡ 支付回调确认成功！已签发专属卡密票据");
      renderStage();
      return;
    }
    if (e.target.closest("#reset-pay-demo-btn")) {
      state.paymentDone = false;
      renderStage();
      return;
    }
    if (e.target.closest("#toggle-cdk-reveal-btn")) {
      state.cdkRevealed = !state.cdkRevealed;
      renderStage();
      return;
    }
    if (e.target.closest("#copy-cdk-btn")) {
      state.cdkRevealed = true;
      renderStage();
      copyText("NC-PHP50-9K4M-7X2P-88Q1", "CDK 卡密");
      return;
    }

    const copyBtn = e.target.closest("[data-copy-val]");
    if (copyBtn) {
      copyText(copyBtn.getAttribute("data-copy-val"), "凭证内容");
      return;
    }

    if (e.target.closest("#guest-query-btn")) {
      toast("查询成功：共找到 3 笔关联历史订单");
      return;
    }

    if (e.target.closest("#back-to-blog-list")) {
      state.activePostSlug = null;
      renderStage();
      return;
    }

    const aboutTab = e.target.closest("[data-about-tab]");
    if (aboutTab) {
      state.aboutTab = aboutTab.getAttribute("data-about-tab");
      renderStage();
      return;
    }

    const authMode = e.target.closest("[data-auth-mode]");
    if (authMode) {
      state.authMode = authMode.getAttribute("data-auth-mode");
      renderStage();
      return;
    }

    const meTab = e.target.closest("[data-me-tab]");
    if (meTab) {
      state.meTab = meTab.getAttribute("data-me-tab");
      renderStage();
      return;
    }

    const rsTab = e.target.closest("[data-rs-tab]");
    if (rsTab) {
      state.resellerTab = rsTab.getAttribute("data-rs-tab");
      renderStage();
      return;
    }

    if (e.target.closest("#catalog-reset-btn") || e.target.closest("#catalog-empty-reset")) {
      state.catalogCategory = "all";
      state.catalogDelivery = "all";
      state.catalogSearch = "";
      renderStage();
      return;
    }

    // Overlays
    if (e.target.closest("#header-cart-btn")) {
      renderCartDrawer();
      openOverlay("cart-drawer");
      return;
    }
    if (e.target.closest("#header-cmd-btn")) {
      openOverlay("cmd-modal");
      return;
    }
    if (
      e.target.closest("#hero-precheck-btn") ||
      e.target.closest("#guide-precheck-link") ||
      e.target.closest("#detail-precheck-btn") ||
      e.target.closest("#open-precheck-from-ticket")
    ) {
      openOverlay("precheck-modal");
      return;
    }
    if (e.target.closest("#open-audit-btn") || e.target.closest("#dock-audit-btn")) {
      renderAuditModalBody();
      openOverlay("audit-modal");
      return;
    }
    if (e.target.closest("#global-backdrop") || e.target.closest("[data-close-overlay]")) {
      closeAllOverlays();
      return;
    }
    if (e.target.closest("#theme-toggle-btn") || e.target.closest("#dock-theme-btn")) {
      applyTheme(state.theme === "dark" ? "light" : "dark");
      return;
    }
    if (e.target.closest("#run-precheck-btn")) {
      const resBox = document.getElementById("precheck-result-box");
      if (resBox) {
        resBox.style.display = "block";
        resBox.innerHTML = `
          <div style="padding:14px 16px;border-radius:12px;background:var(--accent-soft);color:var(--accent);font-size:0.85rem;margin-top:14px;">
            <strong>✓ 核验通过：该账号命中菲律宾区 50% 首期半价资格！</strong>
            <div style="color:var(--ink-secondary);margin-top:4px;">折算首月仅需 ₱600 PHP（本站包汇率 CDK 仅 ¥120.00），可放心购买菲区半价规格。</div>
          </div>
        `;
      }
      return;
    }
  });

  document.addEventListener("input", e => {
    if (e.target.id === "catalog-search-input") {
      state.catalogSearch = e.target.value;
      renderStage();
      const inp = document.getElementById("catalog-search-input");
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    }
    if (e.target.id === "cmd-search-input") {
      renderCmdResults(e.target.value);
    }
  });

  document.addEventListener("change", e => {
    if (e.target.id === "catalog-sort-select") {
      state.catalogSort = e.target.value;
      renderStage();
    }
  });

  document.addEventListener("submit", e => {
    if (e.target.id === "demo-auth-form") {
      e.preventDefault();
      toast("演示登录成功：欢迎回到 D&J Studio 会员中心");
      navigate("me");
    }
  });

  document.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openOverlay("cmd-modal");
    }
    if (e.key === "Escape") {
      closeAllOverlays();
    }
  });

  // Live countdown ticker for payment view
  setInterval(() => {
    if (state.paySecondsLeft > 0) state.paySecondsLeft -= 1;
    if (state.route === "payment" && !state.paymentDone) {
      renderStage();
    }
  }, 1000);

  // Initialize from URL hash
  window.addEventListener("hashchange", () => {
    const h = window.location.hash.replace("#", "").trim();
    if (h && h !== state.route) navigate(h);
  });

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(state.theme);
    const initialHash = window.location.hash.replace("#", "").trim();
    navigate(initialHash || "home");
  });
})();

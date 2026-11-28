/* ==========================================================================
   D&J Studio (NodeClub) — Realistic Domain Mock Dataset
   Covers all 13 screens of nodeclub.top with rich dummy data for browser preview
   ========================================================================== */

window.NODECLUB_DATA = {
  brand: {
    name: "D&J Studio",
    domain: "nodeclub.top",
    tagline: "数字权益、AI 订阅卡密与算力额度自动交付平台",
    metrics: [
      { value: "8.4s", label: "卡密平均出码耗时" },
      { value: "99.6%", label: "兑换预检通过率" },
      { value: "C/B 同价", label: "零售与分销透明结算" }
    ]
  },

  categories: [
    { id: "all", name: "全部资源", count: 6 },
    { id: "chatgpt", name: "ChatGPT 生态", count: 2 },
    { id: "muse", name: "Muse 词元算力", count: 1 },
    { id: "claude", name: "Claude 订阅", count: 2 },
    { id: "api", name: "开发者 API", count: 1 }
  ],

  products: [
    {
      id: 1,
      slug: "gpt-plus",
      category: "chatgpt",
      categoryLabel: "ChatGPT 生态",
      foilClass: "foil-emerald",
      serialPrefix: "PASS · PH-50-CDK",
      regionBadge: "PH · 菲律宾区 PHP",
      title: "ChatGPT Plus 半价充值 CDK｜菲律宾区",
      shortTitle: "Plus 菲区半价 CDK",
      summary: "菲律宾区 PHP · 1 个月 Plus 订阅。仅适用于命中 50% 首期优惠资格的账号，下单前支持免费核验资格。",
      price: 120.00,
      origPrice: 148.00,
      currency: "CNY",
      deliveryType: "manual",
      deliveryLabel: "人工核验交付",
      guestAllowed: true,
      stock: 2,
      maxStock: 20,
      sla: "预计 3–10 分钟完成",
      skus: [
        { id: "ph-1m", name: "菲律宾区 · 首月半价 CDK", price: 120.00, stock: 2, desc: "需账号命中 50% 首期优惠" },
        { id: "us-1m", name: "美区官方 · 标准月卡直充", price: 145.00, stock: 18, desc: "不限首期资格，到期账号通用" },
        { id: "us-solo", name: "美区 Plus · 独享成品号", price: 158.00, stock: 9, desc: "带原始邮箱，即买即用" }
      ],
      steps: [
        { title: "先查半价资格", text: "购买前先在兑换预检台检测目标账号是否命中 50% 首期优惠；未命中请选择美区标准直充规格。" },
        { title: "付款提取 CDK", text: "支持支付宝、微信及 USDT，付款后订单详情页即刻生成专属 CDK 凭证与兑换入口。" },
        { title: "提交 Session 核验充值", text: "在自助兑换页粘贴目标账号完整 Session JSON，核对账号与首期报价无误后一键完成开通。" }
      ]
    },
    {
      id: 2,
      slug: "muse-1b",
      category: "muse",
      categoryLabel: "Muse 词元算力",
      foilClass: "foil-amber",
      serialPrefix: "TOKEN · MUSE-1B",
      regionBadge: "GLOBAL · 成品号 / 邀请码",
      title: "Muse 算力包｜最高 10 亿词元额度成品号",
      shortTitle: "Muse 10 亿词元包",
      summary: "高并发长上下文创作与代码辅助利器，含邀请码加成池，付款后全自动秒发账号卡密，即刻登录使用。",
      price: 20.00,
      origPrice: 39.00,
      currency: "CNY",
      deliveryType: "auto",
      deliveryLabel: "自动秒发",
      guestAllowed: true,
      stock: 34,
      maxStock: 50,
      sla: "付款后 5 秒内自动发卡",
      skus: [
        { id: "muse-std", name: "成品号 · 最高 10 亿词元池", price: 20.00, stock: 34, desc: "全自动发卡，含完整登录凭证" },
        { id: "muse-inv", name: "邀请码 · 自有号扩容包", price: 15.00, stock: 12, desc: "绑定自有账号激活词元池" }
      ],
      steps: [
        { title: "选择规格直接下单", text: "支持游客免注册购买，填写接收回执邮箱与查单密码即可锁单。" },
        { title: "系统自动秒发卡密", text: "支付确认后 5 秒内自动返回成品号或邀请码，同步备份至邮箱。" },
        { title: "登录检查词元额度", text: "首次登录后可在账户设置页查看实时词元余额池与有效期。" }
      ]
    },
    {
      id: 3,
      slug: "claude-pro-pass",
      category: "claude",
      categoryLabel: "Claude 订阅",
      foilClass: "foil-obsidian",
      serialPrefix: "PASS · CLAUDE-PRO",
      regionBadge: "US · 原生纯净住宅环境",
      title: "Claude 3.7 Pro 独享订阅卡密｜美区原生账单",
      shortTitle: "Claude Pro 独享订阅",
      summary: "采用美区商业预付卡正规结算，支持 Opus / Sonnet 深度推理模式与 Projects 知识库，含 30 天掉线质保。",
      price: 156.00,
      origPrice: 175.00,
      currency: "CNY",
      deliveryType: "auto",
      deliveryLabel: "自动秒发",
      guestAllowed: true,
      stock: 14,
      maxStock: 30,
      sla: "自动秒发 · 30 天质保",
      skus: [
        { id: "cl-solo", name: "美区独享成品号（含谷歌邮箱）", price: 156.00, stock: 14, desc: "一人一号，独立账单" },
        { id: "cl-topup", name: "自有账号正规代充（30天）", price: 162.00, stock: 7, desc: "无需密码，登录链接代付" }
      ],
      steps: [
        { title: "确认网络环境", text: "建议使用美/日/新纯净节点访问，避免高频切换地区触发风控。" },
        { title: "自动提取凭证", text: "付款即发账号、辅助邮箱及 2FA 密钥生成器。" },
        { title: "质保无忧", text: "订阅期内如遇非违规账单问题，按剩余天数比例秒换或退还差额。" }
      ]
    },
    {
      id: 4,
      slug: "codex-pro-reset",
      category: "chatgpt",
      categoryLabel: "ChatGPT 生态",
      foilClass: "foil-slate",
      serialPrefix: "PRO · CODEX-TEAM",
      regionBadge: "TEAM · 高频研发席位",
      title: "ChatGPT Team 研发协作席位｜支持 Codex 高额并发",
      shortTitle: "ChatGPT Team 独立席位",
      summary: "正规企业工作区邀请制加入，数据默认不用于训练，享有更高 GPT-4o / o3 / Codex 速率上限。",
      price: 88.00,
      origPrice: 118.00,
      currency: "CNY",
      deliveryType: "auto",
      deliveryLabel: "自动发邀请码",
      guestAllowed: true,
      stock: 19,
      maxStock: 40,
      sla: "自动发卡 · 自助填入邮箱受邀",
      skus: [
        { id: "team-1m", name: "Team 独立席位 · 30 天", price: 88.00, stock: 19, desc: "工作区满 5 人封车，稳定不挤" },
        { id: "team-3m", name: "Team 季度稳定包 · 90 天", price: 238.00, stock: 6, desc: "固定主车队续期免迁移" }
      ],
      steps: [
        { title: "下单获取兑换码", text: "付款后立即获得工作区自助受邀兑换码。" },
        { title: "填入自有 OpenAI 邮箱", text: "在自助上车页输入邮箱，系统 10 秒内发送官方 Workspace 邀请信。" },
        { title: "切换个人与团队空间", text: "原个人空间对话完整保留，随时在侧边栏无损切换。" }
      ]
    },
    {
      id: 5,
      slug: "anthropic-api-key",
      category: "api",
      categoryLabel: "开发者 API",
      foilClass: "foil-olive",
      serialPrefix: "API · TIER-4-KEY",
      regionBadge: "API · 官方直连中转零抽成",
      title: "开发者高并发 API 额度卡｜$50 美金直连令牌",
      shortTitle: "$50 开发者 API 令牌",
      summary: "适配 Cursor / Claude Code / Cherry Studio，1:1 计费日志透明可查，无并发阉割，永不过期。",
      price: 265.00,
      origPrice: 360.00,
      currency: "CNY",
      deliveryType: "auto",
      deliveryLabel: "自动秒发 sk- 令牌",
      guestAllowed: true,
      stock: 41,
      maxStock: 60,
      sla: "秒发 sk- 密钥与监控后台",
      skus: [
        { id: "api-50", name: "$50 额度卡 · Tier 4 速率", price: 265.00, stock: 41, desc: "适合日常编码与 Agent 调用" },
        { id: "api-200", name: "$200 团队研发包 · 独立网关", price: 990.00, stock: 8, desc: "折算汇率 4.95，支持发票对账" }
      ],
      steps: [
        { title: "提取 sk- 密钥", text: "付款后在卡密栏一键复制 Base URL 与专属 API Key。" },
        { title: "配置 IDE 或客户端", text: "支持所有兼容 OpenAI / Anthropic 协议的客户端与 CLI。" },
        { title: "实时消耗看板", text: "凭令牌随时查询每次请求的输入/输出 Token 明细。" }
      ]
    },
    {
      id: 6,
      slug: "claude-max-5x",
      category: "claude",
      categoryLabel: "Claude 订阅",
      foilClass: "foil-terracotta",
      serialPrefix: "MAX · 5X-QUOTA",
      regionBadge: "US · Claude Code 重度研发",
      title: "Claude Max 5x 官方代充｜Claude Code 终端畅享包",
      shortTitle: "Claude Max 5x 代充",
      summary: "专为 Claude Code 命令行重度开发者打造，5 倍于普通 Pro 额度上限，正规美卡一单一付。",
      price: 695.00,
      origPrice: 735.00,
      currency: "CNY",
      deliveryType: "manual",
      deliveryLabel: "人工 1v1 核验代付",
      guestAllowed: false,
      stock: 4,
      maxStock: 10,
      sla: "在线时段 15 分钟内交付",
      skus: [
        { id: "max-5x", name: "Max 5x ($100 档) 官方直充", price: 695.00, stock: 4, desc: "提供 Stripe 付款账单水单" }
      ],
      steps: [
        { title: "登录会员下单", text: "高面额代充商品需登录站内会员账号以便全程同步进度。" },
        { title: "提交结账链接", text: "无需提供账号密码，仅需发送官方升级页 Stripe 链接。" },
        { title: "附赠水单凭证", text: "代付完成后回传银行扣款回执，安全可溯源。" }
      ]
    }
  ],

  radar: {
    syncedAt: "2026-11-28 10:42 UTC+8",
    lastReset: "11/24 14:35",
    lastBankedCard: "11/13 05:59",
    totalResets: 61,
    totalBankedCards: 14,
    prob24h: 15,
    prob48h: 28,
    monthLabel: "2026 年 11 月",
    // Nov 2026 starts on Sunday (offset 6 if Mon-Sun)
    mondayOffset: 6,
    daysInMonth: 30,
    today: 28,
    eventsByDay: {
      3:  [{ type: "reset", label: "全局额度重置" }],
      8:  [{ type: "signal", label: "容量扩容预告" }],
      13: [{ type: "card", label: "Banked Reset 重置卡发放" }, { type: "reset", label: "Dots 更新伴随重置" }],
      16: [{ type: "signal", label: "Model Full 报错修复信号" }],
      18: [{ type: "signal", label: "新模型速率效能动态" }],
      24: [{ type: "reset", label: "感恩节前常规额度清零重置" }],
      28: [{ type: "signal", label: "今日监控正常 · 概率温和爬升" }]
    },
    feed: [
      {
        id: "f1",
        day: 24,
        kind: "reset",
        kindLabel: "已重置",
        time: "11/24 14:35",
        zh: "Codex 周期性配额窗口已完成新一轮全局重置，队列积压清空，Pro 与 Plus 研发任务响应延迟恢复至基线水平。",
        en: "Periodic Codex quota window reset rolled out globally. Queue backlog cleared and task latency returned to baseline.",
        url: "https://x.com/thsottiaux"
      },
      {
        id: "f2",
        day: 18,
        kind: "usage",
        kindLabel: "额度动态",
        time: "11/18 02:11 · 回复",
        zh: "这些模型极其高效，您可以在完成任务的速度、成本以及使用量的增加方面感受到这一点。",
        en: "These models are remarkably efficient — you can feel it in task completion speed, cost efficiency, and expanded usage headroom.",
        url: "https://x.com/thsottiaux"
      },
      {
        id: "f3",
        day: 16,
        kind: "signal",
        kindLabel: "重置信号 / 预告",
        time: "11/16 13:55",
        zh: "Codex 团队可能已经解决了一直困扰您的“模型已满 (Model at capacity)”错误，集群吞吐显著上调。",
        en: "The Codex team has resolved the 'model at capacity' bottleneck that has been affecting peak-hour sessions.",
        url: "https://x.com/thsottiaux"
      },
      {
        id: "f4",
        day: 13,
        kind: "card",
        kindLabel: "重置卡",
        time: "11/13 05:59",
        zh: "我们今天为 Dots 推出了一些不错的更新，存储型重置卡（Banked Reset）已激活，应该很快就会出现在每个人的账户中！",
        en: "We shipped some good updates to dots today and the banked reset has been activated and should land in everyone's accounts soon!",
        url: "https://x.com/thsottiaux"
      },
      {
        id: "f5",
        day: 3,
        kind: "reset",
        kindLabel: "已重置",
        time: "11/03 09:20",
        zh: "月初算力池轮转完成，所有受周限流影响的账户已同步恢复完整并发额度。",
        en: "Early-month compute pool rotation completed; rate-limited developer accounts restored to full concurrency.",
        url: "https://x.com/thsottiaux"
      }
    ]
  },

  posts: [
    {
      slug: "payment-warning",
      category: "风控与售后必读",
      date: "2026-11-08",
      readTime: "3 分钟阅读",
      title: "支付宝付款与账号资格核验须知",
      summary: "为防范套现和资金中转风险，本站支付宝付款不支持无理由退款（依法应退款的情形除外）。请确认商品、账号资格及使用计划后再付款。",
      content: `
        <p>为保障正常开发者的交易安全并防范洗钱、套现及资金中转风险，<strong>D&J Studio 支付宝通道不支持主观无理由退款</strong>（商品未按约交付或依法应退情形除外）。</p>
        <h4>一、下单前请务必核对账号首期资格</h4>
        <p>购买「菲律宾区 ChatGPT Plus 半价充值 CDK」前，请先使用首页或详情页的<strong>资格预检工具</strong>核验目标账号：</p>
        <ul>
          <li>仅支持 <strong>ChatGPT Free</strong> 或<strong>历史会员已彻底到期</strong>且命中 50% 优惠的账号；</li>
          <li>原订阅尚未到期的活跃 Plus 账号不支持直接叠加续费或跨区升级；</li>
          <li>若您的账号未命中菲区半价资格，请直接选购「美区官方标准月卡直充」规格。</li>
        </ul>
        <h4>二、规范售后处理通道</h4>
        <p>禁止利用本站收银台进行任何形式的套现或要求退回第三方无关账户。若遇到卡密异常、重复扣款或人工代充超时，请携带<strong>订单号与脱敏截图</strong>联系工单客服，我们将在 15 分钟内响应核查。</p>
      `
    },
    {
      slug: "codex-banked-reset-guide",
      category: "技术雷达指南",
      date: "2026-11-20",
      readTime: "5 分钟阅读",
      title: "读懂 Tibo 重置雷达：已重置、Banked Reset 重置卡与概率估算说明",
      summary: "详解本站自研 Codex 额度监控面板的三大信号分类，教你合理规划重度 Agent 编码任务与储备卡激活时机。",
      content: `
        <p>在进行大规模仓库重构或多智能体任务时，Codex 与推理模型的滚动配额往往成为研发瓶颈。我们的 <strong>Tibo 重置雷达</strong> 每 2 分钟自动抓取并结构化解析上游官方动态：</p>
        <h4>1. 三类核心事件标记</h4>
        <ul>
          <li><strong>已重置 (Reset)：</strong>代表官方已完成全局或特定订阅层的配额池清零，此时发起高消耗任务性价比最高。</li>
          <li><strong>重置卡 (Banked Reset)：</strong>官方发放的可手动激活额度恢复券，不会自动过期，建议留到冲刺截止日前使用。</li>
          <li><strong>重置信号 / 预告 (Signal)：</strong>扩容维护、修复限流 Bug 等前瞻推文，通常预示未来 24–48 小时内会有配额释放。</li>
        </ul>
        <h4>2. 关于 24h / 48h 概率指标</h4>
        <p>概率模型基于历史重置间隔分布与近期动态密度做实验性估算，供排期参考，非官方承诺。</p>
      `
    },
    {
      slug: "reseller-api-v2",
      category: "分销与开放平台",
      date: "2026-11-25",
      readTime: "4 分钟阅读",
      title: "D&J Studio 分销中心 v2 上线：支持自定义域名绑定与阶梯自动清分",
      summary: "零库存压力开启独立品牌数字小店，支持 CNAME 秒级接入、商品独立加价策略以及 T+1 佣金自动结算。",
      content: `
        <p>D&J Studio 现已全面开放 B2B 分销控制台。合作伙伴无需自行维护支付风控与卡密库存池，即可通过独立域名对外提供与主站一致的秒级交付体验。</p>
        <h4>核心能力一览</h4>
        <ul>
          <li>支持绑定最多 5 个自有独立域名并自动签发 SSL 证书；</li>
          <li>支持按单品设置固定加价或百分比利润率，差价实时计入分销账本；</li>
          <li>支持 USDT-TRC20 与支付宝秒级申请提现，流水逐笔透明可溯源。</li>
        </ul>
      `
    }
  ],

  notices: [
    {
      id: "n1",
      pinned: true,
      tag: "置顶规则",
      date: "2026-11-27 18:00",
      title: "关于菲律宾区 ChatGPT Plus 半价 CDK 库存动态补充与预检提醒",
      body: "近期菲区汇率结算通道每日分 3 批次补货（10:00 / 15:00 / 21:00 UTC+8）。人工核验时段平均 5 分钟内出单，下单前请务必先确认目标账号当前无有效订阅。"
    },
    {
      id: "n2",
      pinned: false,
      tag: "通道状态",
      date: "2026-11-24 11:30",
      title: "USDT-TRC20 自动回调网关升级完成（0 手续费秒级确认）",
      body: "链上收银台已完成节点冗余升级，转账后 1 个区块确认（约 4–8 秒）即可自动跳转并发放 CDK 卡密。"
    },
    {
      id: "n3",
      pinned: false,
      tag: "雷达维护",
      date: "2026-11-21 09:15",
      title: "Tibo 重置日历新增中英双语实时对照与月度归档检索",
      body: "现支持点击日历任意圆点日期单独筛选当日推文，当上游流控延迟时系统将自动保留最近一次有效快照并标注同步时间。"
    }
  ],

  guestOrders: [
    {
      orderNo: "NC20261128094182",
      createdAt: "2026-11-28 09:41:18",
      title: "Muse 算力包｜最高 10 亿词元额度成品号",
      sku: "成品号 · 最高 10 亿词元池 × 1",
      amount: "20.00 CNY",
      channel: "支付宝当面付",
      status: "fulfilled",
      statusLabel: "已交付 · 自动发卡",
      cdk: "MUSE-1B-9X4K-772Q-LP89"
    },
    {
      orderNo: "NC20261127211504",
      createdAt: "2026-11-27 21:15:04",
      title: "ChatGPT Plus 半价充值 CDK｜菲律宾区",
      sku: "菲律宾区 · 首月半价 CDK × 1",
      amount: "120.00 CNY",
      channel: "支付宝当面付",
      status: "processing",
      statusLabel: "人工核验充值中（预计剩余 3 分钟）",
      cdk: "NC-PHP50-8F3M-29XK-610A（已核验通过，正在写入订阅）"
    },
    {
      orderNo: "NC20261122160839",
      createdAt: "2026-11-22 16:08:39",
      title: "ChatGPT Team 研发协作席位｜支持 Codex 高额并发",
      sku: "Team 独立席位 · 30 天 × 1",
      amount: "88.00 CNY",
      channel: "USDT-TRC20",
      status: "fulfilled",
      statusLabel: "已交付 · 自动发卡",
      cdk: "TEAM-INV-55M2-K90P-331Z"
    }
  ],

  personalCenter: {
    user: {
      name: "lin.dev@proton.me",
      uid: "UID-80492",
      tier: "Pro 认证研发会员",
      balance: 386.50,
      rebateEarned: 94.00,
      apiKey: "sk-nodeclub-live-98f3a21c7e4b0092d1m8x"
    },
    walletLogs: [
      { id: "W-908", time: "2026-11-28 09:41", type: "订单消费", delta: "-20.00 CNY", balance: "386.50 CNY", note: "购买 Muse 10 亿词元包" },
      { id: "W-901", time: "2026-11-25 19:20", type: "礼品卡兑换", delta: "+200.00 CNY", balance: "406.50 CNY", note: "兑换储值卡 GIFT-2026-VIP" },
      { id: "W-884", time: "2026-11-19 14:05", type: "推广返佣入账", delta: "+36.50 CNY", balance: "206.50 CNY", note: "下级订单分润结算" }
    ]
  },

  reseller: {
    shopName: "NovaAI 极客补给站",
    level: "金牌核心分销商 (拿货 88 折)",
    kpis: [
      { label: "本月分销总流水", value: "¥ 18,420.00", sub: "较上月 +24.6%" },
      { label: "已结算净佣金", value: "¥ 3,290.50", sub: "可随时提现 ¥ 1,480.00" },
      { label: "近 7 日成单笔数", value: "142 笔", sub: "支付转化率 68.4%" },
      { label: "已绑定独立域名", value: "2 / 5 个", sub: "SSL 边缘加速已就绪" }
    ],
    domains: [
      { domain: "store.nova-ai.dev", cname: "cname.nodeclub.top", ssl: "已签发 (TLS 1.3)", status: "主域名 · 运行中" },
      { domain: "pass.geekhub.io", cname: "cname.nodeclub.top", ssl: "已签发 (TLS 1.3)", status: "备用节点 · 运行中" }
    ],
    pricing: [
      { title: "ChatGPT Plus 半价充值 CDK｜菲律宾区", cost: "105.60", retail: "120.00", margin: "+14.40 CNY (13.6%)", status: "同步上架" },
      { title: "Muse 算力包｜最高 10 亿词元额度成品号", cost: "16.00", retail: "22.90", margin: "+6.90 CNY (43.1%)", status: "同步上架" },
      { title: "Claude 3.7 Pro 独享订阅卡密｜美区原生账单", cost: "137.28", retail: "159.00", margin: "+21.72 CNY (15.8%)", status: "同步上架" },
      { title: "开发者高并发 API 额度卡｜$50 美金直连令牌", cost: "238.50", retail: "268.00", margin: "+29.50 CNY (12.4%)", status: "同步上架" }
    ],
    withdraws: [
      { no: "WD-20261126-01", time: "2026-11-26 20:15", channel: "USDT-TRC20 (TQn9...8kLp)", amount: "¥ 1,200.00", state: "已打款到账" },
      { no: "WD-20261115-04", time: "2026-11-15 11:40", channel: "支付宝实名账户", amount: "¥ 610.50", state: "已打款到账" }
    ]
  },

  auditChecklist: [
    {
      issue: "首屏淘宝美工风浅蓝 Banner + 黑色羊驼副图 + 蓝紫卡片三套视觉打架，且手机端标题被硬裁切成残字",
      fix: "重构为统一的新瑞士暖白/森林绿精品数字票据展台，3D 金属压纹权益卡自适应移动端，零裁切事故"
    },
    {
      issue: "全站充斥廉价模板蓝紫/黑紫配色，登录页残留开源系统水印「DUJIAO-NEXT」，多页面 <title> 为空",
      fix: "彻底摒弃黑紫渐变！建立温润石灰岩纸感浅色 + 阳极暖碳翡翠深色双主题，全站独立品牌化与完整 SEO 标题"
    },
    {
      issue: "导航栏把「首页」排在最末尾；单商品时右侧 75% 死白；关于页 (/about) 渲染出空白无字白条；公告页空框裸奔",
      fix: "修正导航动线（首页居首 + ⌘K 全局速查）；自适应卡片栅格消除孤岛空白；补齐关于/SLA/系统运行状态完整页面"
    },
    {
      issue: "王牌亮点「Tibo 重置日历与雷达」被挤在右下角且左侧拖出 600px 空白，缺乏数据可视化与交互反馈",
      fix: "升格为旗舰级双栏遥测面板：实时旋转扫描雷达盘、24h/48h 动态概率条、可点击联动的月历圆点与双语流切换"
    },
    {
      issue: "全站交互生硬瞬切，无微动效，购卡提取缺乏仪式感",
      fix: "加入金属卡面光标高光追踪、页面弹簧交错渐入、收银台扫码模拟付款流转、拟物齿孔卡密票据模糊溶解揭示动效"
    }
  ]
};

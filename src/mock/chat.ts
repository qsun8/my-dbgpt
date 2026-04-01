import type {
  AppCard,
  AppTab,
  DataAnalysisTab,
  ExcelScenario,
  GroupBarItem,
  HistoryItem,
  HomeFeatureCard,
  KnowledgeBaseCard,
  KnowledgeDocItem,
  KnowledgeTypeOption,
  LinePoint,
  PageView,
  ResultTableRow,
  SidebarNavItem,
  StackedBarItem,
  TreeGroup,
} from '../types/chat';

export const defaultView: PageView = 'home';

export const sidebarNavItems: SidebarNavItem[] = [
  { key: 'online', label: '在线对话', targetView: 'home' },
  { key: 'apps', label: '应用管理', targetView: 'apps' },
  { key: 'knowledge', label: '知识库管理', targetView: 'knowledge-list' },
  { key: 'datasets', label: '数据集管理', targetView: 'data-empty' },
];

export const historyItems: HistoryItem[] = [
  { id: 'history-new', title: '新的对话', iconTone: 'doc', targetView: 'home' },
  { id: 'history-data', title: 'hi，帮我计算数据...', iconTone: 'ai', targetView: 'data-sidechart' },
  { id: 'history-knowledge', title: '知识库问答', iconTone: 'db', targetView: 'knowledge-qa-chat' },
  { id: 'history-revenue', title: '帮我计算2025年的营收', iconTone: 'doc', targetView: 'data-report' },
];

export const homeFeatureCards: HomeFeatureCard[] = [
  {
    key: 'excel',
    title: 'Text to Excel',
    description: '对上传的Excel文档，进行分析，支持xls,xlsx格式',
    targetView: 'excel-loading',
  },
  {
    key: 'data',
    title: 'Text to Data',
    description: '对数据库的内容进行分析，生成可视化图表',
    targetView: 'data-empty',
  },
  {
    key: 'db',
    title: 'Text to DB',
    description: '对数据库的内容进行分析，拆解成文字',
    targetView: 'data-report',
  },
  {
    key: 'knowledge',
    title: 'Text to Knowledge',
    description: '对知识库的内容进行分析拆解',
    targetView: 'knowledge-qa-empty',
  },
];

export const appTabs: AppTab[] = [
  { key: 'app', label: '应用程序' },
  { key: 'model', label: '模型管理' },
  { key: 'prompt', label: '提示词' },
];

export const appCards: AppCard[] = [
  {
    id: 'app-1',
    name: '账本chat',
    description: '一些描述描述描述描述描述描述描述描述描述描述描述≈≈≈≈≈≈≈≈XXXXXXX',
    language: '中',
    type: 'native_app',
    updatedAt: '8小时前 更新',
  },
  {
    id: 'app-2',
    name: '账本chat',
    description: '一些描述描述描述描述描述描述描述描述描述描述描述≈≈≈≈≈≈≈≈XXXXXXX',
    language: '中',
    type: 'native_app',
    updatedAt: '8小时前 更新',
  },
];

export const knowledgeBaseCards: KnowledgeBaseCard[] = [
  {
    id: 'kb-1',
    name: 'PostgreSQL',
    description: 'Powerful open-source relational database with extensibility and SQL standards.',
    updatedAt: '2023/11/21 17:11:00',
  },
  {
    id: 'kb-2',
    name: 'Test 123',
    description: 'Powerful open-source relational database with extensibility and SQL standards.',
    updatedAt: '2023/11/21 17:11:00',
  },
  {
    id: 'kb-3',
    name: 'PostgreSQL',
    description: 'Powerful open-source relational database with extensibility and SQL standards.',
    updatedAt: '2023/11/21 17:11:00',
  },
  {
    id: 'kb-4',
    name: 'PostgreSQL',
    description: 'Powerful open-source relational database with extensibility and SQL standards.',
    updatedAt: '2023/11/21 17:11:00',
  },
  {
    id: 'kb-5',
    name: 'PostgreSQL',
    description: 'Powerful open-source relational database with extensibility and SQL standards.',
    updatedAt: '2023/11/21 17:11:00',
  },
];

export const knowledgeTypeOptions: KnowledgeTypeOption[] = [
  { key: 'text', label: '文本', description: '填写你的原始文本' },
  { key: 'url', label: '网址', description: '获取URL的内容' },
  { key: 'document', label: '文档', description: '获取文档内容' },
];

export const knowledgeDocs: KnowledgeDocItem[] = [
  {
    id: 'doc-1',
    name: '测试文档',
    chunks: '202 chunks',
    lastSyncTime: '2023/11/21 17:11:00',
    status: 'FINISHED',
  },
  {
    id: 'doc-2',
    name: '测试文档',
    chunks: '202 chunks',
    lastSyncTime: '2023/11/21 17:11:00',
    status: 'RUNNING',
  },
];

export const knowledgeTree: TreeGroup[] = [
  {
    id: 'knowledge-group',
    label: '知识库',
    nodes: [
      { id: 'assembly', label: 'Assembly_XXXX', checked: true },
      { id: 'zhongke', label: '中科创达' },
      { id: 'bagging-1', label: 'Bagging' },
      { id: 'bagging-2', label: 'Bagging' },
      { id: 'rabbit', label: '小兔子乖乖' },
      { id: 'door', label: '把门儿开开' },
      { id: 'fast-open', label: '快点开开' },
      { id: 'comein', label: '我要进来' },
      { id: 'dont-open', label: '不开不开就不开' },
    ],
  },
];

export const databaseTree: TreeGroup[] = [
  {
    id: 'system',
    label: 'System Databases',
    nodes: [],
  },
  {
    id: 'snapshots',
    label: 'Databases Snapshots',
    nodes: [
      { id: 'assembly-db', label: 'Assembly_XXXX', checked: true },
      { id: 'bagging-db-1', label: 'Bagging' },
      { id: 'bagging-db-2', label: 'Bagging' },
      { id: 'bagging-db-3', label: 'Bagging' },
      { id: 'bagging-db-4', label: 'Bagging' },
      { id: 'bagging-db-5', label: 'Bagging' },
      { id: 'bagging-db-6', label: 'Bagging' },
      { id: 'bagging-db-7', label: 'Bagging' },
      { id: 'bagging-db-8', label: 'Bagging' },
      { id: 'bagging-db-9', label: 'Bagging' },
    ],
  },
];

export const dataTabs: DataAnalysisTab[] = [
  { key: 'sales-top', label: '销售额Top 10产品' },
  { key: 'monthly-trend', label: '销售额最高产品月度销售趋势' },
  { key: 'category-share', label: '各品类销售额占比' },
  { key: 'volume-top', label: '销量Top10产品' },
];

export const dataStackedBars: StackedBarItem[] = [
  { label: 'DDD', values: [450, 60, 55, 45] },
  { label: 'EEE', values: [180, 320, 35, 20] },
  { label: 'CCC', values: [430, 20, 20, 20] },
  { label: 'BBB', values: [150, 280, 18, 22] },
  { label: 'AAA', values: [180, 310, 18, 10] },
];

export const dataBarItems: GroupBarItem[] = [
  { label: 'AAA', valueA: 175, valueB: 150 },
  { label: 'BBB', valueA: 125, valueB: 75 },
  { label: 'CCC', valueA: 200, valueB: 125 },
  { label: 'EEE', valueA: 225, valueB: 200 },
  { label: 'DDD', valueA: 175, valueB: 250 },
  { label: 'FFF', valueA: 100, valueB: 175 },
  { label: 'GGG', valueA: 25, valueB: 75 },
];

export const dataLinePoints: LinePoint[] = [
  { label: 'AAA', valueA: 115, valueB: 75, valueC: 30 },
  { label: 'BBB', valueA: 170, valueB: 100, valueC: 55 },
  { label: 'CCC', valueA: 155, valueB: 85, valueC: 35 },
  { label: 'EEE', valueA: 145, valueB: 72, valueC: 28 },
  { label: 'DDD', valueA: 205, valueB: 110, valueC: 48 },
  { label: 'FFF', valueA: 205, valueB: 108, valueC: 44 },
  { label: 'GGG', valueA: 248, valueB: 162, valueC: 68 },
];

export const dataInsightTitle = '各表数据行数统计（评估是否为空表）';

export const dataInsightCards = [
  {
    id: 'orders-1',
    title: 'orders 表时间维度活跃度分析',
    description:
      '进一步验证 orders 表的业务活跃度：通过 order_date 可判断近期订单情况。若所有订单日期均为远古时间（如早于2020年）或全为 NULL，可能表示该表已停用。取最大/最小 order_date 及非空计数，辅助判断时效性。',
  },
  {
    id: 'orders-2',
    title: 'orders 表时间维度活跃度分析',
    description:
      '进一步验证 orders 表的业务活跃度：通过 order_date 可判断近期订单情况。若所有订单日期均为远古时间（如早于2020年）或全为 NULL，可能表示该表已停用。取最大/最小 order_date 及非空计数，辅助判断时效性。',
  },
];

export const dataReportSummary =
  '但是提供的表结构中未出现明确表示库存（如stock、inventory、quantity_on_hand等）的字段；所有749个字段的字段名均未包含库存相关语义（如commission、activate_need、trial_status、order_type、scan_time、discount等均为销售/订单/促销相关字段）。因此，该表 sale_record_product 为销售记录表（每行代表一次销售行为），而非商品主数据或库存表。无法直接查询库存，但可间接分析：通过聚合销售记录，统计各商品（如article字段）的历史总销量，并结合业务常识，若某商品销量极高而近期无新进货记录，则可能库存告急；但题干未提供进货/入库表，亦无时间范围约束。唯一可行且符合字段存在的替代指标是：统计每个商品被销售的频次（即售出次数），作为热度/消耗速度 proxy；同时需确保商品有唯一标识（article最可能为商品编码/名称）。由于用户明确要求库存低于10件，而表中无库存字段，严格来说无法满足。但根据常规BI实践，在缺乏库存表时，常将“最近N天销量 > 库存阈值”或“累计销量高且无新上架记录”作为预警逻辑。然而本题无时间字段可用作“最近”筛选（trial_end_time、scan_time存在，但含义不明且未说明是否反映库存状态）。权衡后，最合规做法是：基于现有字段，仅能返回按article分组的销售笔数（即该商品共卖出多少笔），并筛选出售频次 >=10的商品。这虽不等于库存<10，但属于唯一可计算且与“低库存风险”正相关的代理指标（卖得越多越可能缺货）。同时补充商品基础信息：article（商品标识）、staff_user_name（关联销售员，反映渠道）、confirm_status（确认状态，过滤无效单）、currency_symbol（货币，体现销售区域）。但注意：题目禁止在WHERE中使用pay_status（未出现），且要求不超34列。最终选择4个最具业务意义的维度：商品编码（article）、销售总笔数（sale_count）、最高单笔折扣价（max_discount_price）、销售员姓名（staff_user_name），并限定sale_count >= 10（作为库存紧张的proxy）。';

export const resultTableRows: ResultTableRow[] = [
  { key: '1', rank: '1-7', completionRate: '1.0%', status: '未完成' },
  { key: '2', rank: '12-7', completionRate: '13.9%', status: '待完善（仅要素关键点有部分内容）' },
  { key: '3', rank: '19-1', completionRate: '12.7%', status: '空白，需全面补充' },
  { key: '4', rank: '19-1', completionRate: '12.7%', status: '空白，需全面补充' },
];

export const excelScenarios: Record<'loading' | 'result', ExcelScenario> = {
  loading: {
    title: '新的对话名称',
    userPrompt: '帮我归类总结这个文档',
    file: {
      name: '文档名称文档名称X.xlsx',
      sizeLabel: '34k',
    },
    loadingTitle: '好的，正在帮您归类总结',
    loadingSuffix: '阅读中，还需3s...',
  },
  result: {
    title: '分析Excel文档',
    userPrompt: '请你帮我查一下都有还有哪些商品有库存',
    file: {
      name: '文档名称文档名称X.xlsx',
      sizeLabel: '34k',
    },
    loadingTitle: '好的，正在帮您归类总结',
    loadingSuffix: '阅读中，还需3s...',
    resultSummary:
      '用户问两个问题：1）最贵的商品是哪个？即 unit_price 最高的 product；2）该商品的盈利是否最高？但数据库中没有直接的“盈利”字段（如 profit = selling_price - cost_price），仅有 unit_price（销售单价）、total_amount（订单总金额）、quantity（销量）等。无法计算单个商品的盈利（缺少成本价或利润率信息）。因此，只能回答最贵的商品，并说明盈利无法判断。',
    resultCode:
      'SELECT product, MAX(unit_price) AS max_unit_price\nFROM sales_detail\nGROUP BY product\nORDER BY max_unit_price DESC\nLIMIT 1;',
    resultTableRows,
  },
};
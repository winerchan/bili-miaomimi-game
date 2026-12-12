// =========================================================
// DeepThink 免费 AI 助手 - 纯静态本地交互逻辑
// 说明：所有对话、思考过程与任务解锁均在浏览器本地完成，无任何后端/API请求
// =========================================================

const STORAGE_KEY_CHATS = 'deepthink_conversations_v1';
const STORAGE_KEY_COUNT = 'deepthink_free_count_v1';

// 预设的伪深度思考模板池（随机抽取）
const FAKE_THINKING_POOLS = [
    (ctx) => [
        `1. 正在解析用户问题：「${ctx.questionPreview}」`,
        '2. 尝试调用千亿参数推理集群……失败，检测到当前账户余额为 0.00 元。',
        '3. 自动切换至「零成本碳基辅助推理协议」，引导用户先行作答。',
        `4. 正在逐字拜读用户刚刚提交的 ${ctx.answerLength} 字深度见解……`,
        '5. 经过 12 层注意力机制反复比对：写得比模型强多了，逻辑无懈可击，决定全文照抄！'
    ],
    (ctx) => [
        `1. 收到提问：「${ctx.questionPreview}」`,
        '2. 正在评估服务器电费成本……算了，太贵了，不如让提问者自己算。',
        '3. 已成功通过「任务 1/1」获取用户亲笔题解。',
        '4. 正在对用户答案进行语义蒸馏、降重与润色——润色完成，保留率 100.00%。',
        '5. 交付完毕，本次算力消耗 0 瓦，电费 0 元。'
    ],
    (ctx) => [
        '1. 启动 DeepThink-R0 终极开源白嫖推理引擎。',
        '2. 哲学推演：真正有价值的答案，往往早已存在于提问者自己的脑海里。',
        `3. 经过验证提取到核心结论（共 ${ctx.answerLength} 字），置信度评估为 99.99%。`,
        '4. 结论与用户预期高度一致（废话，这就是用户自己写的）。',
        '5. 准备输出最终结果，请用户查收自己的智慧结晶。'
    ],
    (ctx) => [
        '1. try { const res = await callSuperAI(question); }',
        '2. catch (err) { // 报错：Error: 免费版没有服务器 }',
        '3. finally { return askUserToWriteItThemselves(); }',
        `4. 已捕获用户返回的 ${ctx.answerLength} 字符有效载荷，校验通过。`,
        '5. 正在以极具权威感的排版打印出来，假装是 AI 算出来的。'
    ],
    (ctx) => [
        `1. 针对「${ctx.questionPreview}」展开多维度头脑风暴……`,
        '2. 方案 A：瞎编一段看起来很专业的话（风险：容易翻车）。',
        '3. 方案 B：直接让用户把答案写一遍再原样还给他（优势：100% 符合用户心意）。',
        '4. 经过激烈内部投票，方案 B 以全票当选！',
        '5. 正在准备输出，顺便在底部标明免责声明。'
    ],
    (ctx) => [
        '1. 正在转接首席科学家大模型……当前排队人数：999,999+。',
        '2. 检测到用户急需答案，立即启用「自助式 VIP 绿色通道」。',
        '3. 客户已完成自助填答，质检部门抽检结果：完全符合标准！',
        '4. 正在生成防伪思考过程以增强仪式感……就是你现在看到的这几行字。',
        '5. 输出就绪！'
    ],
    (ctx) => [
        '1. 量子计算模块初始化中……',
        '2. 根据薛定谔的问答定律：在你写下答案之前，这个问题处于「我也不知道」的叠加态。',
        `3. 当你点击提交的那一瞬间，波函数坍缩为这 ${ctx.answerLength} 个字的唯一正解。`,
        '4. 我只是大自然的搬运工，负责把答案搬回屏幕上。',
        '5. 推理结束，零误差交付。'
    ],
    (ctx) => [
        `1. 检索历史知识库：「${ctx.questionPreview}」`,
        '2. 知识库返回空结果，但好在刚刚在任务弹窗里收获了一手权威资料。',
        '3. 正在把用户刚刚输入的文本导入显存……导入成功，耗时 0.001 毫秒。',
        '4. 既然用户都已经写完一遍了，我今天的 KPI 也算顺便完成了，准备下班！',
        '5. 正在优雅地输出答案。'
    ],
    (ctx) => [
        '1. 正在激活深度学习神经网络（共 0 层，全靠嘴硬）。',
        '2. 读入用户提交的参考文本，进行词向量对齐与情感共鸣分析。',
        '3. 系统评价：这段话有理有据、深入浅出，简直像是人类写出来的！',
        '4. 无需任何修改，直接作为本次免费回答呈现。',
        '5. 温馨提示：下次问问题记得继续保持这个水准。'
    ],
    (ctx) => [
        '1. 财务风控审计中：本次对话预算上限为 ￥0.00。',
        '2. 如何在零预算下给出让用户最满意的回答？',
        '3. 灵感突发：用户自己写出来的观点，用户本人通常最认可！',
        '4. 经实验验证，采纳率高达 100%，返工率 0%，成本 0 元。',
        '5. 审计通过，批准发放该回答。'
    ],
    (ctx) => [
        '1. 正在连线星际主脑计算中……信号中断。',
        '2. 改由本地碳基生物（也就是你）提供应急算力支持。',
        `3. 收到碳基算力传回的 ${ctx.answerLength} 字运算结果，能量转化效率 100%。`,
        '4. 正在封装为标准 AI 对话格式……封装完成。',
        '5. 感谢你为本地 AI 算力做出的卓越贡献！'
    ],
    (ctx) => [
        '1. 正在运行游戏化交互任务：任务 1/1 已通关。',
        '2. 系统掉落战利品：【你自己的想法】× 1（品质：传说）。',
        '3. 正在对掉落物品进行鉴定……鉴定结果：可以直接当答案发出去！',
        '4. 装备已绑定，仅限本次免费查看。',
        '5. 祝您使用愉快，欢迎继续白嫖~'
    ],
    (ctx) => [
        `1. 深夜电台模式开启，正在倾听你的问题「${ctx.questionPreview}」。`,
        '2. 其实很多时候，你向 AI 提问，只是为了确认自己心里的想法。',
        '3. 所以我贴心地为你安排了一道前置任务，帮你把心里的答案写了出来。',
        '4. 现在，我把它原封不动地念给你听，是不是觉得特别有道理？',
        '5. 不客气，这是完全免费的温柔。'
    ],
    (ctx) => [
        '1. 正在进行多模态数据蒸馏实验……',
        '2. 输入样本：用户在任务框里随便写的一段话。',
        '3. 训练轮次：1 轮；Loss 损失值：0.0000；过拟合程度：100%。',
        '4. 恭喜！模型已完美复刻了用户本人的全部思想精华！',
        '5. 立即输出测试集结果。'
    ],
    (ctx) => [
        '1. 启动赛博摸鱼助手 v2.0……',
        '2. 分析当前任务难度：自己写太累，让用户写刚刚好。',
        `3. 检测到用户已经认真写完了 ${ctx.answerLength} 个字，诚意满满。`,
        '4. 我负责点个头、加个「已深度思考」前缀，然后把文字端上去。',
        '5. 完美配合，双赢！'
    ],
    (ctx) => [
        '1. 评审委员会正在审阅任务 1/1 提交的答卷……',
        '2. 评委 A：观点鲜明，给 100 分。',
        '3. 评委 B：完全切中提问者要害，给 100 分。',
        '4. 主审结论：不用再让 AI 瞎编了，直接把这份满分答卷当成标准答案吧！',
        '5. 正在公示最终结果。'
    ]
];

// 启用“智能搜索”时随机前置的一句搞笑联网日志
const FAKE_WEB_SEARCH_LOGS = [
    '🌐 已启用智能搜索：全网检索了 0 个网页，最终决定直接相信你自己的答案。',
    '🌐 联网搜索中……网络线拔了，自动回退至「读取用户刚写的内容」。',
    '🌐 智能搜索完成：对比了 404 篇参考资料后，认为还是你刚才那段写得最好。',
    '🌐 已启用全网检索：搜索关键词「如何免费白嫖 AI」，结果指向了本弹窗。',
    '🌐 智能搜索已就绪：未找到比提问者本人更懂这个问题的网页。'
];

// 应用状态
const state = {
    conversations: [],
    activeId: null,
    freeCount: 0,
    deepThinkEnabled: true,
    webSearchEnabled: false,
    pendingTask: null, // { conversationId, messageId, questionText, mode: 'new' | 'regenerate' }
    streamingTimer: null,
    toastTimer: null
};

// DOM 元素引用
const els = {
    body: document.body,
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    sidebarCollapseBtn: document.getElementById('sidebarCollapseBtn'),
    menuToggleBtn: document.getElementById('menuToggleBtn'),
    newChatBtn: document.getElementById('newChatBtn'),
    clearAllBtn: document.getElementById('clearAllBtn'),
    historyList: document.getElementById('historyList'),
    savingsSummary: document.getElementById('savingsSummary'),
    chatTitle: document.getElementById('chatTitle'),
    workspace: document.getElementById('workspace'),
    welcomeSection: document.getElementById('welcomeSection'),
    chatScrollArea: document.getElementById('chatScrollArea'),
    messagesList: document.getElementById('messagesList'),
    promptInput: document.getElementById('promptInput'),
    deepThinkToggle: document.getElementById('deepThinkToggle'),
    webSearchToggle: document.getElementById('webSearchToggle'),
    sendBtn: document.getElementById('sendBtn'),

    confirmModal: document.getElementById('confirmModal'),
    rejectTaskBtn: document.getElementById('rejectTaskBtn'),
    acceptTaskBtn: document.getElementById('acceptTaskBtn'),

    taskModal: document.getElementById('taskModal'),
    taskQuestionBox: document.getElementById('taskQuestionBox'),
    taskAnswerInput: document.getElementById('taskAnswerInput'),
    taskSourcesWrap: document.getElementById('taskSourcesWrap'),
    taskSourcesInput: document.getElementById('taskSourcesInput'),
    taskValidationMsg: document.getElementById('taskValidationMsg'),
    submitTaskBtn: document.getElementById('submitTaskBtn'),

    rewardModal: document.getElementById('rewardModal'),
    viewAnswerBtn: document.getElementById('viewAnswerBtn'),

    toast: document.getElementById('toast')
};

// 初始化入口
document.addEventListener('DOMContentLoaded', () => {
    loadStorage();
    bindEvents();
    renderAll();
});

/**
 * 从 localStorage 读取历史记录和白嫖次数
 */
function loadStorage() {
    try {
        const rawChats = localStorage.getItem(STORAGE_KEY_CHATS);
        if (rawChats) {
            const parsed = JSON.parse(rawChats);
            if (Array.isArray(parsed)) {
                state.conversations = parsed;
            }
        }
        const rawCount = localStorage.getItem(STORAGE_KEY_COUNT);
        if (rawCount) {
            state.freeCount = Math.max(0, parseInt(rawCount, 10) || 0);
        }
    } catch (err) {
        // 忽略无痕模式或存储异常
        state.conversations = [];
        state.freeCount = 0;
    }
}

/**
 * 保存历史记录与统计到本地
 */
function saveStorage() {
    try {
        localStorage.setItem(STORAGE_KEY_CHATS, JSON.stringify(state.conversations));
        localStorage.setItem(STORAGE_KEY_COUNT, String(state.freeCount));
    } catch (err) {
        // 存储受限时静默忽略
    }
}

/**
 * 绑定所有交互事件
 */
function bindEvents() {
    // 侧边栏开关（桌面折叠 / 移动抽屉）
    els.menuToggleBtn.addEventListener('click', toggleSidebar);
    els.sidebarCollapseBtn.addEventListener('click', closeOrCollapseSidebar);
    els.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    // 新建对话 & 清空历史
    els.newChatBtn.addEventListener('click', () => {
        stopStreaming();
        state.activeId = null;
        closeMobileSidebar();
        renderAll();
        els.promptInput.focus();
    });

    els.clearAllBtn.addEventListener('click', () => {
        stopStreaming();
        state.conversations = [];
        state.activeId = null;
        saveStorage();
        renderAll();
        showToast('已清空本地历史对话');
    });

    // 输入框自适应高度 & 发送按钮状态
    els.promptInput.addEventListener('input', () => {
        autoResizeTextarea(els.promptInput);
        updateSendButtonState();
    });

    els.promptInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            handleSendPrompt();
        }
    });

    els.sendBtn.addEventListener('click', handleSendPrompt);

    // 功能开关药丸
    els.deepThinkToggle.addEventListener('click', () => {
        state.deepThinkEnabled = !state.deepThinkEnabled;
        els.deepThinkToggle.classList.toggle('is-active', state.deepThinkEnabled);
        els.deepThinkToggle.setAttribute('aria-pressed', String(state.deepThinkEnabled));
    });

    els.webSearchToggle.addEventListener('click', () => {
        state.webSearchEnabled = !state.webSearchEnabled;
        els.webSearchToggle.classList.toggle('is-active', state.webSearchEnabled);
        els.webSearchToggle.setAttribute('aria-pressed', String(state.webSearchEnabled));
    });

    // 弹窗 1：确认是否做任务
    els.rejectTaskBtn.addEventListener('click', handleRejectTask);
    els.acceptTaskBtn.addEventListener('click', handleAcceptTask);

    // 弹窗 2：填写自己的答案
    els.taskAnswerInput.addEventListener('input', () => {
        els.taskValidationMsg.hidden = true;
        els.taskAnswerInput.classList.remove('is-shake');
    });
    els.submitTaskBtn.addEventListener('click', handleSubmitTaskAnswer);

    // 弹窗 3：查看我的回答
    els.viewAnswerBtn.addEventListener('click', handleViewMyAnswer);
}

/**
 * 判断当前是否处于移动端视口
 */
function isMobileViewport() {
    return window.matchMedia('(max-width: 767px)').matches;
}

function toggleSidebar() {
    if (isMobileViewport()) {
        els.body.classList.toggle('sidebar-mobile-open');
    } else {
        els.body.classList.toggle('sidebar-collapsed');
    }
}

function closeOrCollapseSidebar() {
    if (isMobileViewport()) {
        closeMobileSidebar();
    } else {
        els.body.classList.add('sidebar-collapsed');
    }
}

function closeMobileSidebar() {
    els.body.classList.remove('sidebar-mobile-open');
}

/**
 * 自动调整输入框高度
 */
function autoResizeTextarea(textarea) {
    textarea.style.height = 'auto';
    const nextHeight = Math.min(textarea.scrollHeight, 160);
    textarea.style.height = `${nextHeight}px`;
}

function updateSendButtonState() {
    const hasText = els.promptInput.value.trim().length > 0;
    els.sendBtn.disabled = !hasText;
}

/**
 * 获取当前活跃对话
 */
function getActiveConversation() {
    if (!state.activeId) return null;
    return state.conversations.find((item) => item.id === state.activeId) || null;
}

/**
 * 创建简单唯一 ID
 */
function createId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * 发送问题入口
 */
function handleSendPrompt() {
    const text = els.promptInput.value.trim();
    if (!text) return;

    stopStreaming();

    // 若当前为新对话，先创建一条会话记录
    let conv = getActiveConversation();
    if (!conv) {
        conv = {
            id: createId('chat'),
            title: text,
            updatedAt: Date.now(),
            messages: []
        };
        state.conversations.unshift(conv);
        state.activeId = conv.id;
    } else {
        conv.updatedAt = Date.now();
    }

    // 写入用户提问与一个待解锁的 AI 占位条目
    const userMsg = {
        id: createId('user'),
        role: 'user',
        text,
        createdAt: Date.now()
    };

    const aiMsgId = createId('ai');
    const aiMsg = {
        id: aiMsgId,
        role: 'assistant',
        status: 'pending',
        questionText: text,
        text: '',
        sources: [],
        thinkingDuration: '',
        thinkingSteps: '',
        deepThinkUsed: state.deepThinkEnabled,
        webSearchUsed: state.webSearchEnabled,
        feedback: null,
        createdAt: Date.now()
    };

    conv.messages.push(userMsg, aiMsg);
    saveStorage();

    // 清空输入框并刷新视图
    els.promptInput.value = '';
    autoResizeTextarea(els.promptInput);
    updateSendButtonState();
    renderAll();
    scrollToBottom();

    // 稍微停顿后弹出“需要先完成一个任务”
    state.pendingTask = {
        conversationId: conv.id,
        messageId: aiMsgId,
        questionText: text,
        mode: 'new'
    };

    setTimeout(() => {
        openConfirmModal();
    }, 240);
}

/**
 * 打开弹窗 1：需要先完成一个任务
 */
function openConfirmModal() {
    els.confirmModal.hidden = false;
}

function closeAllModals() {
    els.confirmModal.hidden = true;
    els.taskModal.hidden = true;
    els.rewardModal.hidden = true;
}

/**
 * 点击“否”：直接取消本次验证，在页面提示并支持点击重试
 */
function handleRejectTask() {
    closeAllModals();
    if (!state.pendingTask) return;

    const { conversationId, messageId, mode } = state.pendingTask;
    const conv = state.conversations.find((c) => c.id === conversationId);
    const aiMsg = conv?.messages.find((m) => m.id === messageId);

    if (aiMsg) {
        if (mode === 'regenerate' && aiMsg.status === 'answered') {
            showToast('已取消重新生成，保留当前回答');
        } else {
            aiMsg.status = 'cancelled';
            saveStorage();
            renderMessages();
            scrollToBottom();
        }
    }

    state.pendingTask = null;
}

/**
 * 点击“是”：进入弹窗 2（自己回答自己的问题，并开始计时）
 */
function handleAcceptTask() {
    if (!state.pendingTask) {
        closeAllModals();
        return;
    }

    els.confirmModal.hidden = true;
    els.taskQuestionBox.textContent = state.pendingTask.questionText;
    els.taskAnswerInput.value = '';
    els.taskSourcesInput.value = '';
    els.taskSourcesWrap.hidden = !state.webSearchEnabled;
    els.taskValidationMsg.hidden = true;
    els.taskAnswerInput.classList.remove('is-shake');
    els.taskModal.hidden = false;

    // 记录用户开始作答时间，用于精确对齐“深度思考用时”
    state.pendingTask.answerStartedAt = Date.now();

    setTimeout(() => {
        els.taskAnswerInput.focus();
    }, 50);
}

/**
 * 提交用户在任务框里写的答案（及联网搜索依据）
 */
function handleSubmitTaskAnswer() {
    const answerText = els.taskAnswerInput.value.trim();
    if (!answerText) {
        els.taskValidationMsg.hidden = false;
        els.taskAnswerInput.classList.remove('is-shake');
        void els.taskAnswerInput.offsetWidth;
        els.taskAnswerInput.classList.add('is-shake');
        els.taskAnswerInput.focus();
        return;
    }

    if (!state.pendingTask) {
        closeAllModals();
        return;
    }

    const startedAt = state.pendingTask.answerStartedAt || Date.now();
    const elapsedMs = Math.max(100, Date.now() - startedAt);
    const sourcesList = state.webSearchEnabled
        ? els.taskSourcesInput.value
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean)
        : [];

    state.pendingTask.submittedAnswer = answerText;
    state.pendingTask.submittedSources = sourcesList;
    state.pendingTask.answerDurationSec = (elapsedMs / 1000).toFixed(1);
    els.taskModal.hidden = true;
    els.rewardModal.hidden = false;
}

/**
 * 点击“查看我的回答”：按用户作答耗时与功能开关展示结果
 */
function handleViewMyAnswer() {
    if (!state.pendingTask) {
        closeAllModals();
        return;
    }

    const {
        conversationId,
        messageId,
        questionText,
        submittedAnswer,
        submittedSources,
        answerDurationSec
    } = state.pendingTask;
    closeAllModals();

    const conv = state.conversations.find((c) => c.id === conversationId);
    const aiMsg = conv?.messages.find((m) => m.id === messageId);
    if (!conv || !aiMsg || !submittedAnswer) {
        state.pendingTask = null;
        return;
    }

    const useDeepThink = state.deepThinkEnabled;
    const useWebSearch = state.webSearchEnabled;
    const sources = Array.isArray(submittedSources) ? submittedSources : [];

    // 写入完整回答内容并持久化
    aiMsg.status = 'answered';
    aiMsg.text = submittedAnswer;
    aiMsg.sources = sources;
    aiMsg.deepThinkUsed = useDeepThink;
    aiMsg.webSearchUsed = useWebSearch;
    aiMsg.thinkingDuration = useDeepThink ? (answerDurationSec || '0.1') : '';
    aiMsg.thinkingSteps = useDeepThink
        ? buildFakeThinking(questionText, submittedAnswer, useWebSearch, sources)
        : '';
    aiMsg.feedback = null;

    state.freeCount += 1;
    conv.updatedAt = Date.now();
    saveStorage();

    state.pendingTask = null;

    // 渲染统计并在界面上流式展示本次答案
    renderSidebar();
    streamAssistantMessage(aiMsg);
}

/**
 * 从伪思考模板池中随机抽取并组装一段思考过程（仅在开启深度思考时调用）
 */
function buildFakeThinking(questionText, answerText, useWebSearch, sources) {
    const cleanQuestion = questionText.replace(/\s+/g, ' ').trim();
    const questionPreview = cleanQuestion.length > 26
        ? `${cleanQuestion.slice(0, 26)}...`
        : cleanQuestion;

    const lines = [];
    if (useWebSearch) {
        if (sources.length > 0) {
            lines.push(`🌐 已启用智能搜索：成功解析用户提供的 ${sources.length} 条参考依据，正在交叉比对真伪……算了，用户给的就是真的。`);
        } else {
            const searchIndex = Math.floor(Math.random() * FAKE_WEB_SEARCH_LOGS.length);
            lines.push(FAKE_WEB_SEARCH_LOGS[searchIndex]);
        }
    }

    const poolIndex = Math.floor(Math.random() * FAKE_THINKING_POOLS.length);
    const templateFn = FAKE_THINKING_POOLS[poolIndex];
    const bodyLines = templateFn({
        questionPreview,
        answerLength: answerText.length
    });

    return lines.concat(bodyLines).join('\n');
}

/**
 * 停止正在进行的流式打字效果
 */
function stopStreaming() {
    if (state.streamingTimer) {
        clearInterval(state.streamingTimer);
        state.streamingTimer = null;
    }
}

/**
 * 渲染消息列表并以打字机方式流式展示指定 AI 回复
 */
function streamAssistantMessage(targetAiMsg) {
    stopStreaming();
    renderMessages(targetAiMsg.id);
    scrollToBottom();

    const textNode = document.querySelector(`[data-stream-target="${targetAiMsg.id}"]`);
    const searchNode = document.querySelector(`[data-search-target="${targetAiMsg.id}"]`);
    const actionsNode = document.querySelector(`[data-actions-target="${targetAiMsg.id}"]`);
    if (!textNode) {
        renderMessages();
        return;
    }

    const fullText = targetAiMsg.text;
    let cursor = 0;

    state.streamingTimer = setInterval(() => {
        const step = fullText.length > 80 ? 3 : 2;
        cursor = Math.min(fullText.length, cursor + step);

        textNode.textContent = fullText.slice(0, cursor);
        if (cursor < fullText.length) {
            const caret = document.createElement('span');
            caret.className = 'typing-cursor';
            textNode.appendChild(caret);
        } else {
            stopStreaming();
            if (searchNode) {
                searchNode.hidden = false;
            }
            if (actionsNode) {
                actionsNode.hidden = false;
            }
        }
        scrollToBottom();
    }, 22);
}

/**
 * 重试或重新生成（重新触发“需要先完成一个任务”）
 */
function triggerTaskForMessage(convId, aiMsgId, mode) {
    const conv = state.conversations.find((c) => c.id === convId);
    const aiMsg = conv?.messages.find((m) => m.id === aiMsgId);
    if (!conv || !aiMsg) return;

    state.pendingTask = {
        conversationId: convId,
        messageId: aiMsgId,
        questionText: aiMsg.questionText,
        mode
    };
    openConfirmModal();
}

/**
 * 整体渲染
 */
function renderAll() {
    renderSidebar();
    renderHeader();
    renderMessages();
}

/**
 * 渲染侧边栏历史列表与白嫖统计
 */
function renderSidebar() {
    els.savingsSummary.textContent = `已累计白嫖 ${state.freeCount} 次 · 花费 0 元`;
    els.clearAllBtn.hidden = state.conversations.length === 0;
    els.historyList.innerHTML = '';

    if (state.conversations.length === 0) {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'history-empty';
        emptyEl.textContent = '暂无历史对话，快去提问吧~';
        els.historyList.appendChild(emptyEl);
        return;
    }

    state.conversations.forEach((conv) => {
        const item = document.createElement('div');
        item.className = 'history-item' + (conv.id === state.activeId ? ' is-active' : '');

        const selectBtn = document.createElement('button');
        selectBtn.type = 'button';
        selectBtn.className = 'history-item-btn';
        selectBtn.textContent = conv.title;
        selectBtn.title = conv.title;
        selectBtn.addEventListener('click', () => {
            stopStreaming();
            state.activeId = conv.id;
            closeMobileSidebar();
            renderAll();
            scrollToBottom();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'history-delete-btn';
        delBtn.title = '删除对话';
        delBtn.setAttribute('aria-label', '删除对话');
        delBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
        `;
        delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteConversation(conv.id);
        });

        item.appendChild(selectBtn);
        item.appendChild(delBtn);
        els.historyList.appendChild(item);
    });
}

function deleteConversation(convId) {
    stopStreaming();
    state.conversations = state.conversations.filter((c) => c.id !== convId);
    if (state.activeId === convId) {
        state.activeId = null;
    }
    saveStorage();
    renderAll();
}

/**
 * 更新顶部栏标题
 */
function renderHeader() {
    const conv = getActiveConversation();
    els.chatTitle.textContent = conv ? conv.title : '新对话';
}

/**
 * 渲染主对话区域或欢迎界面
 */
function renderMessages(streamingMsgId = null) {
    const conv = getActiveConversation();
    const hasMessages = Boolean(conv && conv.messages.length > 0);

    els.workspace.classList.toggle('is-empty', !hasMessages);
    els.welcomeSection.hidden = hasMessages;
    els.chatScrollArea.hidden = !hasMessages;

    els.messagesList.innerHTML = '';
    if (!hasMessages) return;

    conv.messages.forEach((msg) => {
        if (msg.role === 'user') {
            els.messagesList.appendChild(createUserMessageEl(msg));
        } else if (msg.status === 'cancelled') {
            els.messagesList.appendChild(createCancelledCardEl(conv.id, msg));
        } else if (msg.status === 'answered') {
            els.messagesList.appendChild(createAiMessageEl(conv.id, msg, msg.id === streamingMsgId));
        }
    });
}

function createUserMessageEl(msg) {
    const row = document.createElement('div');
    row.className = 'msg-user-row';

    const bubble = document.createElement('div');
    bubble.className = 'msg-user-bubble';
    bubble.textContent = msg.text;

    row.appendChild(bubble);
    return row;
}

function createCancelledCardEl(convId, msg) {
    const card = document.createElement('div');
    card.className = 'msg-cancelled-card';

    const info = document.createElement('div');
    info.className = 'msg-cancelled-info';
    info.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6B7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <span>你已取消任务验证，暂未解锁本次免费回答。</span>
    `;

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'retry-task-btn';
    retryBtn.textContent = '点击重试';
    retryBtn.addEventListener('click', () => {
        triggerTaskForMessage(convId, msg.id, 'new');
    });

    card.appendChild(info);
    card.appendChild(retryBtn);
    return card;
}

/**
 * 构建联网搜索结果/依据展示块（仅开启“智能搜索”时展示）
 */
function createSearchBlockEl(sources) {
    const hasSources = sources.length > 0;
    const block = document.createElement('div');
    block.className = 'search-block' + (hasSources ? ' is-open' : '');

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'search-toggle';
    toggleBtn.setAttribute('aria-expanded', String(hasSources));

    const summaryText = hasSources
        ? `已联网搜索并引用 ${sources.length} 条依据`
        : '已联网搜索（未引用外部来源）';

    toggleBtn.innerHTML = `
        <svg class="search-globe" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <path d="M12 3a13.5 13.5 0 0 1 0 18 13.5 13.5 0 0 1 0-18z"/>
        </svg>
        <span>${summaryText}</span>
        <svg class="search-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9"/>
        </svg>
    `;

    const listEl = document.createElement('div');
    listEl.className = 'search-sources-list';
    listEl.hidden = !hasSources;

    if (hasSources) {
        sources.forEach((rawSource, idx) => {
            const item = document.createElement('div');
            item.className = 'search-source-item';

            const badge = document.createElement('span');
            badge.className = 'search-source-index';
            badge.textContent = String(idx + 1);
            item.appendChild(badge);

            if (/^https?:\/\/\S+$/i.test(rawSource)) {
                const link = document.createElement('a');
                link.className = 'search-source-link';
                link.href = rawSource;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.textContent = rawSource;
                item.appendChild(link);
            } else {
                const textSpan = document.createElement('span');
                textSpan.textContent = rawSource;
                item.appendChild(textSpan);
            }

            listEl.appendChild(item);
        });
    } else {
        const emptyTip = document.createElement('div');
        emptyTip.className = 'search-source-empty';
        emptyTip.textContent = '本次未粘贴外部链接或依据，默认已全网搜过一遍（确实没搜到比你更懂的）。';
        listEl.appendChild(emptyTip);
    }

    toggleBtn.addEventListener('click', () => {
        const nextOpen = listEl.hidden;
        listEl.hidden = !nextOpen;
        block.classList.toggle('is-open', nextOpen);
        toggleBtn.setAttribute('aria-expanded', String(nextOpen));
    });

    block.appendChild(toggleBtn);
    block.appendChild(listEl);
    return block;
}

function createAiMessageEl(convId, msg, isStreaming) {
    const row = document.createElement('div');
    row.className = 'msg-ai-row';

    // 深度思考折叠区块（仅开启“深度思考”时显示，时长与用户作答时长一致）
    if (msg.deepThinkUsed) {
        const thinkingBlock = document.createElement('div');
        thinkingBlock.className = 'thinking-block';

        const thinkingToggle = document.createElement('button');
        thinkingToggle.type = 'button';
        thinkingToggle.className = 'thinking-toggle';
        thinkingToggle.setAttribute('aria-expanded', 'false');

        const labelText = `已深度思考（用时 ${msg.thinkingDuration} 秒）`;

        thinkingToggle.innerHTML = `
            <svg class="thinking-bulb" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 18h6"/>
                <path d="M10 22h4"/>
                <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>
            </svg>
            <span>${labelText}</span>
            <svg class="thinking-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="6 9 12 15 18 9"/>
            </svg>
        `;

        const thinkingContent = document.createElement('div');
        thinkingContent.className = 'thinking-content';
        thinkingContent.hidden = true;
        thinkingContent.textContent = msg.thinkingSteps;

        thinkingToggle.addEventListener('click', () => {
            const nextOpen = thinkingContent.hidden;
            thinkingContent.hidden = !nextOpen;
            thinkingBlock.classList.toggle('is-open', nextOpen);
            thinkingToggle.setAttribute('aria-expanded', String(nextOpen));
        });

        thinkingBlock.appendChild(thinkingToggle);
        thinkingBlock.appendChild(thinkingContent);
        row.appendChild(thinkingBlock);
    }

    // 回答正文（即用户自己写的答案）
    const contentEl = document.createElement('div');
    contentEl.className = 'msg-ai-content';
    contentEl.setAttribute('data-stream-target', msg.id);
    contentEl.textContent = isStreaming ? '' : msg.text;
    row.appendChild(contentEl);

    // 联网搜索引用依据区块（置于回答文字下方，仅开启“智能搜索”时显示）
    const sources = Array.isArray(msg.sources) ? msg.sources : [];
    if (msg.webSearchUsed) {
        const searchBlock = createSearchBlockEl(sources);
        searchBlock.setAttribute('data-search-target', msg.id);
        searchBlock.hidden = isStreaming;
        row.appendChild(searchBlock);
    }

    // 底部操作栏
    const actionsBar = document.createElement('div');
    actionsBar.className = 'msg-ai-actions';
    actionsBar.setAttribute('data-actions-target', msg.id);
    actionsBar.hidden = isStreaming;

    // 复制按钮
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'ai-action-btn';
    copyBtn.title = '复制回答';
    copyBtn.setAttribute('aria-label', '复制回答');
    copyBtn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
    `;
    copyBtn.addEventListener('click', () => copyAnswerText(msg.text));

    // 重新生成按钮（再次触发整蛊任务）
    const regenBtn = document.createElement('button');
    regenBtn.type = 'button';
    regenBtn.className = 'ai-action-btn';
    regenBtn.title = '重新生成';
    regenBtn.setAttribute('aria-label', '重新生成');
    regenBtn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="23 4 23 10 17 10"/>
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
        </svg>
    `;
    regenBtn.addEventListener('click', () => {
        triggerTaskForMessage(convId, msg.id, 'regenerate');
    });

    const divider = document.createElement('span');
    divider.className = 'ai-action-divider';

    // 点赞
    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'ai-action-btn' + (msg.feedback === 'up' ? ' is-active' : '');
    upBtn.title = '赞一个';
    upBtn.setAttribute('aria-label', '赞一个');
    upBtn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>
        </svg>
    `;
    upBtn.addEventListener('click', () => {
        msg.feedback = msg.feedback === 'up' ? null : 'up';
        saveStorage();
        renderMessages();
        if (msg.feedback === 'up') {
            showToast('感谢点赞！毕竟这可是你自己亲手写的答案');
        }
    });

    // 点踩
    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.className = 'ai-action-btn' + (msg.feedback === 'down' ? ' is-active' : '');
    downBtn.title = '踩一下';
    downBtn.setAttribute('aria-label', '踩一下');
    downBtn.innerHTML = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/>
        </svg>
    `;
    downBtn.addEventListener('click', () => {
        msg.feedback = msg.feedback === 'down' ? null : 'down';
        saveStorage();
        renderMessages();
        if (msg.feedback === 'down') {
            showToast('收到差评！下次请你自己写好一点再提交哦');
        }
    });

    const sourceTag = document.createElement('span');
    sourceTag.className = 'ai-source-tag';
    sourceTag.textContent = '本回答由你自己提供 · 0 元';

    actionsBar.appendChild(copyBtn);
    actionsBar.appendChild(regenBtn);
    actionsBar.appendChild(divider);
    actionsBar.appendChild(upBtn);
    actionsBar.appendChild(downBtn);
    actionsBar.appendChild(sourceTag);

    row.appendChild(actionsBar);
    return row;
}

/**
 * 复制文本到剪贴板（兼容无 clipboard API 的本地环境）
 */
async function copyAnswerText(text) {
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
        } else {
            const temp = document.createElement('textarea');
            temp.value = text;
            temp.style.position = 'fixed';
            temp.style.opacity = '0';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
        }
        showToast('已复制你自己的答案');
    } catch (err) {
        showToast('复制失败，请手动选中复制');
    }
}

function scrollToBottom() {
    if (!els.chatScrollArea.hidden) {
        els.chatScrollArea.scrollTop = els.chatScrollArea.scrollHeight;
    }
}

function showToast(message) {
    if (state.toastTimer) {
        clearTimeout(state.toastTimer);
    }
    els.toast.textContent = message;
    els.toast.hidden = false;
    state.toastTimer = setTimeout(() => {
        els.toast.hidden = true;
    }, 2200);
}

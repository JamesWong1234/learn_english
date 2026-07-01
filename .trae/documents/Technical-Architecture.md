# 英语学习助手 - 技术架构文档

## 1. 架构设计

```mermaid
flowchart TB
    subgraph Frontend["前端层"]
        A["React 18 SPA"]
        B["React Router v6"]
        C["TailwindCSS 3"]
        D["Framer Motion 动效"]
    end

    subgraph StateMgmt["状态管理"]
        E["React Context + useReducer"]
        F["LocalStorage 持久化"]
    end

    subgraph Data["数据层"]
        G["JSON 数据文件"]
        H["预置表达库数据"]
        I["用户学习记录"]
    end

    A --> B
    A --> C
    A --> D
    A --> E
    E --> F
    F --> G
    H --> A
    I --> F
```

本应用采用纯前端架构，无需后端服务。所有数据通过 LocalStorage 持久化存储，预置表达库数据以 JSON 文件形式内嵌。

## 2. 技术描述

- **前端框架**: React 18 + TypeScript
- **样式方案**: TailwindCSS 3
- **构建工具**: Vite 5
- **路由**: React Router v6
- **动效**: Framer Motion
- **图表**: Recharts
- **数据存储**: LocalStorage + 预置 JSON 数据
- **字体**: Google Fonts (Playfair Display + Source Sans Pro + Noto Serif SC)

## 3. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 首页/仪表盘 | 学习概览、每日一表达、快速入口 |
| `/library` | 表达库 | 浏览、搜索、筛选所有表达 |
| `/library/add` | 添加表达 | 录入新的英语表达 |
| `/flashcard` | 闪卡复习 | 间隔重复闪卡复习 |
| `/quiz` | 测验中心 | 选择题、填空题、匹配题 |
| `/quiz/result/:id` | 测验结果 | 展示本次测验详情 |
| `/stats` | 学习统计 | 掌握度分布、学习日历、趋势图 |
| `/discover` | 灵感推荐 | 推荐新的地道表达 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    Expression {
        string id PK "表达唯一ID"
        string english "英文表达"
        string chinese "中文释义"
        string scene "场景分类"
        string subScene "子场景"
        string difficulty "难度: beginner/intermediate/advanced"
        string example "例句"
        string exampleCn "例句中文翻译"
        string note "用法笔记"
        string[] tags "标签列表"
        string createdAt "创建时间"
    }

    ReviewRecord {
        string id PK "记录ID"
        string expressionId FK "关联表达ID"
        string masteryLevel "掌握度: 0-3"
        string nextReviewDate "下次复习日期"
        string intervalDays "复习间隔天数"
        string easeFactor "难度系数"
        string reviewedAt "复习时间"
    }

    QuizRecord {
        string id PK "测验ID"
        string quizType "测验类型: choice/fill/match"
        string scope "测验范围"
        number totalQuestions "题目总数"
        number correctCount "正确数"
        string completedAt "完成时间"
        number durationSeconds "用时秒数"
    }

    QuizQuestion {
        string id PK "题目ID"
        string quizId FK "关联测验ID"
        string expressionId FK "关联表达ID"
        string questionType "题目类型"
        string userAnswer "用户答案"
        boolean isCorrect "是否正确"
    }

    DailyLog {
        string date PK "日期 YYYY-MM-DD"
        number newExpressions "新增表达数"
        number reviewedCount "复习次数"
        number quizCount "测验次数"
        number streakDays "连续天数"
    }

    Expression ||--o{ ReviewRecord : "has"
    QuizRecord ||--o{ QuizQuestion : "contains"
    Expression ||--o{ QuizQuestion : "referenced"
```

### 4.2 场景分类体系

```
工作 (work)
├── 会议 (meeting) - 开会、讨论、头脑风暴
├── 邮件 (email) - 写邮件、回复邮件
├── 汇报 (presentation) - 做报告、演示、汇报进展
├── 协作 (collaboration) - 团队合作、沟通需求
├── 面试 (interview) - 求职面试、绩效面谈
└── 日常办公 (office) - 茶水间闲聊、办公用语

生活 (life)
├── 日常对话 (daily) - 打招呼、闲聊、道别
├── 旅行 (travel) - 问路、订票、酒店入住
├── 餐饮 (dining) - 点餐、评价食物、结账
├── 社交 (social) - 聚会、约会、交友
├── 购物 (shopping) - 询价、试穿、退换货
└── 情感表达 (emotion) - 表达感受、安慰、鼓励
```

### 4.3 间隔重复算法

采用改良版 SM-2 算法：

```typescript
interface SM2State {
  easeFactor: number;    // 难度系数，初始 2.5
  intervalDays: number;  // 复习间隔
  repetitions: number;   // 连续成功次数
  nextReviewDate: string; // 下次复习日期
}

// 用户评价质量 q: 0-3
// 0 = 不认识, 1 = 有印象, 2 = 基本掌握, 3 = 完全掌握
function updateSM2(state: SM2State, q: number): SM2State {
  if (q < 2) {
    // 重置：间隔归1，连续次数归0
    return { ...state, intervalDays: 1, repetitions: 0 };
  }
  const newReps = state.repetitions + 1;
  let newInterval: number;
  if (newReps === 1) newInterval = 1;
  else if (newReps === 2) newInterval = 3;
  else newInterval = Math.round(state.intervalDays * state.easeFactor);

  const newEase = Math.max(1.3, state.easeFactor + 0.1 - (3 - q) * (0.08 + (3 - q) * 0.02));
  return {
    easeFactor: newEase,
    intervalDays: newInterval,
    repetitions: newReps,
    nextReviewDate: addDays(new Date(), newInterval).toISOString(),
  };
}
```

## 5. 预置数据

应用内预置约 60-80 条精选英语表达，覆盖所有场景分类，按难度递进：

- **初级 (beginner)**: 约 25 条，如日常打招呼、简单办公用语
- **中级 (intermediate)**: 约 25 条，如会议表达、社交用语
- **高级 (advanced)**: 约 20 条，如地道习语、高级表达

示例数据：

```json
{
  "id": "work-meeting-001",
  "english": "Let's circle back on this.",
  "chinese": "我们稍后再回到这个话题。",
  "scene": "work",
  "subScene": "meeting",
  "difficulty": "intermediate",
  "example": "That's a great point. Let's circle back on it after we finish the agenda.",
  "exampleCn": "说得好。我们等议程结束后再回来讨论这个。",
  "note": "常用于会议中暂时搁置某个话题，表示稍后会再讨论。比 'let's discuss this later' 更地道。",
  "tags": ["会议", "讨论", "常用"]
}
```

## 6. 项目结构

```
learn_English/
├── public/
│   └── data/
│       └── expressions.json    # 预置表达库数据
├── src/
│   ├── components/
│   │   ├── Layout/             # 布局组件（侧边栏、顶栏）
│   │   ├── ExpressionCard/    # 表达卡片组件
│   │   ├── FlashCard/         # 闪卡组件
│   │   ├── QuizComponents/    # 测验相关组件
│   │   ├── Stats/             # 统计图表组件
│   │   └── common/            # 通用组件
│   ├── contexts/
│   │   └── AppContext.tsx      # 全局状态管理
│   ├── data/
│   │   ├── types.ts           # TypeScript 类型定义
│   │   ├── scenes.ts          # 场景分类定义
│   │   └── seed.ts            # 预置数据加载
│   ├── hooks/
│   │   ├── useExpressions.ts  # 表达库操作 hook
│   │   ├── useReview.ts       # 复习相关 hook
│   │   ├── useQuiz.ts         # 测验相关 hook
│   │   └── useStats.ts        # 统计相关 hook
│   ├── pages/
│   │   ├── Home/              # 首页
│   │   ├── Library/           # 表达库
│   │   ├── AddExpression/     # 添加表达
│   │   ├── Flashcard/         # 闪卡复习
│   │   ├── Quiz/              # 测验中心
│   │   ├── Stats/             # 学习统计
│   │   └── Discover/          # 灵感推荐
│   ├── utils/
│   │   ├── sm2.ts             # 间隔重复算法
│   │   ├── quizGenerator.ts   # 题目生成器
│   │   └── storage.ts         # LocalStorage 工具
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

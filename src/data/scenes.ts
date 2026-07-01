export interface Scene {
  id: string;
  name: string;
  icon: string;
  subScenes: SubScene[];
}

export interface SubScene {
  id: string;
  name: string;
  description: string;
}

export const scenes: Scene[] = [
  {
    id: 'work',
    name: '工作',
    icon: 'Briefcase',
    subScenes: [
      { id: 'meeting', name: '会议', description: '开会、讨论、头脑风暴' },
      { id: 'email', name: '邮件', description: '写邮件、回复邮件' },
      { id: 'presentation', name: '汇报', description: '做报告、演示、汇报进展' },
      { id: 'collaboration', name: '协作', description: '团队合作、沟通需求' },
      { id: 'interview', name: '面试', description: '求职面试、绩效面谈' },
      { id: 'office', name: '日常办公', description: '茶水间闲聊、办公用语' },
    ],
  },
  {
    id: 'life',
    name: '生活',
    icon: 'Home',
    subScenes: [
      { id: 'daily', name: '日常对话', description: '打招呼、闲聊、道别' },
      { id: 'travel', name: '旅行', description: '问路、订票、酒店入住' },
      { id: 'dining', name: '餐饮', description: '点餐、评价食物、结账' },
      { id: 'social', name: '社交', description: '聚会、约会、交友' },
      { id: 'shopping', name: '购物', description: '询价、试穿、退换货' },
      { id: 'emotion', name: '情感表达', description: '表达感受、安慰、鼓励' },
    ],
  },
];

export const getSceneById = (sceneId: string): Scene | undefined => {
  return scenes.find(s => s.id === sceneId);
};

export const getSubSceneById = (sceneId: string, subSceneId: string): SubScene | undefined => {
  const scene = getSceneById(sceneId);
  return scene?.subScenes.find(ss => ss.id === subSceneId);
};

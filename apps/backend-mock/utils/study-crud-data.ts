import { faker } from '@faker-js/faker';

export interface StudyCrudItem {
  content: string;
  createdAt: string;
  id: string;
  status: 'done' | 'todo';
  title: string;
  updatedAt: string;
}

export interface StudyCrudPayload {
  content?: string;
  status?: 'done' | 'todo';
  title?: string;
}

function nowText() {
  return new Date().toLocaleString('zh-CN');
}

function seedList(count: number) {
  return Array.from({ length: count }, () => {
    const time = nowText();
    return {
      content: faker.lorem.sentence(),
      createdAt: time,
      id: faker.string.uuid(),
      status: faker.helpers.arrayElement(['todo', 'done']),
      title: faker.helpers.arrayElement([
        '学习 script setup',
        '理解 Pinia store',
        '掌握 Router 4 守卫',
        '练习 ref/computed/watch',
      ]),
      updatedAt: time,
    } satisfies StudyCrudItem;
  });
}

const studyCrudList: StudyCrudItem[] = seedList(4);

export function createStudyCrudItem(payload: StudyCrudPayload) {
  const time = nowText();
  const newItem: StudyCrudItem = {
    content: payload.content || '待补充学习笔记',
    createdAt: time,
    id: faker.string.uuid(),
    status: payload.status || 'todo',
    title: payload.title || '未命名任务',
    updatedAt: time,
  };
  studyCrudList.unshift(newItem);
  return newItem;
}

export function deleteStudyCrudItem(id: string) {
  const index = studyCrudList.findIndex((item) => item.id === id);
  if (index < 0) {
    return false;
  }
  studyCrudList.splice(index, 1);
  return true;
}

export function getStudyCrudList() {
  return studyCrudList;
}

export function updateStudyCrudItem(id: string, payload: StudyCrudPayload) {
  const target = studyCrudList.find((item) => item.id === id);
  if (!target) {
    return null;
  }
  if (typeof payload.title === 'string') {
    target.title = payload.title;
  }
  if (typeof payload.content === 'string') {
    target.content = payload.content;
  }
  if (payload.status === 'todo' || payload.status === 'done') {
    target.status = payload.status;
  }
  target.updatedAt = nowText();
  return target;
}

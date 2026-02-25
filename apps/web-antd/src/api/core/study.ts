import { requestClient } from '#/api/request';

export interface Vue3PracticeTip {
  keyPoint: string;
  title: string;
  vue2: string;
  vue3: string;
}

export async function getVue3PracticeTipsApi() {
  return requestClient.get<Vue3PracticeTip[]>('/study/vue3');
}

export interface Vue3PracticeTaskItem {
  content: string;
  createdAt: string;
  id: string;
  status: 'done' | 'todo';
  title: string;
  updatedAt: string;
}

export interface Vue3PracticeTaskPayload {
  content: string;
  status: 'done' | 'todo';
  title: string;
}

export async function getVue3PracticeTaskListApi() {
  return requestClient.get<Vue3PracticeTaskItem[]>('/study/vue3-crud');
}

export async function createVue3PracticeTaskApi(data: Vue3PracticeTaskPayload) {
  return requestClient.post<Vue3PracticeTaskItem>('/study/vue3-crud', data);
}

export async function updateVue3PracticeTaskApi(
  id: string,
  data: Vue3PracticeTaskPayload,
) {
  return requestClient.put<Vue3PracticeTaskItem>(`/study/vue3-crud/${id}`, data);
}

export async function deleteVue3PracticeTaskApi(id: string) {
  return requestClient.delete<null>(`/study/vue3-crud/${id}`);
}

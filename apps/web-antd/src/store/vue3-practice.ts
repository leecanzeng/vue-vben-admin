import type { Vue3PracticeTaskPayload } from '#/api';

import { ref } from 'vue';

import { defineStore } from 'pinia';

import {
  createVue3PracticeTaskApi,
  deleteVue3PracticeTaskApi,
  getVue3PracticeTaskListApi,
  getVue3PracticeTipsApi,
  updateVue3PracticeTaskApi,
} from '#/api';

export const useVue3PracticeStore = defineStore('vue3-practice', () => {
  const loadedAt = ref('');
  const loading = ref(false);
  const tips = ref<Awaited<ReturnType<typeof getVue3PracticeTipsApi>>>([]);
  const taskList = ref<Awaited<ReturnType<typeof getVue3PracticeTaskListApi>>>(
    [],
  );
  const taskLoading = ref(false);

  async function fetchTips() {
    try {
      loading.value = true;
      tips.value = await getVue3PracticeTipsApi();
      loadedAt.value = new Date().toLocaleString('zh-CN');
    } finally {
      loading.value = false;
    }
  }

  async function fetchTaskList() {
    try {
      taskLoading.value = true;
      taskList.value = await getVue3PracticeTaskListApi();
    } finally {
      taskLoading.value = false;
    }
  }

  async function createTask(payload: Vue3PracticeTaskPayload) {
    await createVue3PracticeTaskApi(payload);
    await fetchTaskList();
  }

  async function updateTask(id: string, payload: Vue3PracticeTaskPayload) {
    await updateVue3PracticeTaskApi(id, payload);
    await fetchTaskList();
  }

  async function deleteTask(id: string) {
    await deleteVue3PracticeTaskApi(id);
    await fetchTaskList();
  }

  function reset() {
    loadedAt.value = '';
    tips.value = [];
    taskList.value = [];
  }

  return {
    createTask,
    deleteTask,
    fetchTips,
    fetchTaskList,
    loadedAt,
    loading,
    reset,
    taskList,
    taskLoading,
    tips,
    updateTask,
  };
});

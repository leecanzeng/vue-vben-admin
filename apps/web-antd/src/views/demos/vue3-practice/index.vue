<script lang="ts" setup>
import type { Vue3PracticeTaskItem, Vue3PracticeTaskPayload } from '#/api';

import { computed, onMounted, reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Button,
  Card,
  Empty,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';
import { storeToRefs } from 'pinia';

import { useVue3PracticeStore } from '#/store';

defineOptions({ name: 'Vue3PracticeDemo' });

const practiceStore = useVue3PracticeStore();
const { loadedAt, loading, taskList, taskLoading, tips } =
  storeToRefs(practiceStore);

const formState = reactive<Vue3PracticeTaskPayload>({
  content: '',
  status: 'todo',
  title: '',
});
const editOpen = ref(false);
const editTargetId = ref('');
const editState = reactive<Vue3PracticeTaskPayload>({
  content: '',
  status: 'todo',
  title: '',
});

const statusOptions = [
  { label: '待完成', value: 'todo' },
  { label: '已完成', value: 'done' },
];

const summaryText = computed(() => {
  if (!loadedAt.value) {
    return '点击“加载练习数据”后开始学习。';
  }
  return `已加载 ${tips.value.length} 条练习建议，更新时间：${loadedAt.value}`;
});

function resetForm() {
  formState.title = '';
  formState.content = '';
  formState.status = 'todo';
}

function openEditModal(record: Vue3PracticeTaskItem) {
  editTargetId.value = record.id;
  editState.title = record.title;
  editState.content = record.content;
  editState.status = record.status;
  editOpen.value = true;
}

async function handleReloadTips() {
  await practiceStore.fetchTips();
}

async function handleReloadTable() {
  await practiceStore.fetchTaskList();
}

async function handleCreateSubmit() {
  if (!formState.title.trim()) {
    message.warning('标题不能为空');
    return;
  }
  await practiceStore.createTask({ ...formState });
  message.success('新增成功');
  resetForm();
}

async function handleEditSubmit() {
  if (!editTargetId.value) {
    return;
  }
  if (!editState.title.trim()) {
    message.warning('标题不能为空');
    return;
  }
  await practiceStore.updateTask(editTargetId.value, { ...editState });
  message.success('更新成功');
  editOpen.value = false;
}

async function handleDelete(id: string) {
  await practiceStore.deleteTask(id);
  message.success('删除成功');
}

function statusColor(status: Vue3PracticeTaskItem['status']) {
  return status === 'done' ? 'success' : 'warning';
}

function statusText(status: Vue3PracticeTaskItem['status']) {
  return status === 'done' ? '已完成' : '待完成';
}

onMounted(async () => {
  await Promise.all([handleReloadTips(), handleReloadTable()]);
});
</script>

<template>
  <Page
    description="通过一个可运行页面串起 Vue3 常见能力：API、Pinia、组合式 API、路由页面组织。"
    title="Vue3 迁移实战练习"
  >
    <Card class="mb-5">
      <Space>
        <Button type="primary" :loading="loading" @click="handleReloadTips">
          加载练习数据
        </Button>
        <Button :loading="taskLoading" @click="handleReloadTable">
          刷新表格
        </Button>
        <Tag color="processing">{{ summaryText }}</Tag>
      </Space>
    </Card>

    <template v-if="tips.length > 0">
      <Card
        v-for="(item, index) in tips"
        :key="item.title"
        :title="`${index + 1}. ${item.title}`"
        class="mb-4"
      >
        <p><strong>Vue2:</strong> {{ item.vue2 }}</p>
        <p><strong>Vue3:</strong> {{ item.vue3 }}</p>
        <Tag color="blue">{{ item.keyPoint }}</Tag>
      </Card>
    </template>
    <Card v-else class="mb-4">
      <Empty description="暂无数据，点击上方按钮重新加载。" />
    </Card>

    <Card class="mb-4" title="新增学习任务（POST）">
      <Form layout="vertical">
        <Form.Item label="标题" required>
          <Input
            v-model:value="formState.title"
            placeholder="例如：学习组合式 API"
          />
        </Form.Item>
        <Form.Item label="内容">
          <Input.TextArea
            v-model:value="formState.content"
            :rows="3"
            placeholder="填写你的学习计划或笔记"
          />
        </Form.Item>
        <Form.Item label="状态">
          <Select v-model:value="formState.status" :options="statusOptions" />
        </Form.Item>
        <Space>
          <Button
            type="primary"
            :loading="taskLoading"
            @click="handleCreateSubmit"
          >
            提交表单
          </Button>
          <Button @click="resetForm">清空</Button>
        </Space>
      </Form>
    </Card>

    <Card title="任务列表（GET/PUT/DELETE + 列表刷新）">
      <Table
        :data-source="taskList"
        :loading="taskLoading"
        :pagination="{ pageSize: 5 }"
        row-key="id"
      >
        <Table.Column title="标题" data-index="title" key="title" />
        <Table.Column title="内容" data-index="content" key="content" />
        <Table.Column title="状态" key="status">
          <template #default="{ record }">
            <Tag :color="statusColor(record.status)">
              {{ statusText(record.status) }}
            </Tag>
          </template>
        </Table.Column>
        <Table.Column title="更新时间" data-index="updatedAt" key="updatedAt" />
        <Table.Column title="操作" key="actions" :width="220">
          <template #default="{ record }">
            <Space>
              <Button size="small" @click="openEditModal(record)">编辑</Button>
              <Popconfirm
                title="确认删除该任务？"
                ok-text="确认"
                cancel-text="取消"
                @confirm="handleDelete(record.id)"
              >
                <Button danger size="small">删除</Button>
              </Popconfirm>
            </Space>
          </template>
        </Table.Column>
      </Table>
    </Card>

    <Modal
      v-model:open="editOpen"
      title="编辑任务"
      ok-text="保存"
      cancel-text="取消"
      @ok="handleEditSubmit"
    >
      <Form layout="vertical">
        <Form.Item label="标题" required>
          <Input v-model:value="editState.title" />
        </Form.Item>
        <Form.Item label="内容">
          <Input.TextArea v-model:value="editState.content" :rows="3" />
        </Form.Item>
        <Form.Item label="状态">
          <Select v-model:value="editState.status" :options="statusOptions" />
        </Form.Item>
      </Form>
    </Modal>
  </Page>
</template>

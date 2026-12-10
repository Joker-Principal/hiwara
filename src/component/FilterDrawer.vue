<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { tagFilter } from '../core/tagFilter';

const { t } = useI18n();
const filter = tagFilter();

interface Props {
  modelValue?: string | undefined; // 当前筛选的时间参数
  showDate?: boolean; // 搜索页没有日期筛选
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  showDate: true
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | undefined): void;
  (e: 'confirm', value: string | undefined): void;
}>();

const drawerVisible = ref(false);

// 日期选择器状态
const selectedYear = ref<string | number>('all'); // 'all' 表示全部年份
const selectedMonth = ref<number>(0); // 0 表示全年

// 标签草稿，点「应用」才写回 store
const includeTags = ref<string[]>([]);
const excludeTags = ref<string[]>([]);
const includeInput = ref('');
const excludeInput = ref('');

// 生成年份列表（全部年份 + 2014-今年）
const yearList = computed<{ title: string; value: string | number }[]>(() => {
  const currentYear = new Date().getFullYear();
  const years: { title: string; value: string | number }[] = [
    { title: t('home.dateFilter.allYears'), value: 'all' }
  ];
  for (let year = currentYear; year >= 2014; year--) {
    years.push({ title: String(year), value: year });
  }
  return years;
});

// 月份列表
const monthList = computed<{ title: string; value: number }[]>(() => {
  const months: { title: string; value: number }[] = [
    { title: t('home.dateFilter.fullYear'), value: 0 }
  ];
  for (let i = 1; i <= 12; i++) {
    months.push({ title: t(`home.dateFilter.months.${i}`), value: i });
  }
  return months;
});

const isMonthDisabled = computed(() => selectedYear.value === 'all');

// 打开抽屉时恢复当前筛选状态
function openDrawer() {
  if (props.showDate && props.modelValue) {
    const parts = props.modelValue.split('-');
    selectedYear.value = parseInt(parts[0]);
    selectedMonth.value = parts.length > 1 ? parseInt(parts[1]) : 0;
  } else {
    selectedYear.value = 'all';
    selectedMonth.value = 0;
  }
  includeTags.value = [...filter.include];
  excludeTags.value = [...filter.exclude];
  includeInput.value = '';
  excludeInput.value = '';
  drawerVisible.value = true;
}

// 生成时间参数字符串
function generateDateParam(): string | undefined {
  if (!props.showDate) return undefined;
  if (selectedYear.value === 'all') return undefined;
  if (selectedMonth.value === 0) return String(selectedYear.value);
  return `${selectedYear.value}-${selectedMonth.value}`;
}

function addTag(target: 'include' | 'exclude') {
  const input = target === 'include' ? includeInput : excludeInput;
  // tag id 是小写加下划线，把常见写法（大写、空格）归一化
  const tag = input.value.trim().toLowerCase().replace(/\s+/g, '_');
  const list = target === 'include' ? includeTags : excludeTags;
  if (tag && !list.value.includes(tag)) {
    list.value = [...list.value, tag];
  }
  input.value = '';
}

function removeTag(target: 'include' | 'exclude', tag: string) {
  const list = target === 'include' ? includeTags : excludeTags;
  list.value = list.value.filter((item) => item !== tag);
}

// 确认选择：标签与日期一起生效
function confirmSelection() {
  filter.setInclude(includeTags.value);
  filter.setExclude(excludeTags.value);
  const dateParam = generateDateParam();
  emit('update:modelValue', dateParam);
  emit('confirm', dateParam);
  drawerVisible.value = false;
}

// 重置选择：清空日期与标签
function resetSelection() {
  selectedYear.value = 'all';
  selectedMonth.value = 0;
  includeTags.value = [];
  excludeTags.value = [];
  includeInput.value = '';
  excludeInput.value = '';
}

// 暴露方法给父组件
defineExpose({
  openDrawer
});
</script>

<template>
  <v-bottom-sheet v-model="drawerVisible" inset>
    <v-sheet class="sheet">
      <div class="sheet-body">
        <div class="drawer-header">
          <h3 class="drawer-title">{{ t('filter.title') }}</h3>
          <v-btn icon variant="text" size="small" @click="drawerVisible = false">
            <font-awesome-icon icon="fa-solid fa-xmark" />
          </v-btn>
        </div>

        <v-divider class="mb-4"></v-divider>

        <div v-if="showDate" class="selector-container">
          <div class="selector-item">
            <label class="selector-label">{{ t('home.dateFilter.year') }}</label>
            <v-select
              v-model="selectedYear"
              :items="yearList"
              item-title="title"
              item-value="value"
              variant="outlined"
              density="comfortable"
              hide-details
              class="select"
            ></v-select>
          </div>
          <div class="selector-item">
            <label class="selector-label">{{ t('home.dateFilter.monthLabel') }}</label>
            <v-select
              v-model="selectedMonth"
              :items="monthList"
              :disabled="isMonthDisabled"
              item-title="title"
              item-value="value"
              variant="outlined"
              density="comfortable"
              hide-details
              class="select"
            ></v-select>
          </div>
        </div>

        <div class="tag-section">
          <label class="selector-label">{{ t('filter.includeTags') }}</label>
          <div class="tag-input">
            <v-text-field
              v-model="includeInput"
              :placeholder="t('filter.tagPlaceholder')"
              variant="outlined"
              density="comfortable"
              hide-details
              class="input"
              @keydown.enter.prevent="addTag('include')"
            ></v-text-field>
            <v-btn variant="tonal" color="#00796B" @click="addTag('include')">
              {{ t('filter.add') }}
            </v-btn>
          </div>
          <div v-if="includeTags.length" class="chips">
            <v-chip
              v-for="tag in includeTags"
              :key="tag"
              class="tag-chip"
            >
              <span class="chip-text">{{ tag }}</span>
              <button
                type="button"
                class="chip-remove"
                :aria-label="t('filter.removeTag')"
                @click.stop="removeTag('include', tag)"
              >✕</button>
            </v-chip>
          </div>
          <div class="hint">{{ t('filter.includeHint') }}</div>
        </div>

        <div class="tag-section">
          <label class="selector-label">{{ t('filter.excludeTags') }}</label>
          <div class="tag-input">
            <v-text-field
              v-model="excludeInput"
              :placeholder="t('filter.tagPlaceholder')"
              variant="outlined"
              density="comfortable"
              hide-details
              class="input"
              @keydown.enter.prevent="addTag('exclude')"
            ></v-text-field>
            <v-btn variant="tonal" color="#00796B" @click="addTag('exclude')">
              {{ t('filter.add') }}
            </v-btn>
          </div>
          <div v-if="excludeTags.length" class="chips">
            <v-chip
              v-for="tag in excludeTags"
              :key="tag"
              class="tag-chip exclude"
            >
              <span class="chip-text">{{ tag }}</span>
              <button
                type="button"
                class="chip-remove"
                :aria-label="t('filter.removeTag')"
                @click.stop="removeTag('exclude', tag)"
              >✕</button>
            </v-chip>
          </div>
          <div class="hint">{{ t('filter.excludeHint') }}</div>
        </div>
      </div>

      <div class="button-group">
        <v-btn
          block
          color="grey"
          variant="tonal"
          class="mb-2 reset-btn"
          size="large"
          @click="resetSelection"
        >
          {{ t('filter.clear') }}
        </v-btn>
        <v-btn block color="#00796B" size="large" @click="confirmSelection">
          {{ t('filter.apply') }}
        </v-btn>
      </div>
    </v-sheet>
  </v-bottom-sheet>
</template>

<style lang="scss" scoped>
.sheet {
  // 移动端底部可能被系统导航条/手势条覆盖，横屏时左右也可能有导航条/刘海；
  // 部分 WebView 的 env() 为 0，用固定值兜底。
  padding:
    16px
    calc(16px + env(safe-area-inset-right, 0px))
    calc(16px + max(env(safe-area-inset-bottom, 0px), 48px))
    calc(16px + env(safe-area-inset-left, 0px));
}

.sheet-body {
  max-height: 58vh;
  overflow-y: auto;
  overflow-x: hidden;
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;

  .drawer-title {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 500;
    color: var(--color-text-secondary);
  }
}

.selector-container {
  display: flex;
  gap: 16px;

  .selector-item {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
}

.selector-label {
  font-size: 0.9rem;
  color: var(--color-text-placeholder);
  font-weight: 500;
}

.select {
  :deep(.v-field) {
    background-color: var(--color-bg-section);
  }

  :deep(.v-label) {
    color: var(--color-text-placeholder) !important;
  }

  :deep(.v-select__selection) {
    color: var(--color-text-primary) !important;
  }

  :deep(.v-field__input) {
    color: var(--color-text-primary) !important;
  }
}

.tag-section {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;

  .tag-input {
    display: flex;
    align-items: center;
    gap: 8px;

    .input {
      flex: 1;
      min-width: 0;
    }
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .tag-chip {
    background-color: var(--color-bg-tag) !important;
    color: var(--color-text-primary) !important;
    border: 1px solid var(--color-bg-tag-border);
    opacity: 1;

    &.exclude {
      border-color: var(--color-error-text);
    }

    :deep(.v-chip__close) {
      color: var(--color-text-secondary) !important;
      opacity: 1;
    }

    :deep(.v-chip__close:hover) {
      color: var(--color-text-primary) !important;
    }

    .chip-text {
      margin-right: 2px;
    }

    // 自绘移除按钮：Vuetify 的 closable 图标太小且颜色不可控
    .chip-remove {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      margin-left: 6px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--color-text-primary);
      font-size: 14px;
      line-height: 1;
      cursor: pointer;

      &:hover {
        background: var(--color-bg-section-alt);
      }
    }
  }

  .hint {
    font-size: 0.8rem;
    color: var(--color-text-hint);
  }
}

.button-group {
  display: flex;
  flex-direction: column;
  margin-top: 16px;

  .reset-btn {
    :deep(.v-btn__content) {
      color: var(--color-text-muted) !important;
    }
  }
}
</style>

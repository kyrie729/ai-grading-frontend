<template>
  <div class="virtual-table">
    <!-- 表头 -->
    <div class="virtual-table-header" :style="{ width: '100%' }">
      <div class="virtual-table-row virtual-table-header-row">
        <div
          v-for="column in columns"
          :key="column.key"
          class="virtual-table-cell virtual-table-header-cell"
          :style="{ 
            width: column.width || 'auto',
            minWidth: column.minWidth || '80px',
            textAlign: column.align || 'left'
          }"
          @click="handleSort(column)"
        >
          <span>{{ column.title }}</span>
          <el-icon
            v-if="column.sortable"
            class="sort-icon"
            :class="{
              'sort-asc': sortColumn === column.key && sortOrder === 'asc',
              'sort-desc': sortColumn === column.key && sortOrder === 'desc'
            }"
          >
            <ArrowUp v-if="sortColumn === column.key && sortOrder === 'asc'" />
            <ArrowDown v-else-if="sortColumn === column.key && sortOrder === 'desc'" />
            <Sort v-else />
          </el-icon>
        </div>
      </div>
    </div>

    <!-- 表体 - 使用虚拟滚动 -->
    <VirtualScroll
      :items="sortedData"
      :item-height="rowHeight"
      :container-height="tableHeight"
      :buffer-size="bufferSize"
      :get-item-key="getRowKey"
      :loading="loading"
      :infinite-scroll="infiniteScroll"
      @load-more="$emit('loadMore')"
      @scroll="$emit('scroll', $event)"
    >
      <template #default="{ item, index }">
        <div
          class="virtual-table-row virtual-table-body-row"
          :class="{
            'virtual-table-row-selected': selectedRows.includes(getRowKey(item)),
            'virtual-table-row-hover': hoveredRow === index
          }"
          @click="handleRowClick(item, index)"
          @mouseenter="hoveredRow = index"
          @mouseleave="hoveredRow = -1"
        >
          <!-- 选择框列 -->
          <div
            v-if="selectable"
            class="virtual-table-cell virtual-table-selection-cell"
            @click.stop
          >
            <el-checkbox
              :model-value="selectedRows.includes(getRowKey(item))"
              @change="handleRowSelect(item, $event)"
            />
          </div>

          <!-- 数据列 -->
          <div
            v-for="column in columns"
            :key="column.key"
            class="virtual-table-cell virtual-table-body-cell"
            :style="{ 
              width: column.width || 'auto',
              minWidth: column.minWidth || '80px',
              textAlign: column.align || 'left'
            }"
          >
            <!-- 自定义渲染 -->
            <slot
              v-if="$slots[column.key]"
              :name="column.key"
              :record="item"
              :index="index"
              :value="getColumnValue(item, column)"
            ></slot>
            <!-- 默认渲染 -->
            <span v-else>{{ getColumnValue(item, column) }}</span>
          </div>

          <!-- 操作列 -->
          <div
            v-if="$slots.actions"
            class="virtual-table-cell virtual-table-actions-cell"
          >
            <slot name="actions" :record="item" :index="index"></slot>
          </div>
        </div>
      </template>
    </VirtualScroll>

    <!-- 空状态 -->
    <div
      v-if="!loading && sortedData.length === 0"
      class="virtual-table-empty"
    >
      <el-empty description="暂无数据" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ArrowUp, ArrowDown, Sort } from '@element-plus/icons-vue'
import VirtualScroll from './VirtualScroll.vue'

interface TableColumn {
  key: string
  title: string
  width?: string
  minWidth?: string
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  render?: (value: any, record: any, index: number) => any
}

interface VirtualTableProps {
  // 数据源
  data: any[]
  // 列配置
  columns: TableColumn[]
  // 行高
  rowHeight?: number
  // 表格高度
  tableHeight?: number
  // 缓冲区大小
  bufferSize?: number
  // 获取行唯一键的函数
  getRowKey?: (record: any) => string | number
  // 是否可选择
  selectable?: boolean
  // 选中的行
  selectedRowKeys?: (string | number)[]
  // 是否正在加载
  loading?: boolean
  // 是否启用无限滚动
  infiniteScroll?: boolean
  // 默认排序
  defaultSort?: {
    column: string
    order: 'asc' | 'desc'
  }
}

interface VirtualTableEmits {
  (e: 'rowClick', record: any, index: number): void
  (e: 'rowSelect', selectedRowKeys: (string | number)[], selectedRows: any[]): void
  (e: 'sort', column: string, order: 'asc' | 'desc' | null): void
  (e: 'loadMore'): void
  (e: 'scroll', scrollTop: number): void
}

const props = withDefaults(defineProps<VirtualTableProps>(), {
  rowHeight: 50,
  tableHeight: 400,
  bufferSize: 5,
  getRowKey: (record: any) => record.id || Math.random(),
  selectable: false,
  selectedRowKeys: () => [],
  loading: false,
  infiniteScroll: false
})

const emit = defineEmits<VirtualTableEmits>()

// 选中的行
const selectedRows = ref<(string | number)[]>([...props.selectedRowKeys])

// 悬停的行
const hoveredRow = ref(-1)

// 排序状态
const sortColumn = ref<string | null>(props.defaultSort?.column || null)
const sortOrder = ref<'asc' | 'desc' | null>(props.defaultSort?.order || null)

// 监听外部选中状态变化
watch(() => props.selectedRowKeys, (newKeys) => {
  selectedRows.value = [...newKeys]
})

// 排序后的数据
const sortedData = computed(() => {
  if (!sortColumn.value || !sortOrder.value) {
    return props.data
  }

  const column = props.columns.find(col => col.key === sortColumn.value)
  if (!column || !column.sortable) {
    return props.data
  }

  return [...props.data].sort((a, b) => {
    const aValue = getColumnValue(a, column)
    const bValue = getColumnValue(b, column)

    let result = 0
    if (aValue < bValue) {
      result = -1
    } else if (aValue > bValue) {
      result = 1
    }

    return sortOrder.value === 'desc' ? -result : result
  })
})

// 获取行键
const getRowKey = (record: any) => {
  if (typeof props.getRowKey === 'function') {
    return props.getRowKey(record)
  }
  return record.id || Math.random()
}

// 获取列值
const getColumnValue = (record: any, column: TableColumn) => {
  if (column.render) {
    return column.render(record[column.key], record, 0)
  }
  
  // 支持嵌套属性访问，如 'user.name'
  const keys = column.key.split('.')
  let value = record
  for (const key of keys) {
    value = value?.[key]
    if (value === undefined || value === null) {
      break
    }
  }
  return value
}

// 处理行点击
const handleRowClick = (record: any, index: number) => {
  emit('rowClick', record, index)
}

// 处理行选择
const handleRowSelect = (record: any, checked: boolean) => {
  const key = getRowKey(record)
  
  if (checked) {
    if (!selectedRows.value.includes(key)) {
      selectedRows.value.push(key)
    }
  } else {
    const index = selectedRows.value.indexOf(key)
    if (index > -1) {
      selectedRows.value.splice(index, 1)
    }
  }

  // 获取选中的行数据
  const selectedRowsData = props.data.filter(item => 
    selectedRows.value.includes(getRowKey(item))
  )

  emit('rowSelect', selectedRows.value, selectedRowsData)
}

// 处理排序
const handleSort = (column: TableColumn) => {
  if (!column.sortable) return

  if (sortColumn.value === column.key) {
    // 切换排序顺序：asc -> desc -> null -> asc
    if (sortOrder.value === 'asc') {
      sortOrder.value = 'desc'
    } else if (sortOrder.value === 'desc') {
      sortOrder.value = null
      sortColumn.value = null
    } else {
      sortOrder.value = 'asc'
    }
  } else {
    sortColumn.value = column.key
    sortOrder.value = 'asc'
  }

  emit('sort', sortColumn.value || '', sortOrder.value)
}

// 全选/取消全选
const selectAll = (checked: boolean) => {
  if (checked) {
    selectedRows.value = props.data.map(getRowKey)
  } else {
    selectedRows.value = []
  }

  const selectedRowsData = checked ? [...props.data] : []
  emit('rowSelect', selectedRows.value, selectedRowsData)
}

// 暴露方法给父组件
defineExpose({
  selectAll,
  clearSelection: () => selectAll(false),
  getSelectedRows: () => props.data.filter(item => 
    selectedRows.value.includes(getRowKey(item))
  )
})
</script>

<style scoped>
.virtual-table {
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  overflow: hidden;
}

.virtual-table-header {
  background-color: var(--el-fill-color-light);
  border-bottom: 1px solid var(--el-border-color);
}

.virtual-table-row {
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.virtual-table-header-row {
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.virtual-table-body-row {
  transition: background-color 0.2s;
  cursor: pointer;
}

.virtual-table-body-row:hover,
.virtual-table-row-hover {
  background-color: var(--el-fill-color-lighter);
}

.virtual-table-row-selected {
  background-color: var(--el-color-primary-light-9);
}

.virtual-table-cell {
  padding: 8px 12px;
  border-right: 1px solid var(--el-border-color-lighter);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex-shrink: 0;
}

.virtual-table-cell:last-child {
  border-right: none;
}

.virtual-table-header-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  user-select: none;
}

.virtual-table-header-cell[data-sortable="true"] {
  cursor: pointer;
}

.virtual-table-selection-cell {
  width: 50px;
  min-width: 50px;
  text-align: center;
}

.virtual-table-actions-cell {
  width: auto;
  min-width: 100px;
}

.sort-icon {
  margin-left: 4px;
  font-size: 12px;
  color: var(--el-text-color-placeholder);
  transition: color 0.2s;
}

.sort-icon.sort-asc,
.sort-icon.sort-desc {
  color: var(--el-color-primary);
}

.virtual-table-empty {
  padding: 40px 0;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .virtual-table-cell {
    padding: 6px 8px;
    font-size: 12px;
  }
  
  .virtual-table-header-cell {
    font-size: 12px;
  }
}
</style>
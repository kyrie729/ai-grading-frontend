<template>
  <div class="data-table">
    <!-- 表格工具栏 -->
    <div class="table-toolbar" v-if="showToolbar">
      <div class="toolbar-left">
        <slot name="toolbar-left">
          <span class="table-title" v-if="title">{{ title }}</span>
          <span class="table-summary" v-if="showSummary">
            共 {{ total }} 条记录
            <span v-if="selectedRows.length > 0">
              ，已选择 {{ selectedRows.length }} 条
            </span>
          </span>
        </slot>
      </div>
      
      <div class="toolbar-right">
        <slot name="toolbar-right">
          <!-- 搜索框 -->
          <el-input
            v-if="searchable"
            v-model="searchKeyword"
            placeholder="搜索..."
            :prefix-icon="Search"
            :size="responsiveSize"
            :style="{ width: isMobile ? '150px' : '200px', marginRight: '8px' }"
            clearable
            @input="handleSearch"
          />
          
          <!-- 列设置 -->
          <el-dropdown v-if="columnSettable && !isMobile" trigger="click">
            <el-button :size="responsiveSize" :icon="Setting" circle />
            <template #dropdown>
              <el-dropdown-menu>
                <div class="column-settings">
                  <div class="settings-header">列显示设置</div>
                  <el-checkbox-group v-model="visibleColumns">
                    <div
                      v-for="column in settableColumns"
                      :key="column.prop"
                      class="column-item"
                    >
                      <el-checkbox :value="column.prop">
                        {{ column.label }}
                      </el-checkbox>
                    </div>
                  </el-checkbox-group>
                </div>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          
          <!-- 刷新按钮 -->
          <el-button
            v-if="refreshable"
            :size="responsiveSize"
            :icon="Refresh"
            circle
            @click="handleRefresh"
            :loading="loading"
          />
        </slot>
      </div>
    </div>

    <!-- 筛选器 -->
    <div class="table-filters" v-if="showFilters && filters.length > 0" :class="{ 'mobile-filters': isMobile }">
      <div class="filter-items">
        <div
          v-for="filter in filters"
          :key="filter.prop"
          class="filter-item"
        >
          <label class="filter-label">{{ filter.label }}:</label>
          <el-select
            v-if="filter.type === 'select'"
            v-model="filterValues[filter.prop]"
            :placeholder="`选择${filter.label}`"
            :size="responsiveSize"
            clearable
            @change="handleFilterChange"
            :style="{ width: isMobile ? '120px' : '150px' }"
          >
            <el-option
              v-for="option in filter.options"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          
          <el-date-picker
            v-else-if="filter.type === 'date'"
            v-model="filterValues[filter.prop]"
            type="date"
            :placeholder="`选择${filter.label}`"
            :size="responsiveSize"
            clearable
            @change="handleFilterChange"
            :style="{ width: isMobile ? '120px' : '150px' }"
          />
          
          <el-date-picker
            v-else-if="filter.type === 'daterange'"
            v-model="filterValues[filter.prop]"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :size="responsiveSize"
            clearable
            @change="handleFilterChange"
            :style="{ width: isMobile ? '200px' : '250px' }"
          />
        </div>
      </div>
      
      <div class="filter-actions">
        <el-button :size="responsiveSize" @click="clearFilters">清空筛选</el-button>
      </div>
    </div>

    <!-- 表格主体 -->
    <el-table
      ref="tableRef"
      :data="displayData"
      :loading="loading"
      :height="height"
      :max-height="maxHeight"
      :stripe="stripe"
      :border="!isMobile && border"
      :size="responsiveSize"
      :empty-text="emptyText"
      :row-key="rowKey"
      :default-sort="defaultSort"
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange"
      @row-click="handleRowClick"
      @row-dblclick="handleRowDblClick"
      v-bind="$attrs"
      :class="{ 'mobile-table': isMobile }"
    >
      <!-- 选择列 -->
      <el-table-column
        v-if="selectable"
        type="selection"
        width="55"
        :selectable="selectableFunction"
      />
      
      <!-- 序号列 -->
      <el-table-column
        v-if="showIndex"
        type="index"
        label="序号"
        width="60"
        :index="getIndex"
      />
      
      <!-- 数据列 -->
      <template v-for="column in visibleColumnConfigs" :key="column.prop">
        <el-table-column
          :prop="column.prop"
          :label="column.label"
          :width="column.width"
          :min-width="column.minWidth"
          :fixed="column.fixed"
          :sortable="column.sortable"
          :align="column.align"
          :header-align="column.headerAlign"
          :show-overflow-tooltip="column.showOverflowTooltip"
        >
          <template #default="scope" v-if="column.slot">
            <slot
              :name="column.slot"
              :row="scope.row"
              :column="scope.column"
              :$index="scope.$index"
            />
          </template>
          
          <template #default="scope" v-else-if="column.formatter">
            <span>{{ column.formatter!(scope.row, scope.column, scope.row[column.prop], scope.$index) }}</span>
          </template>
          
          <template #header="scope" v-if="column.headerSlot">
            <slot
              :name="column.headerSlot"
              :column="scope.column"
              :$index="scope.$index"
            />
          </template>
        </el-table-column>
      </template>
      
      <!-- 操作列 -->
      <el-table-column
        v-if="$slots.actions"
        label="操作"
        :width="actionsWidth"
        :fixed="actionsFixed"
        align="center"
      >
        <template #default="scope">
          <slot
            name="actions"
            :row="scope.row"
            :column="scope.column"
            :$index="scope.$index"
          />
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页器 -->
    <div class="table-pagination" v-if="pagination && total > 0" :class="{ 'mobile-pagination': isMobile }">
      <el-pagination
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        :page-sizes="pageSizes"
        :layout="responsivePaginationLayout"
        :background="true"
        :size="responsiveSize"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { ElTable } from 'element-plus'
import { Search, Setting, Refresh } from '@element-plus/icons-vue'
import { useResponsive } from '@/composables/useResponsive'
import type { PaginationParams, SelectOption } from '@/types'

interface TableColumn {
  prop: string
  label: string
  width?: string | number
  minWidth?: string | number
  fixed?: boolean | 'left' | 'right'
  sortable?: boolean | 'custom'
  align?: 'left' | 'center' | 'right'
  headerAlign?: 'left' | 'center' | 'right'
  showOverflowTooltip?: boolean
  formatter?: (row: any, column: any, cellValue: any, index: number) => string
  slot?: string
  headerSlot?: string
  settable?: boolean
}

interface TableFilter {
  prop: string
  label: string
  type: 'select' | 'date' | 'daterange'
  options?: SelectOption[]
}

interface Props {
  // 表格数据
  data?: any[]
  // 列配置
  columns?: TableColumn[]
  // 加载状态
  loading?: boolean
  // 表格标题
  title?: string
  // 表格高度
  height?: string | number
  // 最大高度
  maxHeight?: string | number
  // 是否显示斑马纹
  stripe?: boolean
  // 是否显示边框
  border?: boolean
  // 表格尺寸
  size?: 'large' | 'default' | 'small'
  // 空数据文本
  emptyText?: string
  // 行数据的Key
  rowKey?: string
  // 默认排序
  defaultSort?: { prop: string; order: 'ascending' | 'descending' }
  // 是否可选择
  selectable?: boolean
  // 选择函数
  selectableFunction?: (row: any, index: number) => boolean
  // 是否显示序号
  showIndex?: boolean
  // 是否显示工具栏
  showToolbar?: boolean
  // 是否显示汇总信息
  showSummary?: boolean
  // 是否可搜索
  searchable?: boolean
  // 搜索字段
  searchFields?: string[]
  // 是否可设置列
  columnSettable?: boolean
  // 是否可刷新
  refreshable?: boolean
  // 是否显示筛选器
  showFilters?: boolean
  // 筛选器配置
  filters?: TableFilter[]
  // 是否分页
  pagination?: boolean
  // 当前页
  currentPage?: number
  // 每页大小
  pageSize?: number
  // 总数
  total?: number
  // 每页大小选项
  pageSizes?: number[]
  // 分页布局
  paginationLayout?: string
  // 操作列宽度
  actionsWidth?: string | number
  // 操作列固定
  actionsFixed?: boolean | 'left' | 'right'
}

interface Emits {
  (e: 'update:currentPage', page: number): void
  (e: 'update:pageSize', size: number): void
  (e: 'selection-change', selection: any[]): void
  (e: 'sort-change', sort: { prop: string; order: string }): void
  (e: 'row-click', row: any, column: any, event: Event): void
  (e: 'row-dblclick', row: any, column: any, event: Event): void
  (e: 'refresh'): void
  (e: 'search', keyword: string): void
  (e: 'filter-change', filters: Record<string, any>): void
  (e: 'page-change', params: PaginationParams): void
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  columns: () => [],
  loading: false,
  title: '',
  stripe: true,
  border: true,
  size: 'default',
  emptyText: '暂无数据',
  rowKey: 'id',
  selectable: false,
  showIndex: false,
  showToolbar: true,
  showSummary: true,
  searchable: true,
  searchFields: () => [],
  columnSettable: true,
  refreshable: true,
  showFilters: false,
  filters: () => [],
  pagination: true,
  currentPage: 1,
  pageSize: 20,
  total: 0,
  pageSizes: () => [10, 20, 50, 100],
  paginationLayout: 'total, sizes, prev, pager, next, jumper',
  actionsWidth: 150,
  actionsFixed: 'right'
})

const emit = defineEmits<Emits>()
const { isMobile, isTablet, getResponsiveSize } = useResponsive()

// 响应式数据
const tableRef = ref<InstanceType<typeof ElTable>>()
const searchKeyword = ref('')
const selectedRows = ref<any[]>([])
const filterValues = ref<Record<string, any>>({})
const visibleColumns = ref<string[]>([])

// 响应式配置
const responsiveSize = computed(() => getResponsiveSize() as 'large' | 'default' | 'small')
const responsivePaginationLayout = computed(() => {
  if (isMobile.value) {
    return 'prev, pager, next'
  } else if (isTablet.value) {
    return 'total, prev, pager, next'
  }
  return props.paginationLayout
})

// 计算属性
const settableColumns = computed(() => {
  return props.columns.filter(column => column.settable !== false)
})

const visibleColumnConfigs = computed(() => {
  return props.columns.filter(column => 
    column.settable === false || visibleColumns.value.includes(column.prop)
  )
})

const displayData = computed(() => {
  // 确保 data 是数组
  if (!Array.isArray(props.data)) {
    return []
  }
  
  let result = [...props.data]
  
  // 搜索过滤
  if (searchKeyword.value && props.searchFields.length > 0) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(row => {
      return props.searchFields.some(field => {
        const value = row[field]
        return value && value.toString().toLowerCase().includes(keyword)
      })
    })
  }
  
  // 筛选器过滤
  Object.entries(filterValues.value).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      if (Array.isArray(value)) {
        // 日期范围筛选
        const [start, end] = value
        result = result.filter(row => {
          const rowValue = new Date(row[key])
          return rowValue >= start && rowValue <= end
        })
      } else {
        result = result.filter(row => row[key] === value)
      }
    }
  })
  
  return result
})

// 初始化可见列
function initVisibleColumns() {
  visibleColumns.value = settableColumns.value.map(column => column.prop)
}

// 事件处理
function handleSelectionChange(selection: any[]) {
  selectedRows.value = selection
  emit('selection-change', selection)
}

function handleSortChange(sort: { prop: string; order: string }) {
  emit('sort-change', sort)
}

function handleRowClick(row: any, column: any, event: Event) {
  emit('row-click', row, column, event)
}

function handleRowDblClick(row: any, column: any, event: Event) {
  emit('row-dblclick', row, column, event)
}

function handleRefresh() {
  emit('refresh')
}

function handleSearch() {
  emit('search', searchKeyword.value)
}

function handleFilterChange() {
  emit('filter-change', { ...filterValues.value })
}

function clearFilters() {
  filterValues.value = {}
  handleFilterChange()
}

function handleSizeChange(size: number) {
  emit('update:pageSize', size)
  emit('page-change', {
    page: props.currentPage,
    pageSize: size,
    sortBy: '',
    sortOrder: 'asc'
  })
}

function handleCurrentChange(page: number) {
  emit('update:currentPage', page)
  emit('page-change', {
    page,
    pageSize: props.pageSize,
    sortBy: '',
    sortOrder: 'asc'
  })
}

function getIndex(index: number) {
  return (props.currentPage - 1) * props.pageSize + index + 1
}

// 公开方法
function clearSelection() {
  tableRef.value?.clearSelection()
}

function toggleRowSelection(row: any, selected?: boolean) {
  tableRef.value?.toggleRowSelection(row, selected)
}

function toggleAllSelection() {
  tableRef.value?.toggleAllSelection()
}

function setCurrentRow(row: any) {
  tableRef.value?.setCurrentRow(row)
}

function clearSort() {
  tableRef.value?.clearSort()
}

function doLayout() {
  nextTick(() => {
    tableRef.value?.doLayout()
  })
}

// 监听器
watch(() => props.columns, initVisibleColumns, { immediate: true })

// 暴露方法
defineExpose({
  clearSelection,
  toggleRowSelection,
  toggleAllSelection,
  setCurrentRow,
  clearSort,
  doLayout,
  getSelectedRows: () => selectedRows.value,
  getDisplayData: () => displayData.value
})
</script>

<style scoped>
.data-table {
  width: 100%;
}

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 0 4px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.table-summary {
  font-size: 14px;
  color: #606266;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.table-filters {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 4px;
}

.filter-items {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  flex: 1;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}

.filter-actions {
  margin-left: 16px;
}

.column-settings {
  padding: 12px;
  min-width: 200px;
}

.settings-header {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.column-item {
  margin-bottom: 8px;
}

.table-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
  padding: 0 4px;
}

.mobile-filters {
  padding: 12px;
}

.mobile-table {
  font-size: 12px;
}

.mobile-table :deep(.el-table__cell) {
  padding: 8px 4px;
}

.mobile-pagination {
  margin-top: 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .table-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    margin-bottom: 12px;
  }
  
  .toolbar-left {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .toolbar-right {
    justify-content: center;
    flex-wrap: wrap;
    gap: 4px;
  }
  
  .table-title {
    font-size: 14px;
  }
  
  .table-summary {
    font-size: 12px;
  }
  
  .table-filters {
    flex-direction: column;
    gap: 8px;
    padding: 12px;
  }
  
  .filter-items {
    flex-direction: column;
    gap: 8px;
  }
  
  .filter-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .filter-label {
    font-size: 12px;
  }
  
  .filter-actions {
    margin-left: 0;
    align-self: center;
  }
  
  .table-pagination {
    justify-content: center;
    margin-top: 12px;
  }
  
  .column-settings {
    min-width: 150px;
  }
  
  .settings-header {
    font-size: 12px;
  }
}

/* 平板适配 */
@media (min-width: 769px) and (max-width: 992px) {
  .table-toolbar {
    margin-bottom: 14px;
  }
  
  .filter-items {
    gap: 12px;
  }
  
  .table-pagination {
    margin-top: 14px;
  }
}
</style>
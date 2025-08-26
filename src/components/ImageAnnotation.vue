<template>
  <div class="image-annotation" ref="containerRef">
    <div class="annotation-toolbar" v-if="editable">
      <el-button-group>
        <el-button 
          :type="currentTool === 'select' ? 'primary' : 'default'"
          @click="setTool('select')"
          size="small"
        >
          <el-icon><Pointer /></el-icon>
          选择
        </el-button>
        <el-button 
          :type="currentTool === AnnotationType.CORRECT ? 'primary' : 'default'"
          @click="setTool(AnnotationType.CORRECT)"
          size="small"
        >
          <el-icon><Check /></el-icon>
          正确
        </el-button>
        <el-button 
          :type="currentTool === AnnotationType.INCORRECT ? 'primary' : 'default'"
          @click="setTool(AnnotationType.INCORRECT)"
          size="small"
        >
          <el-icon><Close /></el-icon>
          错误
        </el-button>
        <el-button 
          :type="currentTool === AnnotationType.COMMENT ? 'primary' : 'default'"
          @click="setTool(AnnotationType.COMMENT)"
          size="small"
        >
          <el-icon><ChatDotRound /></el-icon>
          评论
        </el-button>
        <el-button 
          :type="currentTool === AnnotationType.HIGHLIGHT ? 'primary' : 'default'"
          @click="setTool(AnnotationType.HIGHLIGHT)"
          size="small"
        >
          <el-icon><Brush /></el-icon>
          高亮
        </el-button>
      </el-button-group>
      
      <el-button @click="clearAnnotations" size="small" type="danger" plain>
        <el-icon><Delete /></el-icon>
        清除
      </el-button>
    </div>

    <div 
      class="annotation-canvas-container"
      :style="{ width: containerWidth + 'px', height: containerHeight + 'px' }"
    >
      <img 
        ref="imageRef"
        :src="imageUrl"
        :alt="alt"
        class="annotation-image"
        @load="onImageLoad"
        @mousedown="onMouseDown"
        @mousemove="onMouseMove"
        @mouseup="onMouseUp"
        @contextmenu.prevent
      />
      
      <!-- 批注层 -->
      <div class="annotation-layer">
        <div
          v-for="annotation in annotations"
          :key="annotation.id"
          class="annotation-item"
          :class="[
            `annotation-${annotation.type}`,
            { 'annotation-selected': selectedAnnotation?.id === annotation.id }
          ]"
          :style="getAnnotationStyle(annotation)"
          @click="selectAnnotation(annotation)"
          @mousedown.stop="startDragAnnotation(annotation, $event)"
        >
          <div class="annotation-content" v-if="annotation.content">
            {{ annotation.content }}
          </div>
          
          <!-- 调整手柄 -->
          <div 
            v-if="editable && selectedAnnotation?.id === annotation.id"
            class="annotation-handles"
          >
            <div 
              class="annotation-handle annotation-handle-nw"
              @mousedown.stop="startResize(annotation, 'nw', $event)"
            ></div>
            <div 
              class="annotation-handle annotation-handle-ne"
              @mousedown.stop="startResize(annotation, 'ne', $event)"
            ></div>
            <div 
              class="annotation-handle annotation-handle-sw"
              @mousedown.stop="startResize(annotation, 'sw', $event)"
            ></div>
            <div 
              class="annotation-handle annotation-handle-se"
              @mousedown.stop="startResize(annotation, 'se', $event)"
            ></div>
          </div>
        </div>
        
        <!-- 绘制中的批注 -->
        <div
          v-if="isDrawing && currentAnnotation"
          class="annotation-item annotation-drawing"
          :class="`annotation-${currentTool}`"
          :style="getAnnotationStyle(currentAnnotation)"
        ></div>
      </div>
    </div>

    <!-- 批注编辑对话框 -->
    <el-dialog
      v-model="showEditDialog"
      title="编辑批注"
      width="400px"
      @close="cancelEdit"
    >
      <el-form :model="editForm" label-width="80px">
        <el-form-item label="类型">
          <el-select v-model="editForm.type" style="width: 100%">
            <el-option label="正确" value="correct" />
            <el-option label="错误" value="incorrect" />
            <el-option label="评论" value="comment" />
            <el-option label="高亮" value="highlight" />
          </el-select>
        </el-form-item>
        <el-form-item label="内容">
          <el-input
            v-model="editForm.content"
            type="textarea"
            :rows="3"
            placeholder="请输入批注内容"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="cancelEdit">取消</el-button>
        <el-button type="danger" @click="deleteAnnotation" v-if="editingAnnotation">
          删除
        </el-button>
        <el-button type="primary" @click="saveAnnotation">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Pointer, 
  Check, 
  Close, 
  ChatDotRound, 
  Brush, 
  Delete 
} from '@element-plus/icons-vue'
import type { Annotation } from '@/types/grading'
import { AnnotationType } from '@/types/grading'
import { ANNOTATION_COLORS } from '@/constants/grading'

interface Props {
  imageUrl: string
  annotations?: Annotation[]
  editable?: boolean
  alt?: string
  maxWidth?: number
  maxHeight?: number
}

interface Emits {
  (e: 'update:annotations', annotations: Annotation[]): void
  (e: 'annotation-select', annotation: Annotation | null): void
  (e: 'annotation-create', annotation: Annotation): void
  (e: 'annotation-update', annotation: Annotation): void
  (e: 'annotation-delete', annotationId: string): void
}

const props = withDefaults(defineProps<Props>(), {
  annotations: () => [],
  editable: true,
  alt: '批注图片',
  maxWidth: 800,
  maxHeight: 600
})

const emit = defineEmits<Emits>()

// 模板引用
const containerRef = ref<HTMLElement>()
const imageRef = ref<HTMLImageElement>()

// 状态
const currentTool = ref<AnnotationType | 'select'>('select')
const isDrawing = ref(false)
const isDragging = ref(false)
const isResizing = ref(false)
const selectedAnnotation = ref<Annotation | null>(null)
const currentAnnotation = ref<Partial<Annotation> | null>(null)

// 图片尺寸
const imageWidth = ref(0)
const imageHeight = ref(0)
const containerWidth = ref(0)
const containerHeight = ref(0)
const scale = ref(1)

// 鼠标位置
const startX = ref(0)
const startY = ref(0)
const currentX = ref(0)
const currentY = ref(0)

// 编辑对话框
const showEditDialog = ref(false)
const editingAnnotation = ref<Annotation | null>(null)
const editForm = ref({
  type: 'comment' as AnnotationType,
  content: ''
})

// 拖拽和调整大小
const dragStartX = ref(0)
const dragStartY = ref(0)
const resizeDirection = ref('')
const originalAnnotation = ref<Annotation | null>(null)

// 计算属性
const localAnnotations = computed({
  get: () => props.annotations,
  set: (value) => emit('update:annotations', value)
})

// 设置工具
const setTool = (tool: AnnotationType | 'select') => {
  currentTool.value = tool
  selectedAnnotation.value = null
  emit('annotation-select', null)
}

// 图片加载完成
const onImageLoad = () => {
  if (!imageRef.value) return
  
  const img = imageRef.value
  imageWidth.value = img.naturalWidth
  imageHeight.value = img.naturalHeight
  
  // 计算缩放比例
  const widthScale = props.maxWidth / imageWidth.value
  const heightScale = props.maxHeight / imageHeight.value
  scale.value = Math.min(widthScale, heightScale, 1)
  
  containerWidth.value = imageWidth.value * scale.value
  containerHeight.value = imageHeight.value * scale.value
}

// 获取相对坐标
const getRelativeCoordinates = (event: MouseEvent) => {
  if (!containerRef.value) return { x: 0, y: 0 }
  
  const rect = containerRef.value.getBoundingClientRect()
  const x = (event.clientX - rect.left) / scale.value
  const y = (event.clientY - rect.top) / scale.value
  
  return { x, y }
}

// 鼠标按下
const onMouseDown = (event: MouseEvent) => {
  if (!props.editable || currentTool.value === 'select') return
  
  const { x, y } = getRelativeCoordinates(event)
  startX.value = x
  startY.value = y
  currentX.value = x
  currentY.value = y
  
  isDrawing.value = true
  
  currentAnnotation.value = {
    id: generateId(),
    x,
    y,
    width: 0,
    height: 0,
    type: currentTool.value as AnnotationType,
    content: '',
    color: ANNOTATION_COLORS[currentTool.value as AnnotationType]
  }
}

// 鼠标移动
const onMouseMove = (event: MouseEvent) => {
  if (!isDrawing.value || !currentAnnotation.value) return
  
  const { x, y } = getRelativeCoordinates(event)
  currentX.value = x
  currentY.value = y
  
  const minX = Math.min(startX.value, x)
  const minY = Math.min(startY.value, y)
  const maxX = Math.max(startX.value, x)
  const maxY = Math.max(startY.value, y)
  
  currentAnnotation.value.x = minX
  currentAnnotation.value.y = minY
  currentAnnotation.value.width = maxX - minX
  currentAnnotation.value.height = maxY - minY
}

// 鼠标抬起
const onMouseUp = () => {
  if (!isDrawing.value || !currentAnnotation.value) return
  
  isDrawing.value = false
  
  // 如果区域太小，不创建批注
  if (currentAnnotation.value.width! < 10 || currentAnnotation.value.height! < 10) {
    currentAnnotation.value = null
    return
  }
  
  // 如果是评论类型，显示编辑对话框
  if (currentTool.value === AnnotationType.COMMENT) {
    editingAnnotation.value = null
    editForm.value = {
      type: currentAnnotation.value.type!,
      content: currentAnnotation.value.content || ''
    }
    showEditDialog.value = true
  } else {
    // 直接创建批注
    const annotation = currentAnnotation.value as Annotation
    localAnnotations.value = [...localAnnotations.value, annotation]
    emit('annotation-create', annotation)
    currentAnnotation.value = null
  }
}

// 选择批注
const selectAnnotation = (annotation: Annotation) => {
  if (!props.editable) return
  
  selectedAnnotation.value = annotation
  emit('annotation-select', annotation)
}

// 开始拖拽批注
const startDragAnnotation = (annotation: Annotation, event: MouseEvent) => {
  if (!props.editable) return
  
  isDragging.value = true
  selectedAnnotation.value = annotation
  originalAnnotation.value = { ...annotation }
  
  const { x, y } = getRelativeCoordinates(event)
  dragStartX.value = x - annotation.x
  dragStartY.value = y - annotation.y
  
  document.addEventListener('mousemove', dragAnnotation)
  document.addEventListener('mouseup', stopDragAnnotation)
}

// 拖拽批注
const dragAnnotation = (event: MouseEvent) => {
  if (!isDragging.value || !selectedAnnotation.value) return
  
  const { x, y } = getRelativeCoordinates(event)
  const newX = x - dragStartX.value
  const newY = y - dragStartY.value
  
  // 更新批注位置
  const index = localAnnotations.value.findIndex(a => a.id === selectedAnnotation.value!.id)
  if (index !== -1) {
    localAnnotations.value[index] = {
      ...localAnnotations.value[index],
      x: Math.max(0, Math.min(newX, imageWidth.value - selectedAnnotation.value.width)),
      y: Math.max(0, Math.min(newY, imageHeight.value - selectedAnnotation.value.height))
    }
  }
}

// 停止拖拽批注
const stopDragAnnotation = () => {
  if (isDragging.value && selectedAnnotation.value) {
    emit('annotation-update', selectedAnnotation.value)
  }
  
  isDragging.value = false
  originalAnnotation.value = null
  
  document.removeEventListener('mousemove', dragAnnotation)
  document.removeEventListener('mouseup', stopDragAnnotation)
}

// 开始调整大小
const startResize = (annotation: Annotation, direction: string, event: MouseEvent) => {
  if (!props.editable) return
  
  isResizing.value = true
  selectedAnnotation.value = annotation
  resizeDirection.value = direction
  originalAnnotation.value = { ...annotation }
  
  document.addEventListener('mousemove', resizeAnnotation)
  document.addEventListener('mouseup', stopResize)
}

// 调整批注大小
const resizeAnnotation = (event: MouseEvent) => {
  if (!isResizing.value || !selectedAnnotation.value || !originalAnnotation.value) return
  
  const { x, y } = getRelativeCoordinates(event)
  const annotation = selectedAnnotation.value
  const original = originalAnnotation.value
  
  let newX = original.x
  let newY = original.y
  let newWidth = original.width
  let newHeight = original.height
  
  switch (resizeDirection.value) {
    case 'nw':
      newX = Math.min(x, original.x + original.width - 10)
      newY = Math.min(y, original.y + original.height - 10)
      newWidth = original.x + original.width - newX
      newHeight = original.y + original.height - newY
      break
    case 'ne':
      newY = Math.min(y, original.y + original.height - 10)
      newWidth = Math.max(10, x - original.x)
      newHeight = original.y + original.height - newY
      break
    case 'sw':
      newX = Math.min(x, original.x + original.width - 10)
      newWidth = original.x + original.width - newX
      newHeight = Math.max(10, y - original.y)
      break
    case 'se':
      newWidth = Math.max(10, x - original.x)
      newHeight = Math.max(10, y - original.y)
      break
  }
  
  // 更新批注
  const index = localAnnotations.value.findIndex(a => a.id === annotation.id)
  if (index !== -1) {
    localAnnotations.value[index] = {
      ...localAnnotations.value[index],
      x: Math.max(0, newX),
      y: Math.max(0, newY),
      width: Math.min(newWidth, imageWidth.value - newX),
      height: Math.min(newHeight, imageHeight.value - newY)
    }
  }
}

// 停止调整大小
const stopResize = () => {
  if (isResizing.value && selectedAnnotation.value) {
    emit('annotation-update', selectedAnnotation.value)
  }
  
  isResizing.value = false
  resizeDirection.value = ''
  originalAnnotation.value = null
  
  document.removeEventListener('mousemove', resizeAnnotation)
  document.removeEventListener('mouseup', stopResize)
}

// 获取批注样式
const getAnnotationStyle = (annotation: Partial<Annotation>) => {
  return {
    left: (annotation.x || 0) * scale.value + 'px',
    top: (annotation.y || 0) * scale.value + 'px',
    width: (annotation.width || 0) * scale.value + 'px',
    height: (annotation.height || 0) * scale.value + 'px',
    borderColor: annotation.color,
    backgroundColor: annotation.type === AnnotationType.HIGHLIGHT 
      ? annotation.color + '40' 
      : 'transparent'
  }
}

// 编辑批注
const editAnnotation = (annotation: Annotation) => {
  editingAnnotation.value = annotation
  editForm.value = {
    type: annotation.type,
    content: annotation.content
  }
  showEditDialog.value = true
}

// 保存批注
const saveAnnotation = () => {
  if (editingAnnotation.value) {
    // 更新现有批注
    const index = localAnnotations.value.findIndex(a => a.id === editingAnnotation.value!.id)
    if (index !== -1) {
      localAnnotations.value[index] = {
        ...localAnnotations.value[index],
        type: editForm.value.type,
        content: editForm.value.content,
        color: ANNOTATION_COLORS[editForm.value.type]
      }
      emit('annotation-update', localAnnotations.value[index])
    }
  } else if (currentAnnotation.value) {
    // 创建新批注
    const annotation: Annotation = {
      ...currentAnnotation.value,
      type: editForm.value.type,
      content: editForm.value.content,
      color: ANNOTATION_COLORS[editForm.value.type]
    } as Annotation
    
    localAnnotations.value = [...localAnnotations.value, annotation]
    emit('annotation-create', annotation)
  }
  
  showEditDialog.value = false
  editingAnnotation.value = null
  currentAnnotation.value = null
}

// 取消编辑
const cancelEdit = () => {
  showEditDialog.value = false
  editingAnnotation.value = null
  currentAnnotation.value = null
}

// 删除批注
const deleteAnnotation = () => {
  if (editingAnnotation.value) {
    const index = localAnnotations.value.findIndex(a => a.id === editingAnnotation.value!.id)
    if (index !== -1) {
      localAnnotations.value.splice(index, 1)
      emit('annotation-delete', editingAnnotation.value.id)
    }
  }
  
  showEditDialog.value = false
  editingAnnotation.value = null
  selectedAnnotation.value = null
}

// 清除所有批注
const clearAnnotations = () => {
  localAnnotations.value = []
  selectedAnnotation.value = null
  emit('annotation-select', null)
}

// 生成ID
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// 键盘事件
const onKeyDown = (event: KeyboardEvent) => {
  if (!props.editable) return
  
  if (event.key === 'Delete' && selectedAnnotation.value) {
    const index = localAnnotations.value.findIndex(a => a.id === selectedAnnotation.value!.id)
    if (index !== -1) {
      localAnnotations.value.splice(index, 1)
      emit('annotation-delete', selectedAnnotation.value.id)
      selectedAnnotation.value = null
    }
  }
}

// 双击编辑
const onDoubleClick = (annotation: Annotation) => {
  if (props.editable) {
    editAnnotation(annotation)
  }
}

onMounted(() => {
  document.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKeyDown)
  document.removeEventListener('mousemove', dragAnnotation)
  document.removeEventListener('mouseup', stopDragAnnotation)
  document.removeEventListener('mousemove', resizeAnnotation)
  document.removeEventListener('mouseup', stopResize)
})
</script>

<style scoped>
.image-annotation {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.annotation-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  background: #f5f7fa;
  border-radius: 6px;
}

.annotation-canvas-container {
  position: relative;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  overflow: hidden;
}

.annotation-image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  user-select: none;
  pointer-events: auto;
}

.annotation-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.annotation-item {
  position: absolute;
  border: 2px solid;
  border-radius: 2px;
  pointer-events: auto;
  cursor: pointer;
  transition: all 0.2s ease;
}

.annotation-item:hover {
  box-shadow: 0 0 8px rgba(0, 0, 0, 0.3);
}

.annotation-selected {
  box-shadow: 0 0 12px rgba(64, 158, 255, 0.5) !important;
}

.annotation-drawing {
  border-style: dashed;
  opacity: 0.7;
}

.annotation-content {
  position: absolute;
  top: -24px;
  left: 0;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 12px;
  white-space: nowrap;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.annotation-handles {
  position: absolute;
  top: -4px;
  left: -4px;
  right: -4px;
  bottom: -4px;
}

.annotation-handle {
  position: absolute;
  width: 8px;
  height: 8px;
  background: #409eff;
  border: 1px solid white;
  border-radius: 50%;
  cursor: pointer;
}

.annotation-handle-nw {
  top: 0;
  left: 0;
  cursor: nw-resize;
}

.annotation-handle-ne {
  top: 0;
  right: 0;
  cursor: ne-resize;
}

.annotation-handle-sw {
  bottom: 0;
  left: 0;
  cursor: sw-resize;
}

.annotation-handle-se {
  bottom: 0;
  right: 0;
  cursor: se-resize;
}

.annotation-correct {
  border-color: #67c23a;
}

.annotation-incorrect {
  border-color: #f56c6c;
}

.annotation-comment {
  border-color: #409eff;
}

.annotation-highlight {
  border-color: #e6a23c;
}
</style>
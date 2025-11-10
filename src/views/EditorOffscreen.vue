<template>
  <div class="container mx-auto p-4">
    <h1 class="text-2xl font-bold mb-4">图像编辑器 - OffscreenCanvas 优化</h1>
    <div class="mb-4 space-y-2">
      <input type="file" @change="onFileChange" accept="image/*" class="block w-full text-sm text-gray-500
        file:mr-4 file:py-2 file:px-4
        file:rounded-full file:border-0
        file:text-sm file:font-semibold
        file:bg-green-50 file:text-green-700
        hover:file:bg-green-100
      "/>
      <input type="file" @change="onMultipleFilesChange" accept="image/*" multiple class="block w-full text-sm text-gray-500
        file:mr-4 file:py-2 file:px-4
        file:rounded-full file:border-0
        file:text-sm file:font-semibold
        file:bg-blue-50 file:text-blue-700
        hover:file:bg-blue-100
      "/>
      <p class="text-xs text-gray-500">第一个输入框：单张图片 | 第二个输入框：多张图片（用于拼接）</p>
    </div>
    <div class="flex flex-wrap gap-8">
      <div class="controls flex flex-col gap-4 p-4 border rounded-lg shadow-md bg-white dark:bg-gray-800">
        <div v-if="processing" class="text-sm text-blue-600 dark:text-blue-400">
          处理中...
        </div>
        <div class="history-controls space-y-2">
          <button @click="undo" :disabled="!canUndo" class="btn" :class="{ 'opacity-50 cursor-not-allowed': !canUndo }">撤销</button>
          <button @click="redo" :disabled="!canRedo" class="btn" :class="{ 'opacity-50 cursor-not-allowed': !canRedo }">重做</button>
        </div>
        <div class="divider border-t border-gray-300 dark:border-gray-600"></div>
        <button @click="applyGrayscale" :disabled="!hasImage || processing" class="btn" :class="{ 'opacity-50 cursor-not-allowed': !hasImage || processing }">灰度</button>
        <button @click="applySepia" :disabled="!hasImage || processing" class="btn" :class="{ 'opacity-50 cursor-not-allowed': !hasImage || processing }">复古</button>
        <button @click="rotate" :disabled="!hasImage" class="btn" :class="{ 'opacity-50 cursor-not-allowed': !hasImage }">旋转 90°</button>
        <button @click="crop" :disabled="!hasImage || processing" class="btn" :class="{ 'opacity-50 cursor-not-allowed': !hasImage || processing }">裁剪 (200x200)</button>
        <div class="compression space-y-2">
          <label for="quality" class="text-sm font-medium">压缩质量: {{ quality }}</label>
          <input type="range" id="quality" min="0.1" max="1" step="0.1" v-model="quality" class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700" />
          <button @click="compress" :disabled="!hasImage || processing" class="btn" :class="{ 'opacity-50 cursor-not-allowed': !hasImage || processing }">压缩</button>
        </div>
        <div class="divider border-t border-gray-300 dark:border-gray-600"></div>
        <div class="stitch-controls space-y-2">
          <label class="text-sm font-medium">图片拼接</label>
          <button @click="stitchHorizontal" :disabled="pendingImageUrls.length === 0 || processing" class="btn" :class="{ 'opacity-50 cursor-not-allowed': pendingImageUrls.length === 0 || processing }">水平拼接</button>
          <button @click="stitchVertical" :disabled="pendingImageUrls.length === 0 || processing" class="btn" :class="{ 'opacity-50 cursor-not-allowed': pendingImageUrls.length === 0 || processing }">垂直拼接</button>
        </div>
        <div class="divider border-t border-gray-300 dark:border-gray-600"></div>
        <button @click="download" :disabled="!hasImage" class="btn-primary" :class="{ 'opacity-50 cursor-not-allowed': !hasImage }">下载</button>
      </div>
      <div class="canvas-container">
        <canvas ref="canvasEl" class="border rounded-lg shadow-lg"></canvas>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue';
import * as fabric from 'fabric';
import { useImageStore } from '../stores/image';

const canvasEl = ref<HTMLCanvasElement | null>(null);
const quality = ref(0.8);
const imageStore = useImageStore();
const processing = ref(false);
const hasImage = ref(false);
let canvas: fabric.Canvas | null = null;
let offscreenCanvas: OffscreenCanvas | null = null;
let worker: Worker | null = null;

// 历史记录管理
const historyState: string[] = [];
let historyIndex = -1;
const MAX_HISTORY_SIZE = 50;

// 待拼接的图片 URL 列表
const pendingImageUrls: string[] = [];

// 计算属性：是否可以撤销/重做
const canUndo = computed(() => historyIndex > 0);
const canRedo = computed(() => historyIndex < historyState.length - 1);

// 保存当前状态到历史记录
const saveToHistory = () => {
  if (!canvas) return;
  
  const state = JSON.stringify(canvas.toJSON());
  
  if (historyIndex < historyState.length - 1) {
    historyState.splice(historyIndex + 1);
  }
  
  historyState.push(state);
  historyIndex = historyState.length - 1;
  
  if (historyState.length > MAX_HISTORY_SIZE) {
    historyState.shift();
    historyIndex--;
  }
};

// 撤销操作
const undo = () => {
  if (!canUndo.value || !canvas) return;
  
  historyIndex--;
  const state = historyState[historyIndex];
  if (state) {
    canvas.loadFromJSON(state, () => {
      canvas?.renderAll();
      hasImage.value = true;
    });
  }
};

// 重做操作
const redo = () => {
  if (!canRedo.value || !canvas) return;
  
  historyIndex++;
  const state = historyState[historyIndex];
  if (state) {
    canvas.loadFromJSON(state, () => {
      canvas?.renderAll();
      hasImage.value = true;
    });
  }
};

// 创建 OffscreenCanvas Worker
const createOffscreenWorker = () => {
  const workerCode = `
    let offscreenCanvas, ctx;
    
    self.onmessage = function(e) {
      const { type, imageBitmap, options } = e.data;
      
      if (type === 'init') {
        offscreenCanvas = e.data.canvas;
        ctx = offscreenCanvas.getContext('2d');
        self.postMessage({ ready: true });
        return;
      }
      
      if (!ctx || !imageBitmap) return;
      
      // 绘制图像到 OffscreenCanvas
      offscreenCanvas.width = imageBitmap.width;
      offscreenCanvas.height = imageBitmap.height;
      ctx.drawImage(imageBitmap, 0, 0);
      
      const imageData = ctx.getImageData(0, 0, offscreenCanvas.width, offscreenCanvas.height);
      const data = imageData.data;
      
      switch (type) {
        case 'grayscale':
          for (let i = 0; i < data.length; i += 4) {
            const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
            data[i] = data[i + 1] = data[i + 2] = avg;
          }
          break;
        case 'sepia':
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
            data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
            data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
          }
          break;
        case 'crop':
          // 裁剪操作
          const cropX = options.x;
          const cropY = options.y;
          const cropWidth = options.width;
          const cropHeight = options.height;
          
          const croppedCanvas = new OffscreenCanvas(cropWidth, cropHeight);
          const cropCtx = croppedCanvas.getContext('2d');
          cropCtx.drawImage(
            offscreenCanvas,
            cropX, cropY, cropWidth, cropHeight,
            0, 0, cropWidth, cropHeight
          );
          
          const croppedBitmap = croppedCanvas.transferToImageBitmap();
          self.postMessage({ imageBitmap: croppedBitmap }, [croppedBitmap]);
          return;
        case 'compress':
          // 压缩通过 convertToBlob 完成
          offscreenCanvas.convertToBlob({ type: 'image/jpeg', quality: options.quality })
            .then(blob => blob.arrayBuffer())
            .then(buffer => {
              self.postMessage({ 
                compressed: true,
                buffer,
                width: offscreenCanvas.width,
                height: offscreenCanvas.height
              });
            });
          return;
      }
      
      ctx.putImageData(imageData, 0, 0);
      const bitmap = offscreenCanvas.transferToImageBitmap();
      self.postMessage({ imageBitmap: bitmap }, [bitmap]);
    };
  `;
  
  const blob = new Blob([workerCode], { type: 'application/javascript' });
  return new Worker(URL.createObjectURL(blob));
};

onMounted(() => {
  if (canvasEl.value) {
    canvas = new fabric.Canvas(canvasEl.value, {
      width: 600,
      height: 400,
      backgroundColor: '#fff',
    });
    
    // 创建 OffscreenCanvas
    offscreenCanvas = new OffscreenCanvas(600, 400);
    
    // 创建 Worker
    worker = createOffscreenWorker();
    
    // 将 OffscreenCanvas 转移到 Worker
    worker.postMessage({ 
      type: 'init',
      canvas: offscreenCanvas 
    }, [offscreenCanvas]);
    
    worker.onmessage = (e) => {
      processing.value = false;
      const { ready, imageBitmap, compressed, buffer, width, height } = e.data;
      
      if (ready) {
        console.log('OffscreenCanvas Worker ready');
        return;
      }
      
      if (compressed && buffer && canvas) {
        const blob = new Blob([buffer], { type: 'image/jpeg' });
        const url = URL.createObjectURL(blob);
        fabric.Image.fromURL(url).then((img) => {
          if (canvas) {
            canvas.clear();
            canvas.setWidth(width);
            canvas.setHeight(height);
            canvas.backgroundImage = img;
            canvas.renderAll();
            URL.revokeObjectURL(url);
            saveToHistory();
          }
        });
      } else if (imageBitmap && canvas) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = imageBitmap.width;
        tempCanvas.height = imageBitmap.height;
        const ctx = tempCanvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(imageBitmap, 0, 0);
          const url = tempCanvas.toDataURL();
          fabric.Image.fromURL(url).then((img) => {
            if (canvas) {
              canvas.clear();
              canvas.setWidth(img.width!);
              canvas.setHeight(img.height!);
              canvas.backgroundImage = img;
              canvas.renderAll();
              saveToHistory();
            }
          });
          imageBitmap.close();
        }
      }
    };
    
    worker.onerror = (error) => {
      console.error('OffscreenCanvas Worker error:', error);
      processing.value = false;
      alert('处理图像时发生错误');
    };
  }
});

onBeforeUnmount(() => {
  if (canvas) {
    canvas.dispose();
  }
  if (worker) {
    worker.terminate();
  }
});

const onFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files[0] && canvas) {
    const reader = new FileReader();
    reader.onload = (event) => {
      const url = event.target?.result as string;
      fabric.Image.fromURL(url).then((img) => {
        if (canvas) {
          canvas.clear();
          canvas.setWidth(img.width!);
          canvas.setHeight(img.height!);
          canvas.backgroundImage = img;
          canvas.renderAll();
          imageStore.setImageUrl(url);
          hasImage.value = true;
          
          historyState.length = 0;
          historyIndex = -1;
          saveToHistory();
        }
      });
    };
    reader.readAsDataURL(target.files[0]);
  }
};

// 处理多文件选择（用于拼接）
const onMultipleFilesChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    pendingImageUrls.length = 0;
    
    const fileArray = Array.from(target.files);
    let loadedCount = 0;
    
    fileArray.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        pendingImageUrls.push(url);
        loadedCount++;
        
        if (loadedCount === fileArray.length) {
          console.log(`已加载 ${pendingImageUrls.length} 张图片，可以开始拼接`);
        }
      };
      reader.readAsDataURL(file);
    });
  }
};

const getImageBitmap = (): Promise<ImageBitmap | null> => {
  return new Promise((resolve) => {
    if (!canvas) {
      resolve(null);
      return;
    }
    
    const bgImage = canvas.backgroundImage as fabric.Image;
    if (!bgImage) {
      resolve(null);
      return;
    }
    
    const img = bgImage.getElement() as HTMLImageElement;
    createImageBitmap(img).then(resolve).catch(() => resolve(null));
  });
};

const applyGrayscale = async () => {
  if (!worker) return;
  const imageBitmap = await getImageBitmap();
  if (!imageBitmap) return;
  
  processing.value = true;
  saveToHistory();
  worker.postMessage({ type: 'grayscale', imageBitmap }, [imageBitmap]);
};

const applySepia = async () => {
  if (!worker) return;
  const imageBitmap = await getImageBitmap();
  if (!imageBitmap) return;
  
  processing.value = true;
  saveToHistory();
  worker.postMessage({ type: 'sepia', imageBitmap }, [imageBitmap]);
};

const rotate = () => {
  if (!canvas) return;
  saveToHistory();
  
  const bgImage = canvas.backgroundImage as fabric.Image;
  if (bgImage) {
    const angle = (bgImage.angle || 0) + 90;
    bgImage.rotate(angle);
    
    if (angle % 180 !== 0) {
      const temp = canvas.getWidth();
      canvas.setWidth(canvas.getHeight());
      canvas.setHeight(temp);
    }
    
    canvas.renderAll();
    saveToHistory();
  }
};

const crop = async () => {
  if (!worker || !canvas) return;
  const imageBitmap = await getImageBitmap();
  if (!imageBitmap) return;
  
  const cropWidth = 200;
  const cropHeight = 200;
  const width = canvas.getWidth();
  const height = canvas.getHeight();
  
  if (width < cropWidth || height < cropHeight) {
    alert('图片太小，无法裁剪到 200x200');
    return;
  }
  
  const x = (width - cropWidth) / 2;
  const y = (height - cropHeight) / 2;
  
  processing.value = true;
  saveToHistory();
  worker.postMessage({
    type: 'crop',
    imageBitmap,
    options: { x, y, width: cropWidth, height: cropHeight }
  }, [imageBitmap]);
};

const compress = async () => {
  if (!worker) return;
  const imageBitmap = await getImageBitmap();
  if (!imageBitmap) return;
  
  processing.value = true;
  saveToHistory();
  worker.postMessage({ 
    type: 'compress', 
    imageBitmap,
    options: { quality: quality.value }
  }, [imageBitmap]);
};

// 水平拼接图片
const stitchHorizontal = () => {
  if (pendingImageUrls.length === 0) {
    alert('请先选择多张图片进行拼接');
    return;
  }
  
  if (!canvas) return;
  saveToHistory();
  processing.value = true;
  
  const images: fabric.Image[] = [];
  let loadedCount = 0;
  let totalWidth = 0;
  let maxHeight = 0;
  
  pendingImageUrls.forEach((url) => {
    fabric.Image.fromURL(url).then((img) => {
      images.push(img);
      loadedCount++;
      
      if (loadedCount === pendingImageUrls.length) {
        images.forEach((img) => {
          totalWidth += img.width!;
          maxHeight = Math.max(maxHeight, img.height!);
        });
        
        canvas!.setWidth(totalWidth);
        canvas!.setHeight(maxHeight);
        canvas!.clear();
        
        let currentX = 0;
        images.forEach((img) => {
          img.set({
            left: currentX,
            top: 0,
            selectable: false,
          });
          canvas!.add(img);
          currentX += img.width!;
        });
        
        canvas!.renderAll();
        imageStore.setImageUrl(canvas!.toDataURL());
        processing.value = false;
        hasImage.value = true;
        saveToHistory();
      }
    });
  });
};

// 垂直拼接图片
const stitchVertical = () => {
  if (pendingImageUrls.length === 0) {
    alert('请先选择多张图片进行拼接');
    return;
  }
  
  if (!canvas) return;
  saveToHistory();
  processing.value = true;
  
  const images: fabric.Image[] = [];
  let loadedCount = 0;
  let totalHeight = 0;
  let maxWidth = 0;
  
  pendingImageUrls.forEach((url) => {
    fabric.Image.fromURL(url).then((img) => {
      images.push(img);
      loadedCount++;
      
      if (loadedCount === pendingImageUrls.length) {
        images.forEach((img) => {
          totalHeight += img.height!;
          maxWidth = Math.max(maxWidth, img.width!);
        });
        
        canvas!.setWidth(maxWidth);
        canvas!.setHeight(totalHeight);
        canvas!.clear();
        
        let currentY = 0;
        images.forEach((img) => {
          img.set({
            left: 0,
            top: currentY,
            selectable: false,
          });
          canvas!.add(img);
          currentY += img.height!;
        });
        
        canvas!.renderAll();
        imageStore.setImageUrl(canvas!.toDataURL());
        processing.value = false;
        hasImage.value = true;
        saveToHistory();
      }
    });
  });
};

const download = () => {
  if (!canvas) return;
  const link = document.createElement('a');
  link.download = 'image-editor-result.jpg';
  link.href = canvas.toDataURL({
    format: 'jpeg',
    quality: 1.0,
    multiplier: 1,
  });
  link.click();
};

</script>

<style scoped>
.btn {
  @apply w-full px-4 py-2 font-semibold text-gray-800 bg-gray-200 rounded-md shadow-sm hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600;
}
.btn-primary {
  @apply w-full px-4 py-2 font-semibold text-white bg-green-600 rounded-md shadow-sm hover:bg-green-700;
}
</style>

// Web Worker 图像处理
self.onmessage = function(e: MessageEvent) {
  const { type, imageData, options } = e.data;
  
  switch (type) {
    case 'grayscale':
      processGrayscale(imageData);
      break;
    case 'sepia':
      processSepia(imageData);
      break;
    case 'compress':
      processCompress(imageData, options);
      break;
    case 'crop':
      processCrop(imageData, options);
      break;
    default:
      self.postMessage({ error: 'Unknown operation' });
  }
};

function processGrayscale(imageData: ImageData) {
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    const avg = (r + g + b) / 3;
    data[i] = avg;
    data[i + 1] = avg;
    data[i + 2] = avg;
  }
  self.postMessage({ imageData });
}

function processSepia(imageData: ImageData) {
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] ?? 0;
    const g = data[i + 1] ?? 0;
    const b = data[i + 2] ?? 0;
    data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
    data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
    data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
  }
  self.postMessage({ imageData });
}

function processCompress(imageData: ImageData, options: { quality: number }) {
  // 压缩处理在 Worker 中通过 Canvas 完成
  const canvas = new OffscreenCanvas(imageData.width, imageData.height);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.putImageData(imageData, 0, 0);
    canvas.convertToBlob({ type: 'image/jpeg', quality: options.quality }).then((blob) => {
      blob.arrayBuffer().then((buffer) => {
        self.postMessage({ 
          compressed: true,
          buffer,
          width: imageData.width,
          height: imageData.height
        });
      });
    });
  }
}

function processCrop(imageData: ImageData, options: { x: number; y: number; width: number; height: number }) {
  const canvas = new OffscreenCanvas(options.width, options.height);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // 创建临时 canvas 绘制原图
    const tempCanvas = new OffscreenCanvas(imageData.width, imageData.height);
    const tempCtx = tempCanvas.getContext('2d');
    if (tempCtx) {
      tempCtx.putImageData(imageData, 0, 0);
      // 裁剪
      ctx.drawImage(
        tempCanvas,
        options.x, options.y, options.width, options.height,
        0, 0, options.width, options.height
      );
      const croppedData = ctx.getImageData(0, 0, options.width, options.height);
      self.postMessage({ imageData: croppedData });
    }
  }
}


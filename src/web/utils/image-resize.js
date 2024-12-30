const sizeLogo = (width, height) => {
  if (width / height > 1) {
    return { ctxWidth: width, ctxHeight: width };
  }
  return { ctxWidth: height, ctxHeight: height };
};

export const resizeImage = image => {
  const { ctxWidth, ctxHeight } = sizeLogo(image.width, image.height);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  /* Handler translate image inside canvas */
  let dx = 0;
  let dy = 0;
  if (image.width / image.height > 1) {
    dy = (ctxWidth - image.height) / 2;
  } else {
    dx = (ctxHeight - image.width) / 2;
  }
  /* Draw Image to Canvas */
  ctx.canvas.width = ctxWidth;
  ctx.canvas.height = ctxHeight;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, ctxWidth, ctxHeight);
  ctx.restore();
  ctx.drawImage(
    image,
    0,
    0,
    image.width,
    image.height,
    dx,
    dy,
    image.width,
    image.height
  );
  ctx.restore();

  return canvas;
};

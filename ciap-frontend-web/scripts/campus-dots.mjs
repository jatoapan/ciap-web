// Reduce el dibujo del campus a una imagen de 240 × 40: cada píxel es un punto de DotCampus.astro.
import sharp from 'sharp';
await sharp('src/assets/campus-escena.svg', { density: 72 })
  .resize(240, 40, { fit: 'fill' })
  .modulate({ brightness: 1.45, saturation: 1.15 })
  .png()
  .toFile('src/assets/campus-puntos.png');

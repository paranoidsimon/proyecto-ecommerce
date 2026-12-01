import assert from 'node:assert/strict';
import { unlink } from 'node:fs/promises';
import { once } from 'node:events';
import path from 'node:path';
import express from 'express';
import test from 'node:test';
import {
  productImageDirectory,
  uploadProductImage,
} from '../middlewares/product_image_upload_middleware.js';

test('guarda imágenes permitidas y rechaza formatos no admitidos', async t => {
  const app = express();
  let uploadedFilename;
  app.use('/uploads/products', express.static(productImageDirectory, {
    fallthrough: false,
    index: false,
    maxAge: '1d',
  }));
  app.post('/upload', uploadProductImage, (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'Selecciona una imagen JPG, PNG o WebP' });
      return;
    }
    uploadedFilename = req.file.filename;
    res.status(201).json({ filename: uploadedFilename });
  });
  app.use((error, req, res, next) => {
    res.status(error.statusCode || 500).json({ error: error.message });
  });

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    if (uploadedFilename)
      await unlink(path.join(productImageDirectory, uploadedFilename));
  });

  const address = server.address();
  const imageContent = 'image bytes';
  const imageForm = new FormData();
  imageForm.append('image', new Blob([imageContent], { type: 'image/png' }), 'photo.png');
  const uploaded = await fetch(`http://127.0.0.1:${address.port}/upload`, {
    method: 'POST',
    body: imageForm,
  });
  assert.equal(uploaded.status, 201);

  const servedImage = await fetch(
    `http://127.0.0.1:${address.port}/uploads/products/${uploadedFilename}`,
  );
  assert.equal(servedImage.status, 200);
  assert.equal(await servedImage.text(), imageContent);

  const invalidForm = new FormData();
  invalidForm.append('image', new Blob(['not an image'], { type: 'text/plain' }), 'notes.txt');
  const rejected = await fetch(`http://127.0.0.1:${address.port}/upload`, {
    method: 'POST',
    body: invalidForm,
  });
  assert.equal(rejected.status, 400);

  const oversizedForm = new FormData();
  oversizedForm.append(
    'image',
    new Blob([new Uint8Array(5 * 1024 * 1024 + 1)], { type: 'image/png' }),
    'large.png',
  );
  const oversized = await fetch(`http://127.0.0.1:${address.port}/upload`, {
    method: 'POST',
    body: oversizedForm,
  });
  assert.equal(oversized.status, 400);
});

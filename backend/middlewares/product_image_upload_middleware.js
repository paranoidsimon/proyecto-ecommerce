import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { httpError } from '../utils/http_error.js';

const directory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../uploads/products');
mkdirSync(directory, { recursive: true });

const extensionsByMimeType = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const upload = multer({
  storage: multer.diskStorage({
    destination: directory,
    filename: (req, file, callback) => {
      callback(null, `${randomUUID()}${extensionsByMimeType[file.mimetype]}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    callback(null, Object.hasOwn(extensionsByMimeType, file.mimetype));
  },
});

export const productImageDirectory = directory;

export function uploadProductImage(req, res, next) {
  upload.single('image')(req, res, error => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      const message = error.code === 'LIMIT_FILE_SIZE'
        ? 'La imagen no puede superar los 5 MB'
        : 'No se pudo procesar el archivo de imagen';
      next(httpError(400, message));
      return;
    }

    next(error);
  });
}

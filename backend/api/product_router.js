import { getDependency } from '../dependency.js';
import checkRoleMiddleware from '../middlewares/check_role_middleware.js';
import { uploadProductImage } from '../middlewares/product_image_upload_middleware.js';
import { httpError } from '../utils/http_error.js';

export function configureProductRouter(router) {
  const productService = getDependency('productService');
  const canManageProducts = checkRoleMiddleware(['admin', 'seller']);

  router.get('/categories', async (req, res) => {
    const manager = ['admin', 'seller'].includes(req.session?.role);
    res.json(await productService.getCategories(manager));
  });

  router.get('/products', async (req, res) => {
    const manager = ['admin', 'seller'].includes(req.session?.role);
    const products = await productService.getList({
      search: String(req.query.search ?? ''),
      category: String(req.query.category ?? ''),
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice,
      inStock: req.query.inStock === 'true',
      featured: req.query.featured,
      sort: String(req.query.sort ?? 'newest'),
    }, manager);
    res.json(products);
  });

  router.get('/products/:id', async (req, res) => {
    const manager = ['admin', 'seller'].includes(req.session?.role);
    res.json(await productService.getById(req.params.id, manager));
  });

  router.post('/products/image', canManageProducts, uploadProductImage, (req, res, next) => {
    if (!req.file) {
      next(httpError(400, 'Selecciona una imagen JPG, PNG o WebP'));
      return;
    }
    res.status(201).json({
      imageUrl: `/uploads/products/${req.file.filename}`,
    });
  });

  router.post('/products', canManageProducts, async (req, res) => {
    const product = await productService.add(req.body);
    res.status(201).json(product);
  });

  router.patch('/products/:id', canManageProducts, async (req, res) => {
    const product = await productService.update(req.params.id, req.body);
    res.json(product);
  });

  router.delete('/products/:id', canManageProducts, async (req, res) => {
    await productService.delete(req.params.id);
    res.json({ message: 'Producto eliminado correctamente' });
  });
}

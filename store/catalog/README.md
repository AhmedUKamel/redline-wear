# Catalog
- `categories/<slug>.yaml`: one file per category (copy `categories/_template/category.yaml`).
  Category images go in `categories/images/`.
- `products/<slug>/`: one folder per product (copy `products/_template/`):
  `product.yaml`, `description.html`, `images/`.
Slugs: English, lowercase kebab-case, unique, and equal to the file/folder name.
References between files use slugs; EasyOrders ids are stored in `_sync.remote_id` after creation.

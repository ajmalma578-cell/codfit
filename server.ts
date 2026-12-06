import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_PRODUCTS,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS,
  INITIAL_BANNERS,
  INITIAL_INSTAGRAM_POSTS,
  InstagramLookbookPost,
} from './src/data/catalog.ts';
import { Product, Coupon, Order, CustomerProfile, PromotionalBanner } from './src/types.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '5mb' }));

  // In-memory store initialized with CODFIT luxury catalog data
  let products: Product[] = [...INITIAL_PRODUCTS];
  let coupons: Coupon[] = [...INITIAL_COUPONS];
  let orders: Order[] = [...INITIAL_ORDERS];
  let customers: CustomerProfile[] = [...INITIAL_CUSTOMERS];
  let banners: PromotionalBanner[] = [...INITIAL_BANNERS];
  let instagramPosts: InstagramLookbookPost[] = [...INITIAL_INSTAGRAM_POSTS];
  let newsletterSubscribers: { email: string; subscribedAt: string }[] = [
    { email: 'ajmalma578@gmail.com', subscribedAt: '2026-10-12' },
    { email: 'aarav.mehta@codfit.in', subscribedAt: '2026-11-04' },
  ];

  // --- API ROUTES ---

  // Get full store bootstrap state
  app.get('/api/bootstrap', (_req, res) => {
    res.json({
      products,
      coupons,
      orders,
      customers,
      banners,
      instagramPosts,
      newsletterSubscribers,
    });
  });

  // Instagram @codfit._ Feed Sync / Extractor endpoint
  app.post('/api/instagram-extract', (req, res) => {
    const { postUrl, caption, categoryTag, priceINR, productName, department, image } = req.body;
    const chosenImage = image || INITIAL_PRODUCTS[0].primaryImage;
    const newProd: Product = {
      id: `cf-ig-${Date.now()}`,
      sku: `CF-IG-${Math.floor(100 + Math.random() * 899)}`,
      name: productName || 'CODFIT Instagram Drop Piece',
      subtitle: caption ? String(caption).slice(0, 72) : 'Extracted from @codfit._ Instagram Drop',
      department: (department as Product['department']) || 'Clothing',
      category: categoryTag || 'Jackets',
      collection: 'New Arrivals',
      priceINR: Number(priceINR) || 4999,
      discountPriceINR: Number(priceINR) ? Math.round(Number(priceINR) * 0.85) : 3999,
      colors: [{ name: 'Pure Obsidian', hex: '#050505' }],
      sizes: ['S / 38', 'M / 40', 'L / 42', 'XL / 44'],
      primaryImage: chosenImage,
      secondaryImage: chosenImage,
      gallery: [chosenImage],
      isNewArrival: true,
      isFeatured: true,
      stock: 15,
      description: caption || 'Official release extracted directly from @codfit._ Instagram feed.',
      editorialNote: `Synced from ${postUrl || 'https://www.instagram.com/codfit._'}`,
      specs: {
        fabricOrMaterial: 'CODFIT Signature Grade Material',
        origin: 'CODFIT Flagship (@codfit._)',
        careInstructions: 'Specialist care recommended.',
        fitOrDimensions: 'Contemporary Tailored Fit',
      },
      reviews: [],
    };
    products = [newProd, ...products];

    const newIgPost: InstagramLookbookPost = {
      id: `ig-${Date.now()}`,
      handle: '@codfit._',
      postUrl: postUrl || 'https://www.instagram.com/codfit._?jplx=dHFmcXduMGtxZ3o1',
      image: chosenImage,
      caption: caption || `${newProd.name} — Live now on @codfit._ #CODFIT`,
      likesCount: Math.floor(900 + Math.random() * 1500),
      date: 'Just synced',
      linkedProductId: newProd.id,
      categoryTag: categoryTag || 'Instagram Drop',
    };
    instagramPosts = [newIgPost, ...instagramPosts];

    res.status(201).json({ product: newProd, post: newIgPost });
  });

  // Products CRUD
  app.get('/api/products', (_req, res) => {
    res.json(products);
  });

  app.post('/api/products', (req, res) => {
    const body = req.body as Partial<Product>;
    if (!body.name || !body.priceINR || !body.department || !body.category) {
      res.status(400).json({ error: 'Missing required product fields' });
      return;
    }
    const newProduct: Product = {
      id: `cf-${Date.now()}`,
      sku: body.sku || `CF-26-${Math.floor(100 + Math.random() * 899)}`,
      name: body.name,
      subtitle: body.subtitle || 'Bespoke Maison Vance Creation',
      department: body.department,
      category: body.category,
      collection: body.collection || 'New Arrivals',
      priceINR: Number(body.priceINR),
      discountPriceINR: body.discountPriceINR ? Number(body.discountPriceINR) : undefined,
      colors: body.colors?.length ? body.colors : [{ name: 'Pure Obsidian', hex: '#050505' }],
      sizes: body.sizes?.length ? body.sizes : ['48 EU / M', '50 EU / L'],
      primaryImage: body.primaryImage || INITIAL_PRODUCTS[0].primaryImage,
      secondaryImage: body.secondaryImage || body.primaryImage || INITIAL_PRODUCTS[1].primaryImage,
      gallery: body.gallery?.length
        ? body.gallery
        : [body.primaryImage || INITIAL_PRODUCTS[0].primaryImage],
      isNewArrival: body.isNewArrival ?? true,
      isFeatured: body.isFeatured ?? false,
      is3DShowcaseAvailable: body.is3DShowcaseAvailable ?? false,
      threeDModelType: body.threeDModelType || 'sculpture',
      stock: Number(body.stock ?? 10),
      description: body.description || 'Crafted in our Milan and Sabae ateliers to uncompromising standards.',
      editorialNote: body.editorialNote || 'Limited Atelier Release.',
      specs: body.specs || {
        fabricOrMaterial: '100% Artisanal Material',
        origin: 'Milan, Italy',
        careInstructions: 'Specialist care only.',
        fitOrDimensions: 'Tailored silhouette.',
      },
      reviews: [],
    };
    products = [newProduct, ...products];
    res.status(201).json(newProduct);
  });

  app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    products[idx] = { ...products[idx], ...req.body, id };
    res.json(products[idx]);
  });

  app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;
    products = products.filter((p) => p.id !== id);
    res.json({ success: true });
  });

  // Add Product Review
  app.post('/api/products/:id/reviews', (req, res) => {
    const { id } = req.params;
    const product = products.find((p) => p.id === id);
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    const { author, roleOrCity, rating, title, comment } = req.body;
    const review = {
      id: `rev-${Date.now()}`,
      author: author || 'Private Client',
      roleOrCity: roleOrCity || 'Mumbai · Verified Client',
      rating: Number(rating) || 5,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      title: title || 'Exceptional Craftsmanship',
      comment: comment || '',
      verifiedPurchase: true,
    };
    product.reviews = [review, ...product.reviews];
    res.status(201).json(review);
  });

  // Orders & Checkout
  app.post('/api/orders', (req, res) => {
    const body = req.body;
    const orderNumber = `MV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerName: body.customerName || 'Private Client',
      customerEmail: body.customerEmail || 'client@maisonvance.com',
      customerPhone: body.customerPhone || '+91 98200 00000',
      shippingAddress: body.shippingAddress || {
        line1: 'Altamount Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        pinCode: '400026',
      },
      items: body.items || [],
      subtotalINR: Number(body.subtotalINR || 0),
      discountINR: Number(body.discountINR || 0),
      shippingINR: Number(body.shippingINR || 0),
      totalINR: Number(body.totalINR || 0),
      couponCode: body.couponCode,
      paymentMethod: body.paymentMethod || 'Razorpay',
      status: 'Confirmed',
      trackingNumber: `BLUEDART-LUX-${Math.floor(1000000 + Math.random() * 8999999)}`,
      createdAt: new Date().toISOString().split('T')[0],
      estimatedDelivery: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0],
    };

    // Decrement product inventory
    for (const item of newOrder.items) {
      const p = products.find((prod) => prod.id === item.productId);
      if (p) {
        p.stock = Math.max(0, p.stock - item.quantity);
      }
    }

    orders = [newOrder, ...orders];
    res.status(201).json(newOrder);
  });

  app.patch('/api/orders/:id', (req, res) => {
    const { id } = req.params;
    const idx = orders.findIndex((o) => o.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    orders[idx] = { ...orders[idx], ...req.body, id };
    res.json(orders[idx]);
  });

  // Coupons
  app.post('/api/coupons', (req, res) => {
    const { code, description, discountPercent, minOrderINR } = req.body;
    if (!code || !discountPercent) {
      res.status(400).json({ error: 'Invalid coupon parameters' });
      return;
    }
    const newCoupon: Coupon = {
      code: String(code).toUpperCase().trim(),
      description: description || 'Private Client Privilege',
      discountPercent: Number(discountPercent),
      minOrderINR: Number(minOrderINR || 0),
      active: true,
    };
    coupons = [newCoupon, ...coupons.filter((c) => c.code !== newCoupon.code)];
    res.status(201).json(newCoupon);
  });

  app.delete('/api/coupons/:code', (req, res) => {
    coupons = coupons.filter((c) => c.code !== req.params.code);
    res.json({ success: true });
  });

  // Banners
  app.put('/api/banners/:id', (req, res) => {
    const idx = banners.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Banner not found' });
      return;
    }
    banners[idx] = { ...banners[idx], ...req.body };
    res.json(banners[idx]);
  });

  // Newsletter
  app.post('/api/newsletter', (req, res) => {
    const { email } = req.body;
    if (!email || !String(email).includes('@')) {
      res.status(400).json({ error: 'Valid email address required' });
      return;
    }
    const cleanEmail = String(email).toLowerCase().trim();
    if (!newsletterSubscribers.some((s) => s.email === cleanEmail)) {
      newsletterSubscribers.unshift({
        email: cleanEmail,
        subscribedAt: new Date().toISOString().split('T')[0],
      });
    }
    res.status(201).json({ success: true, subscribersCount: newsletterSubscribers.length });
  });

  // PIN code serviceability check
  app.get('/api/pincode/:pin', (req, res) => {
    const pin = req.params.pin.trim();
    if (!/^\d{6}$/.test(pin)) {
      res.status(400).json({ serviceable: false, message: 'Enter a valid 6-digit Indian PIN code.' });
      return;
    }
    const metroPrefixes = ['400', '110', '560', '500', '600', '700', '411', '380', '682'];
    const isMetro = metroPrefixes.some((p) => pin.startsWith(p));
    res.json({
      serviceable: true,
      pinCode: pin,
      deliveryTier: isMetro ? 'White-Glove 24-48 Hr Air Courier' : 'Insured Priority 3-5 Day Delivery',
      codAvailable: true,
      estimatedDate: new Date(Date.now() + (isMetro ? 2 : 4) * 86400000).toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
    });
  });

  // Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Maison Vance Flagship Server listening on http://localhost:${PORT}`);
  });
}

startServer();

'use client';

import React, { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import {
  Plus,
  Trash2,
  Edit,
  Eye,
  EyeOff,
  Check,
  X,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { Category, Product } from '@/lib/types';
import { formatEGP } from '@/lib/utils';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  // Form states
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [material, setMaterial] = useState('');
  const [care, setCare] = useState('');
  const [price, setPrice] = useState('1250');
  const [originalPrice, setOriginalPrice] = useState('');
  const [isNewDrop, setIsNewDrop] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [imagesList, setImagesList] = useState<Array<{ url: string; colorName: string }>>([
    { url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80', colorName: '' },
  ]);
  const [categoryId, setCategoryId] = useState('');
  const [variantsList, setVariantsList] = useState<Array<{ size: string; colorName: string; colorHex: string; stock: number }>>([
    { size: 'S', colorName: 'Onyx Black', colorHex: '#111111', stock: 10 },
    { size: 'M', colorName: 'Onyx Black', colorHex: '#111111', stock: 15 },
    { size: 'L', colorName: 'Onyx Black', colorHex: '#111111', stock: 12 },
    { size: 'XL', colorName: 'Onyx Black', colorHex: '#111111', stock: 8 },
  ]);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#111111');
  const [newColorSizes, setNewColorSizes] = useState<string[]>(['S', 'M', 'L', 'XL']);
  const [newColorStock, setNewColorStock] = useState('10');
  const [formError, setFormError] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products?includeUnpublished=true');
      const data = await res.json();
      if (data.products) setProducts(data.products);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []))
      .catch((error) => console.error('Failed to load categories', error));
  }, []);

  const resetForm = () => {
    setEditingProduct(null);
    setName('');
    setSlug('');
    setDescription('');
    setMaterial('100% Egyptian Combed Cotton (420 GSM)');
    setCare('Cold wash inside-out (30°C). Air dry only.');
    setPrice('1250');
    setOriginalPrice('');
    setIsNewDrop(true);
    setIsBestSeller(false);
    setIsPublished(true);
    setImagesList([
      { url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80', colorName: '' },
    ]);
    setCategoryId('');
    setVariantsList([
      { size: 'S', colorName: 'Onyx Black', colorHex: '#111111', stock: 10 },
      { size: 'M', colorName: 'Onyx Black', colorHex: '#111111', stock: 15 },
      { size: 'L', colorName: 'Onyx Black', colorHex: '#111111', stock: 12 },
      { size: 'XL', colorName: 'Onyx Black', colorHex: '#111111', stock: 8 },
    ]);
    setNewColorName('');
    setNewColorHex('#111111');
    setNewColorSizes(['S', 'M', 'L', 'XL']);
    setNewColorStock('10');
    setFormError(null);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setSlug(p.slug);
    setDescription(p.description);
    setMaterial(p.material || '');
    setCare(p.care || '');
    setPrice(p.price.toString());
    setOriginalPrice(p.originalPrice ? p.originalPrice.toString() : '');
    setIsNewDrop(p.isNewDrop);
    setIsBestSeller(p.isBestSeller);
    setIsPublished(p.isPublished);
    setImagesList(
      p.images && p.images.length > 0
        ? p.images.map((img) => ({ url: img.url, colorName: img.colorName || '' }))
        : [{ url: '', colorName: '' }]
    );
    setCategoryId(p.categoryId || p.category?.id || '');
    setVariantsList(
      p.variants.map((v) => ({
        size: v.size,
        colorName: v.colorName,
        colorHex: v.colorHex,
        stock: v.stock,
      }))
    );
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProducts(products.filter((p) => p.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTogglePublish = async (p: Product) => {
    try {
      const res = await fetch(`/api/products/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !p.isPublished }),
      });
      if (res.ok) {
        setProducts(products.map((item) => (item.id === p.id ? { ...item, isPublished: !p.isPublished } : item)));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddColorBatch = () => {
    const trimmedColor = newColorName.trim();
    if (!trimmedColor) {
      setFormError('Please enter a color name before adding.');
      return;
    }
    if (newColorSizes.length === 0) {
      setFormError('Select at least one size for this color.');
      return;
    }
    setFormError(null);
    const defaultStock = Math.max(0, parseInt(newColorStock) || 0);
    const updated = [...variantsList];
    for (const sz of newColorSizes) {
      const exists = updated.some(
        (v) => v.size.toUpperCase() === sz.toUpperCase() && v.colorName.toLowerCase() === trimmedColor.toLowerCase()
      );
      if (!exists) {
        updated.push({
          size: sz.toUpperCase(),
          colorName: trimmedColor,
          colorHex: newColorHex || '#111111',
          stock: defaultStock,
        });
      }
    }
    setVariantsList(updated);
    setNewColorName('');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanedVariants = variantsList
      .map((v) => ({
        size: v.size.trim().toUpperCase(),
        colorName: v.colorName.trim(),
        colorHex: v.colorHex || '#111111',
        stock: Math.max(0, Number(v.stock) || 0),
      }))
      .filter((v) => v.size && v.colorName);

    if (cleanedVariants.length === 0) {
      setFormError('Please add at least one valid color and size variant.');
      return;
    }

    const payload = {
      name,
      slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      description,
      material,
      care,
      price: parseFloat(price),
      originalPrice: originalPrice ? parseFloat(originalPrice) : null,
      isNewDrop,
      isBestSeller: false,
      isPublished,
      categoryId: categoryId || null,
      images: imagesList.filter((img) => img.url.trim()),
      variants: cleanedVariants,
    };

    try {
      const res = editingProduct
        ? await fetch(`/api/products/${editingProduct.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });

      if (res.ok) {
        fetchProducts();
        setIsModalOpen(false);
      } else {
        const errData = await res.json().catch(() => ({}));
        setFormError(errData.message || 'Failed to save product.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Network error while saving product.');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-4">
          <div>
            <h1 className="font-stencil text-xl sm:text-3xl text-white">PRODUCTS CATALOG</h1>
            <p className="text-xs text-neutral-400 mt-0.5">
              Unified collection drops, pricing (1,000–1,500 EGP), and metadata.
            </p>
          </div>
          <button
            onClick={handleOpenAddModal}
            className="w-full sm:w-auto px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Drop</span>
          </button>
        </div>

        {/* 1. MOBILE PRODUCTS CARD LIST (< 640px) */}
        <div className="space-y-3 sm:hidden">
          {products.map((p) => {
            const totalStock = p.variants.reduce((acc, v) => acc + v.stock, 0);
            return (
              <div
                key={p.id}
                className="p-4 rounded-2xl bg-neutral-900/50 border border-neutral-800 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=200&q=80'}
                    alt=""
                    className="w-16 h-20 rounded-xl object-cover bg-neutral-950 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white text-xs line-clamp-1">{p.name}</p>
                    <p className="text-[10px] text-neutral-500 font-mono">/{p.slug}</p>
                    <p className="text-sm font-black text-white font-mono mt-1">
                      {formatEGP(p.price)}
                    </p>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded text-[9px] font-bold ${
                        totalStock > 10
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : totalStock > 0
                          ? 'bg-amber-500/10 text-amber-400'
                          : 'bg-red-500/10 text-red-400'
                      }`}
                    >
                      {totalStock} units in stock
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-neutral-850">
                  <button
                    onClick={() => handleTogglePublish(p)}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                      p.isPublished
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    {p.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    <span>{p.isPublished ? 'Published' : 'Draft'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEditModal(p)}
                      className="px-3 py-1 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                    >
                      <Edit className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="p-1.5 bg-neutral-800 hover:bg-red-950/60 text-neutral-400 hover:text-red-400 rounded-lg text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 2. DESKTOP PRODUCTS TABLE (>= 640px) */}
        <div className="hidden sm:block p-6 rounded-3xl bg-neutral-900/40 border border-neutral-800 overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="bg-neutral-950 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
              <tr>
                <th className="py-3 px-3">Product</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Price (EGP)</th>
                <th className="py-3 px-3">Total Stock</th>
                <th className="py-3 px-3">Badges</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-850">
              {products.map((p) => {
                const totalStock = p.variants.reduce((acc, v) => acc + v.stock, 0);
                return (
                  <tr key={p.id} className="hover:bg-neutral-800/30">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=200&q=80'}
                          alt=""
                          className="w-12 h-14 rounded-lg object-cover bg-neutral-950 flex-shrink-0"
                        />
                        <div>
                          <p className="font-bold text-white text-xs">{p.name}</p>
                          <p className="text-[10px] text-neutral-500 font-mono">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-neutral-400">{p.category?.name || 'General Drop'}</td>
                    <td className="py-3 px-3 font-mono font-bold text-white">
                      {formatEGP(p.price)}
                    </td>
                    <td className="py-3 px-3 font-mono">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          totalStock > 10
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : totalStock > 0
                            ? 'bg-amber-500/10 text-amber-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}
                      >
                        {totalStock} units
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex gap-1">
                        {p.isNewDrop && (
                          <span className="text-[9px] bg-neutral-800 text-neutral-300 px-1.5 py-0.5 rounded font-bold uppercase">
                            New
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <button
                        onClick={() => handleTogglePublish(p)}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          p.isPublished
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {p.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{p.isPublished ? 'Published' : 'Draft'}</span>
                      </button>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEditModal(p)}
                          className="p-1.5 text-neutral-400 hover:text-white bg-neutral-800 rounded-lg"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1.5 text-neutral-400 hover:text-red-400 bg-neutral-800 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT PRODUCT MODAL (Mobile-Optimized) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl sm:rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-8 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="font-stencil text-lg sm:text-xl text-white">
                {editingProduct ? 'Edit Product' : 'Add New Unified Drop'}
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                Configure garment specifications, pricing, imagery, and variant inventory.
              </p>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!editingProduct) {
                        setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
                      }
                    }}
                    required
                    placeholder="e.g. Tactical Cargo Sweats"
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                    Slug / URL Key *
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    required
                    placeholder="tactical-cargo-sweats"
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                  Catalog / Category
                </label>
                <select
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 text-white rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                >
                  <option value="">No catalog / General Drop</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                    Price (EGP) *
                  </label>
                  <input
                    type="number"
                    min="500"
                    max="3000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                    Original Price (Optional)
                  </label>
                  <input
                    type="number"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="e.g. 1500"
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-[11px] font-bold text-neutral-300 block">
                      Product Images ({imagesList.length})
                    </label>
                    <p className="text-[10px] text-neutral-500">
                      Add multiple images and link each image to a color so the store switches photos when a color is selected.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setImagesList([...imagesList, { url: '', colorName: '' }])}
                    className="text-[11px] font-bold text-red-400 hover:text-red-300 flex items-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Image</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {imagesList.map((img, idx) => {
                    const distinctColors = Array.from(
                      new Set(variantsList.map((v) => v.colorName.trim()).filter(Boolean))
                    );
                    return (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                      >
                        <div className="sm:col-span-7 flex items-center gap-2">
                          {img.url.trim() ? (
                            <img
                              src={img.url}
                              alt=""
                              className="w-9 h-10 rounded-lg object-cover bg-neutral-900 border border-neutral-800 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-10 rounded-lg bg-neutral-900 border border-neutral-800 flex-shrink-0" />
                          )}
                          <input
                            type="text"
                            value={img.url}
                            onChange={(e) => {
                              const updated = [...imagesList];
                              updated[idx] = { ...updated[idx], url: e.target.value };
                              setImagesList(updated);
                            }}
                            placeholder="https://... or /products/hoodie.jpg"
                            className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500 font-mono"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <select
                            value={img.colorName}
                            onChange={(e) => {
                              const updated = [...imagesList];
                              updated[idx] = { ...updated[idx], colorName: e.target.value };
                              setImagesList(updated);
                            }}
                            className="w-full bg-neutral-900 border border-neutral-700 text-white rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-red-500"
                          >
                            <option value="">All Colors / Default</option>
                            {distinctColors.map((col) => (
                              <option key={col} value={col}>
                                Color: {col}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-1 flex justify-end">
                          {imagesList.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setImagesList(imagesList.filter((_, i) => i !== idx))
                              }
                              className="p-1.5 text-neutral-500 hover:text-red-400"
                              title="Remove image"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed streetwear cut, silhouette, and story..."
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                    Material Info
                  </label>
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    placeholder="100% Egyptian Combed Cotton (460 GSM)"
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                    Care Instructions
                  </label>
                  <input
                    type="text"
                    value={care}
                    onChange={(e) => setCare(e.target.value)}
                    placeholder="Machine wash cold 30°C. Air dry."
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-3 pt-1">
                <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isNewDrop}
                    onChange={(e) => setIsNewDrop(e.target.checked)}
                    className="rounded text-red-500"
                  />
                  <span>New Drop</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="rounded text-red-500"
                  />
                  <span>Published</span>
                </label>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold">
                  {formError}
                </div>
              )}

              {/* Colors & Sizes Stock Manager */}
              <div className="pt-3 border-t border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white">
                    Colors & Sizes Stock ({variantsList.length} variants)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setVariantsList([
                        ...variantsList,
                        { size: 'M', colorName: '', colorHex: '#111111', stock: 10 },
                      ])
                    }
                    className="text-[11px] font-bold text-red-400 hover:text-red-300 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Single Row</span>
                  </button>
                </div>

                {/* Quick Add Color + Multiple Sizes */}
                <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2.5">
                  <p className="text-[11px] font-bold text-neutral-300">
                    Quick Add Color with Sizes
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <div className="sm:col-span-5 flex items-center gap-2">
                      <input
                        type="color"
                        value={newColorHex}
                        onChange={(e) => setNewColorHex(e.target.value)}
                        className="w-8 h-8 rounded-lg bg-transparent border border-neutral-700 cursor-pointer flex-shrink-0"
                        title="Pick color"
                      />
                      <input
                        type="text"
                        value={newColorName}
                        onChange={(e) => setNewColorName(e.target.value)}
                        placeholder="Color name (e.g. Sand)"
                        className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div className="sm:col-span-4 flex flex-wrap gap-1">
                      {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((sz) => {
                        const active = newColorSizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              setNewColorSizes(
                                active
                                  ? newColorSizes.filter((s) => s !== sz)
                                  : [...newColorSizes, sz]
                              )
                            }
                            className={`px-2 py-1 rounded text-[10px] font-bold border transition-colors ${
                              active
                                ? 'bg-white text-black border-white'
                                : 'bg-neutral-900 text-neutral-400 border-neutral-700'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                    <div className="sm:col-span-3 flex items-center gap-1.5">
                      <input
                        type="number"
                        min="0"
                        value={newColorStock}
                        onChange={(e) => setNewColorStock(e.target.value)}
                        placeholder="Qty"
                        className="w-14 bg-neutral-900 border border-neutral-700 rounded-lg px-2 py-1.5 text-xs text-white font-mono"
                      />
                      <button
                        type="button"
                        onClick={handleAddColorBatch}
                        className="flex-1 py-1.5 px-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-[11px] font-bold whitespace-nowrap"
                      >
                        + Add Color
                      </button>
                    </div>
                  </div>
                </div>

                {/* Editable Variants List */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {variantsList.map((v, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-12 gap-2 items-center p-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs"
                    >
                      <div className="col-span-5 flex items-center gap-1.5">
                        <input
                          type="color"
                          value={v.colorHex || '#111111'}
                          onChange={(e) => {
                            const updated = [...variantsList];
                            updated[i] = { ...updated[i], colorHex: e.target.value };
                            setVariantsList(updated);
                          }}
                          className="w-7 h-7 rounded bg-transparent border border-neutral-700 cursor-pointer flex-shrink-0"
                        />
                        <input
                          type="text"
                          value={v.colorName}
                          onChange={(e) => {
                            const updated = [...variantsList];
                            updated[i] = { ...updated[i], colorName: e.target.value };
                            setVariantsList(updated);
                          }}
                          placeholder="Color"
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-2 py-1 text-xs text-white"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="text"
                          value={v.size}
                          onChange={(e) => {
                            const updated = [...variantsList];
                            updated[i] = { ...updated[i], size: e.target.value.toUpperCase() };
                            setVariantsList(updated);
                          }}
                          placeholder="Size"
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-2 py-1 text-xs text-white font-mono uppercase text-center"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          min="0"
                          value={v.stock}
                          onChange={(e) => {
                            const updated = [...variantsList];
                            updated[i] = { ...updated[i], stock: Math.max(0, parseInt(e.target.value) || 0) };
                            setVariantsList(updated);
                          }}
                          placeholder="Qty"
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-lg px-2 py-1 text-xs text-white font-mono text-center"
                        />
                      </div>
                      <div className="col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setVariantsList(variantsList.filter((_, idx) => idx !== i))}
                          className="p-1 text-neutral-500 hover:text-red-400"
                          title="Remove variant"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex gap-2 sm:gap-3">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-colors"
                >
                  Save Drop
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

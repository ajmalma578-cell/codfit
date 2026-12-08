import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Megaphone,
  ShoppingBag,
  Camera,
  FileText,
  Layers,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Edit3,
  CheckCircle2,
  AlertCircle,
  LogOut,
  ExternalLink,
  Loader2,
  UploadCloud,
  KeyRound,
  X,
} from 'lucide-react';
import {
  CmsAbout,
  CmsCampaign,
  CmsCollection,
  CmsLookbookEntry,
  MainDepartment,
  Product,
} from '../types.ts';
import { ImageDropUploader } from './ImageDropUploader.tsx';

type CmsModule = 'campaigns' | 'products' | 'lookbook' | 'about' | 'collections';

interface AdminCmsStatePayload {
  campaigns: CmsCampaign[];
  products: Product[];
  lookbook: CmsLookbookEntry[];
  about: CmsAbout;
  collections: CmsCollection[];
}

interface AdminDashboardViewProps {
  token: string;
  adminEmail: string;
  brandLogo: string;
  onLogout: () => void;
  onPreviewStorefront: () => void;
  onPublicContentUpdated: () => Promise<void>;
}

interface DeleteConfirmationTarget {
  section: 'campaigns' | 'products' | 'lookbook' | 'collections';
  id: string;
  label: string;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  token,
  adminEmail,
  brandLogo,
  onLogout,
  onPreviewStorefront,
  onPublicContentUpdated,
}) => {
  const [activeModule, setActiveModule] = useState<CmsModule>('campaigns');
  const [cmsState, setCmsState] = useState<AdminCmsStatePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmationTarget | null>(null);

  // Selected/editing states per module
  const [editingCampaign, setEditingCampaign] = useState<CmsCampaign | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingLookbook, setEditingLookbook] = useState<CmsLookbookEntry | null>(null);
  const [editingCollection, setEditingCollection] = useState<CmsCollection | null>(null);
  const [aboutDraft, setAboutDraft] = useState<CmsAbout | null>(null);

  // Fixed password modal state
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [newFixedPassword, setNewFixedPassword] = useState('');
  const [confirmFixedPassword, setConfirmFixedPassword] = useState('');

  const showNotice = useCallback((type: 'success' | 'error', message: string) => {
    setNotice({ type, message });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  }, []);

  const authHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const fetchCmsState = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/cms', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      if (!res.ok) throw new Error('Failed to load CMS content.');
      const data = (await res.json()) as AdminCmsStatePayload;
      setCmsState(data);
      if (data.about) {
        setAboutDraft(data.about);
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Unable to load CMS data.');
    } finally {
      setLoading(false);
    }
  }, [token, onLogout, showNotice]);

  useEffect(() => {
    void fetchCmsState();
  }, [fetchCmsState]);

  const unpublishedCount = useMemo(() => {
    if (!cmsState) return 0;
    const countItems = (arr: { hasUnpublishedChanges?: boolean; status?: string }[]) =>
      arr.filter((x) => x.hasUnpublishedChanges || x.status === 'draft').length;
    return (
      countItems(cmsState.campaigns) +
      countItems(cmsState.products) +
      countItems(cmsState.lookbook) +
      countItems(cmsState.collections) +
      (cmsState.about?.hasUnpublishedChanges || cmsState.about?.status === 'draft' ? 1 : 0)
    );
  }, [cmsState]);

  // =========================================================================
  // GENERIC SAVE / PUBLISH / VISIBILITY / REORDER / DELETE HANDLERS
  // =========================================================================

  const saveSectionItem = async (
    section: 'campaigns' | 'products' | 'lookbook' | 'collections',
    item: any,
    mode: 'draft' | 'publish',
    onAfterSave?: () => void
  ) => {
    setSaving(true);
    try {
      const isExisting =
        Boolean(item.id) &&
        cmsState?.[section]?.some((existing: { id: string }) => existing.id === item.id);
      const url = isExisting
        ? `/api/admin/cms/${section}/${encodeURIComponent(item.id)}`
        : `/api/admin/cms/${section}`;
      const method = isExisting ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify({ item, mode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save changes.');

      await fetchCmsState();
      if (mode === 'publish') {
        await onPublicContentUpdated();
        showNotice('success', 'Published to live CODFIT storefront.');
      } else {
        showNotice('success', 'Saved as draft.');
      }
      onAfterSave?.();
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (
    section: 'campaigns' | 'products' | 'lookbook' | 'collections',
    item: any
  ) => {
    const nextVisible = !(item.visible !== false);
    const mode = item.status === 'draft' && item.hasUnpublishedChanges ? 'draft' : 'publish';
    await saveSectionItem(section, { ...item, visible: nextVisible }, mode);
  };

  const publishSingleItem = async (
    section: 'campaigns' | 'products' | 'lookbook' | 'collections',
    id: string
  ) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/cms/${section}/${encodeURIComponent(id)}/publish`, {
        method: 'POST',
        headers: authHeaders,
      });
      if (!res.ok) throw new Error('Publish failed.');
      await fetchCmsState();
      await onPublicContentUpdated();
      showNotice('success', 'Draft published to live website.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Failed to publish draft.');
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (
    section: 'campaigns' | 'products' | 'lookbook' | 'collections',
    list: { id: string }[],
    index: number,
    direction: -1 | 1
  ) => {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const reordered = [...list];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    const orderedIds = reordered.map((x) => x.id);

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/cms/${section}/reorder`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({ orderedIds }),
      });
      if (!res.ok) throw new Error('Could not update display order.');
      const updated = (await res.json()) as AdminCmsStatePayload;
      setCmsState(updated);
      await onPublicContentUpdated();
      showNotice('success', 'Display order updated.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Reorder failed.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/cms/${deleteTarget.section}/${encodeURIComponent(deleteTarget.id)}`,
        {
          method: 'DELETE',
          headers: authHeaders,
        }
      );
      if (!res.ok) throw new Error('Failed to delete item.');
      await fetchCmsState();
      await onPublicContentUpdated();
      if (deleteTarget.section === 'campaigns' && editingCampaign?.id === deleteTarget.id) {
        setEditingCampaign(null);
      }
      if (deleteTarget.section === 'products' && editingProduct?.id === deleteTarget.id) {
        setEditingProduct(null);
      }
      if (deleteTarget.section === 'lookbook' && editingLookbook?.id === deleteTarget.id) {
        setEditingLookbook(null);
      }
      if (deleteTarget.section === 'collections' && editingCollection?.id === deleteTarget.id) {
        setEditingCollection(null);
      }
      showNotice('success', `Deleted "${deleteTarget.label}".`);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setSaving(false);
      setDeleteTarget(null);
    }
  };

  const handlePublishAll = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/cms/publish-all', {
        method: 'POST',
        headers: authHeaders,
      });
      if (!res.ok) throw new Error('Could not publish drafts.');
      const data = (await res.json()) as AdminCmsStatePayload;
      setCmsState(data);
      if (data.about) setAboutDraft(data.about);
      await onPublicContentUpdated();
      showNotice('success', 'All pending drafts published to live website.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Publish all failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAbout = async (mode: 'draft' | 'publish') => {
    if (!aboutDraft) return;
    if (!aboutDraft.heading.trim()) {
      showNotice('error', 'About heading is required.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/cms/about', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({ about: aboutDraft, mode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save About section.');
      await fetchCmsState();
      if (mode === 'publish') {
        await onPublicContentUpdated();
        showNotice('success', 'About section published to live storefront.');
      } else {
        showNotice('success', 'About section saved as draft.');
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'About save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateFixedPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newFixedPassword.length < 8) {
      showNotice('error', 'Fixed password must be at least 8 characters long.');
      return;
    }
    if (newFixedPassword !== confirmFixedPassword) {
      showNotice('error', 'Passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/auth/password', {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify({ email: adminEmail, password: newFixedPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to update fixed password.');
      setPasswordModalOpen(false);
      setNewFixedPassword('');
      setConfirmFixedPassword('');
      showNotice('success', 'Fixed administrator password saved to database.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Password update failed.');
    } finally {
      setSaving(false);
    }
  };

  // =========================================================================
  // NEW ITEM FACTORIES
  // =========================================================================

  const startNewCampaign = () => {
    setEditingCampaign({
      id: '',
      title: '',
      eyebrow: 'NEW SEASON DROP',
      description: '',
      bannerImage: '',
      ctaText: 'EXPLORE DROP',
      targetSection: 'catalog',
      displayOrder: (cmsState?.campaigns.length || 0) + 1,
      visible: true,
      status: 'draft',
    });
  };

  const startNewProduct = () => {
    setEditingProduct({
      id: '',
      sku: `CF-26-${Math.floor(100 + Math.random() * 899)}`,
      name: '',
      subtitle: '',
      department: 'Clothing',
      category: 'Shirts',
      collection: 'New Arrivals',
      priceINR: 2999,
      discountPriceINR: 2299,
      colors: [{ name: 'Obsidian Black', hex: '#0B0B0B' }],
      sizes: ['S', 'M', 'L', 'XL'],
      primaryImage: '',
      secondaryImage: '',
      gallery: [],
      isNewArrival: true,
      isFeatured: true,
      is3DShowcaseAvailable: false,
      stock: 1,
      description: '',
      editorialNote: 'CODFIT Drop Release',
      specs: {
        fabricOrMaterial: '100% Combed Cotton',
        origin: 'CODFIT Studio',
        careInstructions: 'Cold wash inside-out.',
        fitOrDimensions: 'Relaxed Fit',
      },
      reviews: [],
      displayOrder: (cmsState?.products.length || 0) + 1,
      visible: true,
      status: 'draft',
    });
  };

  const startNewLookbook = () => {
    setEditingLookbook({
      id: '',
      title: '',
      description: '',
      tag: 'LOOKBOOK DROP',
      images: [],
      linkedProductId: cmsState?.products[0]?.id,
      displayOrder: (cmsState?.lookbook.length || 0) + 1,
      visible: true,
      status: 'draft',
    });
  };

  const startNewCollection = () => {
    setEditingCollection({
      id: '',
      name: '',
      eyebrow: 'CODFIT COLLECTION · @codfit._',
      description: '',
      coverImage: '',
      images: [],
      departmentLink: 'All',
      displayOrder: (cmsState?.collections.length || 0) + 1,
      visible: true,
      status: 'draft',
    });
  };

  const navModules: { id: CmsModule; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
    { id: 'campaigns', label: 'Campaigns', icon: Megaphone, count: cmsState?.campaigns.length },
    { id: 'products', label: 'Products', icon: ShoppingBag, count: cmsState?.products.length },
    { id: 'lookbook', label: 'Lookbook', icon: Camera, count: cmsState?.lookbook.length },
    { id: 'about', label: 'About', icon: FileText },
    { id: 'collections', label: 'Collections', icon: Layers, count: cmsState?.collections.length },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      {/* Top CMS Bar */}
      <header className="sticky top-0 z-30 bg-[#0B0B0B]/95 backdrop-blur-md border-b border-white/15 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {brandLogo && (
              <img
                src={brandLogo}
                alt="CODFIT"
                className="w-8 h-8 rounded-full object-cover border border-white/25"
              />
            )}
            <div>
              <div className="font-mono-tabular text-[10px] tracking-[0.22em] uppercase text-[#BDBDBD]">
                CODFIT CONTENT STUDIO · {adminEmail}
              </div>
              <div className="font-display-cutline text-base sm:text-lg uppercase tracking-[-0.02em] text-white">
                WEBSITE CMS
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {unpublishedCount > 0 && (
              <button
                type="button"
                disabled={saving}
                onClick={handlePublishAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white text-[#050505] font-mono-tabular text-[10px] font-bold tracking-[0.16em] uppercase hover:bg-[#E8E8E8] transition-colors cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Publish Drafts ({unpublishedCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPasswordModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/20 font-mono-tabular text-[10px] tracking-[0.16em] uppercase text-white hover:border-white transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Fixed Password</span>
            </button>

            <button
              type="button"
              onClick={onPreviewStorefront}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/20 font-mono-tabular text-[10px] tracking-[0.16em] uppercase text-white hover:border-white transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Site</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/20 font-mono-tabular text-[10px] tracking-[0.16em] uppercase text-[#BDBDBD] hover:text-white hover:border-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Fixed Password Update Modal */}
      {passwordModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6">
          <form
            onSubmit={handleUpdateFixedPassword}
            className="max-w-md w-full bg-[#0B0B0B] border border-white/25 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#BDBDBD]">
                  CODFIT ADMIN SECURITY
                </div>
                <h3 className="font-display-cutline text-lg uppercase text-white mt-0.5">
                  SET FIXED ADMIN PASSWORD
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="p-1 text-[#BDBDBD] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#BDBDBD] leading-relaxed">
              Save a fixed administrator password encrypted in PostgreSQL (`admin_users`) and SQLite.
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1">
                  New Fixed Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newFixedPassword}
                  onChange={(e) => setNewFixedPassword(e.target.value)}
                  placeholder="Enter new fixed password"
                  className="w-full bg-[#161616] border border-white/20 px-3 py-2.5 text-white focus:outline-none focus:border-white"
                />
              </div>
              <div>
                <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1">
                  Confirm Fixed Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmFixedPassword}
                  onChange={(e) => setConfirmFixedPassword(e.target.value)}
                  placeholder="Confirm fixed password"
                  className="w-full bg-[#161616] border border-white/20 px-3 py-2.5 text-white focus:outline-none focus:border-white"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="px-4 py-2 border border-white/20 font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-white text-[#050505] font-mono-tabular text-[10px] font-bold uppercase tracking-[0.16em] hover:bg-[#E8E8E8] cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Fixed Password'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Success / Error Notification Bar */}
      {notice && (
        <div
          className={`border-b px-4 sm:px-6 lg:px-8 py-2.5 text-xs font-mono-tabular tracking-[0.12em] uppercase flex items-center justify-between ${
            notice.type === 'success'
              ? 'bg-white text-[#050505] border-black/15'
              : 'bg-[#1F1F1F] text-white border-white/30'
          }`}
        >
          <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {notice.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{notice.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Responsive Layout: Minimal Sidebar + Workspace */}
      <div className="max-w-[1440px] w-full mx-auto flex-1 flex flex-col lg:flex-row">
        {/* Minimal Sidebar (5 Sections Only) */}
        <aside className="lg:w-60 shrink-0 border-b lg:border-b-0 lg:border-r border-white/15 bg-[#080808] p-3 sm:p-4 lg:p-6">
          <div className="hidden lg:block font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#BDBDBD]/60 mb-4 px-2">
            CONTENT SECTIONS
          </div>
          <nav className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-1 gap-1.5">
            {navModules.map((mod) => {
              const Icon = mod.icon;
              const isActive = activeModule === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveModule(mod.id)}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 text-left font-mono-tabular text-[11px] tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#050505] border-white font-semibold'
                      : 'bg-transparent text-[#E8E8E8]/80 border-transparent hover:border-white/20 hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{mod.label}</span>
                  </span>
                  {typeof mod.count === 'number' && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 ${
                        isActive ? 'bg-[#050505] text-white' : 'bg-white/10 text-[#BDBDBD]'
                      }`}
                    >
                      {mod.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Module Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {loading || !cmsState ? (
            <div className="py-20 flex items-center justify-center gap-2.5 font-mono-tabular text-xs uppercase tracking-[0.18em] text-[#BDBDBD]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading content database...</span>
            </div>
          ) : (
            <>
              {/* ========================================================= */}
              {/* 1. CAMPAIGNS MODULE                                       */}
              {/* ========================================================= */}
              {activeModule === 'campaigns' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
                    <div>
                      <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#BDBDBD]">
                        SECTION 01 · HERO &amp; PROMO BANNERS
                      </div>
                      <h2 className="font-display-cutline text-2xl sm:text-3xl uppercase text-white mt-1">
                        CAMPAIGNS
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={startNewCampaign}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#050505] font-mono-tabular text-xs font-bold tracking-[0.16em] uppercase hover:bg-[#E8E8E8] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Campaign</span>
                    </button>
                  </div>

                  {editingCampaign && (
                    <div className="bg-[#0B0B0B] border border-white/25 p-5 sm:p-6 space-y-5">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <span className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-white font-semibold">
                          {editingCampaign.id ? 'Edit Campaign' : 'New Campaign'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditingCampaign(null)}
                          className="p-1 text-[#BDBDBD] hover:text-white cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Campaign Title *
                          </label>
                          <input
                            type="text"
                            value={editingCampaign.title}
                            onChange={(e) =>
                              setEditingCampaign({ ...editingCampaign, title: e.target.value })
                            }
                            placeholder="e.g. FW/2026 TRANSIT CAMPAIGN"
                            className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                        </div>
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Eyebrow Label
                          </label>
                          <input
                            type="text"
                            value={editingCampaign.eyebrow}
                            onChange={(e) =>
                              setEditingCampaign({ ...editingCampaign, eyebrow: e.target.value })
                            }
                            placeholder="e.g. FW/2026 NEW COLLECTION"
                            className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                        </div>
                      </div>

                      <div className="text-xs">
                        <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                          Campaign Description
                        </label>
                        <textarea
                          rows={3}
                          value={editingCampaign.description}
                          onChange={(e) =>
                            setEditingCampaign({ ...editingCampaign, description: e.target.value })
                          }
                          placeholder="Describe the campaign drop..."
                          className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            CTA Button Text
                          </label>
                          <input
                            type="text"
                            value={editingCampaign.ctaText}
                            onChange={(e) =>
                              setEditingCampaign({ ...editingCampaign, ctaText: e.target.value })
                            }
                            className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                        </div>
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Target Destination
                          </label>
                          <select
                            value={editingCampaign.targetSection}
                            onChange={(e) =>
                              setEditingCampaign({
                                ...editingCampaign,
                                targetSection: e.target.value as CmsCampaign['targetSection'],
                              })
                            }
                            className="w-full bg-[#161616] border border-white/20 px-3 py-2.5 text-white focus:outline-none focus:border-white"
                          >
                            <option value="shirts-tees-drop-section">Shirts &amp; Tees Drop</option>
                            <option value="sunglasses-drop-section">Sunglasses Drop</option>
                            <option value="accessories-drop-section">Accessories Drop</option>
                            <option value="codfit-lookbook-section">Lookbook</option>
                            <option value="catalog">Full Catalogue</option>
                          </select>
                        </div>
                        <div className="flex items-end">
                          <label className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[#161616] border border-white/20 cursor-pointer">
                            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-white">
                              Visible on Website
                            </span>
                            <input
                              type="checkbox"
                              checked={editingCampaign.visible}
                              onChange={(e) =>
                                setEditingCampaign({
                                  ...editingCampaign,
                                  visible: e.target.checked,
                                })
                              }
                              className="accent-white w-4 h-4"
                            />
                          </label>
                        </div>
                      </div>

                      <ImageDropUploader
                        token={token}
                        label="Campaign Banner Image *"
                        helperText="Drag & drop or click to upload/replace banner"
                        images={editingCampaign.bannerImage ? [editingCampaign.bannerImage] : []}
                        multiple={false}
                        onChange={(urls) =>
                          setEditingCampaign({
                            ...editingCampaign,
                            bannerImage: urls[0] || '',
                          })
                        }
                        onNotify={showNotice}
                      />

                      <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => setEditingCampaign(null)}
                          className="px-4 py-2.5 border border-white/20 font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#BDBDBD] hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            if (!editingCampaign.title.trim() || !editingCampaign.bannerImage) {
                              showNotice('error', 'Campaign title and banner image are required.');
                              return;
                            }
                            void saveSectionItem('campaigns', editingCampaign, 'draft', () =>
                              setEditingCampaign(null)
                            );
                          }}
                          className="px-5 py-2.5 border border-white text-white font-mono-tabular text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white/10 cursor-pointer disabled:opacity-50"
                        >
                          Save Draft
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            if (!editingCampaign.title.trim() || !editingCampaign.bannerImage) {
                              showNotice('error', 'Campaign title and banner image are required.');
                              return;
                            }
                            void saveSectionItem('campaigns', editingCampaign, 'publish', () =>
                              setEditingCampaign(null)
                            );
                          }}
                          className="px-6 py-2.5 bg-white text-[#050505] font-mono-tabular text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#E8E8E8] cursor-pointer disabled:opacity-50"
                        >
                          Publish
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Campaigns List */}
                  <div className="space-y-3">
                    {cmsState.campaigns.map((camp, idx) => (
                      <div
                        key={camp.id}
                        className="bg-[#0B0B0B] border border-white/15 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-24 h-16 bg-[#181818] border border-white/10 shrink-0 overflow-hidden">
                            {camp.bannerImage && (
                              <img
                                src={camp.bannerImage}
                                alt={camp.title}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[10px] uppercase tracking-[0.14em]">
                              <span className="text-[#BDBDBD]">#{idx + 1} · {camp.eyebrow}</span>
                              <span
                                className={`px-1.5 py-0.5 ${
                                  camp.hasUnpublishedChanges || camp.status === 'draft'
                                    ? 'bg-white/15 text-white'
                                    : 'border border-white/25 text-[#BDBDBD]'
                                }`}
                              >
                                {camp.hasUnpublishedChanges || camp.status === 'draft'
                                  ? 'DRAFT CHANGES'
                                  : 'PUBLISHED'}
                              </span>
                              {!camp.visible && (
                                <span className="px-1.5 py-0.5 border border-white/20 text-[#BDBDBD]">
                                  HIDDEN
                                </span>
                              )}
                            </div>
                            <div className="text-sm font-semibold text-white truncate">
                              {camp.title}
                            </div>
                            <div className="text-xs text-[#BDBDBD] line-clamp-1">
                              {camp.description}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 ml-auto shrink-0">
                          {(camp.hasUnpublishedChanges || camp.status === 'draft') && (
                            <button
                              type="button"
                              onClick={() => void publishSingleItem('campaigns', camp.id)}
                              className="px-2.5 py-1.5 bg-white text-[#050505] font-mono-tabular text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                            >
                              Publish
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              void handleReorder('campaigns', cmsState.campaigns, idx, -1)
                            }
                            title="Move Up"
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === cmsState.campaigns.length - 1}
                            onClick={() =>
                              void handleReorder('campaigns', cmsState.campaigns, idx, 1)
                            }
                            title="Move Down"
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void toggleVisibility('campaigns', camp)}
                            title={camp.visible ? 'Hide Campaign' : 'Show Campaign'}
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                          >
                            {camp.visible ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCampaign(camp)}
                            title="Edit Campaign"
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                section: 'campaigns',
                                id: camp.id,
                                label: camp.title,
                              })
                            }
                            title="Delete Campaign"
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* 2. PRODUCTS MODULE                                        */}
              {/* ========================================================= */}
              {activeModule === 'products' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
                    <div>
                      <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#BDBDBD]">
                        SECTION 02 · CATALOGUE ITEMS &amp; MULTI-IMAGE GALLERIES
                      </div>
                      <h2 className="font-display-cutline text-2xl sm:text-3xl uppercase text-white mt-1">
                        PRODUCTS
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={startNewProduct}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#050505] font-mono-tabular text-xs font-bold tracking-[0.16em] uppercase hover:bg-[#E8E8E8] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Product</span>
                    </button>
                  </div>

                  {editingProduct && (
                    <div className="bg-[#0B0B0B] border border-white/25 p-5 sm:p-6 space-y-5">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <span className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-white font-semibold">
                          {editingProduct.id ? `Edit: ${editingProduct.name}` : 'New Product'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="p-1 text-[#BDBDBD] hover:text-white cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Product Name *
                          </label>
                          <input
                            type="text"
                            value={editingProduct.name}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, name: e.target.value })
                            }
                            placeholder="e.g. CODFIT Obsidian Check Overshirt"
                            className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                        </div>
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Subtitle
                          </label>
                          <input
                            type="text"
                            value={editingProduct.subtitle}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, subtitle: e.target.value })
                            }
                            placeholder="Short material or finish highlight"
                            className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                        </div>
                      </div>

                      <div className="text-xs">
                        <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                          Product Description
                        </label>
                        <textarea
                          rows={3}
                          value={editingProduct.description}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, description: e.target.value })
                          }
                          placeholder="Full editorial product description..."
                          className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                        />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Department
                          </label>
                          <select
                            value={editingProduct.department}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                department: e.target.value as MainDepartment,
                              })
                            }
                            className="w-full bg-[#161616] border border-white/20 px-3 py-2.5 text-white focus:outline-none focus:border-white"
                          >
                            <option value="Clothing">Clothing</option>
                            <option value="Sunglasses">Sunglasses</option>
                            <option value="Accessories">Accessories</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Category
                          </label>
                          <input
                            type="text"
                            value={editingProduct.category}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, category: e.target.value })
                            }
                            className="w-full bg-[#161616] border border-white/20 px-3 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                        </div>
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            MRP (₹)
                          </label>
                          <input
                            type="number"
                            value={editingProduct.priceINR}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                priceINR: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full bg-[#161616] border border-white/20 px-3 py-2.5 text-white font-mono-tabular focus:outline-none focus:border-white"
                          />
                        </div>
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Offer Price (₹)
                          </label>
                          <input
                            type="number"
                            value={editingProduct.discountPriceINR ?? ''}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                discountPriceINR: e.target.value
                                  ? Number(e.target.value)
                                  : undefined,
                              })
                            }
                            placeholder="Optional"
                            className="w-full bg-[#161616] border border-white/20 px-3 py-2.5 text-white font-mono-tabular focus:outline-none focus:border-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Collection Tag
                          </label>
                          <select
                            value={editingProduct.collection}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                collection: e.target.value as Product['collection'],
                              })
                            }
                            className="w-full bg-[#161616] border border-white/20 px-3 py-2.5 text-white focus:outline-none focus:border-white"
                          >
                            <option value="New Arrivals">New Arrivals</option>
                            <option value="Signature">Signature</option>
                            <option value="Atelier Limited">Atelier Limited</option>
                            <option value="Best Sellers">Best Sellers</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Material / Fabric
                          </label>
                          <input
                            type="text"
                            value={editingProduct.specs?.fabricOrMaterial || ''}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                specs: {
                                  ...editingProduct.specs,
                                  fabricOrMaterial: e.target.value,
                                },
                              })
                            }
                            className="w-full bg-[#161616] border border-white/20 px-3 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                        </div>
                        <div className="flex items-end">
                          <label className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[#161616] border border-white/20 cursor-pointer">
                            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-white">
                              Visible on Website
                            </span>
                            <input
                              type="checkbox"
                              checked={editingProduct.visible !== false}
                              onChange={(e) =>
                                setEditingProduct({
                                  ...editingProduct,
                                  visible: e.target.checked,
                                })
                              }
                              className="accent-white w-4 h-4"
                            />
                          </label>
                        </div>
                      </div>

                      <ImageDropUploader
                        token={token}
                        label="Product Photos (Multi-Image Gallery) *"
                        helperText="First photo is Primary; drag & drop multiple images, replace, remove, or reorder"
                        images={
                          editingProduct.gallery?.length
                            ? editingProduct.gallery
                            : editingProduct.primaryImage
                            ? [editingProduct.primaryImage]
                            : []
                        }
                        multiple={true}
                        onChange={(urls) =>
                          setEditingProduct({
                            ...editingProduct,
                            gallery: urls,
                            primaryImage: urls[0] || '',
                            secondaryImage: urls[1] || urls[0] || '',
                          })
                        }
                        onNotify={showNotice}
                      />

                      <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(null)}
                          className="px-4 py-2.5 border border-white/20 font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#BDBDBD] hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            if (!editingProduct.name.trim() || !editingProduct.primaryImage) {
                              showNotice('error', 'Product name and at least one photo are required.');
                              return;
                            }
                            void saveSectionItem('products', editingProduct, 'draft', () =>
                              setEditingProduct(null)
                            );
                          }}
                          className="px-5 py-2.5 border border-white text-white font-mono-tabular text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white/10 cursor-pointer disabled:opacity-50"
                        >
                          Save Draft
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            if (!editingProduct.name.trim() || !editingProduct.primaryImage) {
                              showNotice('error', 'Product name and at least one photo are required.');
                              return;
                            }
                            void saveSectionItem('products', editingProduct, 'publish', () =>
                              setEditingProduct(null)
                            );
                          }}
                          className="px-6 py-2.5 bg-white text-[#050505] font-mono-tabular text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#E8E8E8] cursor-pointer disabled:opacity-50"
                        >
                          Publish
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Product Catalogue List */}
                  <div className="space-y-3">
                    {cmsState.products.map((prod, idx) => (
                      <div
                        key={prod.id}
                        className="bg-[#0B0B0B] border border-white/15 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-16 h-20 bg-[#181818] border border-white/10 shrink-0 overflow-hidden">
                            {prod.primaryImage && (
                              <img
                                src={prod.primaryImage}
                                alt={prod.name}
                                className="w-full h-full object-cover object-top"
                              />
                            )}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[10px] uppercase tracking-[0.14em]">
                              <span className="text-[#BDBDBD]">
                                #{idx + 1} · {prod.department} · {prod.category}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 ${
                                  prod.hasUnpublishedChanges || prod.status === 'draft'
                                    ? 'bg-white/15 text-white'
                                    : 'border border-white/25 text-[#BDBDBD]'
                                }`}
                              >
                                {prod.hasUnpublishedChanges || prod.status === 'draft'
                                  ? 'DRAFT'
                                  : 'PUBLISHED'}
                              </span>
                              {prod.visible === false && (
                                <span className="px-1.5 py-0.5 border border-white/20 text-[#BDBDBD]">
                                  HIDDEN
                                </span>
                              )}
                            </div>
                            <div className="text-sm font-semibold text-white truncate">
                              {prod.name}
                            </div>
                            <div className="text-xs font-mono-tabular text-[#BDBDBD]">
                              ₹{(prod.discountPriceINR ?? prod.priceINR).toLocaleString('en-IN')} ·{' '}
                              {prod.gallery?.length || 1} photo(s)
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 ml-auto shrink-0">
                          {(prod.hasUnpublishedChanges || prod.status === 'draft') && (
                            <button
                              type="button"
                              onClick={() => void publishSingleItem('products', prod.id)}
                              className="px-2.5 py-1.5 bg-white text-[#050505] font-mono-tabular text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                            >
                              Publish
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              void handleReorder('products', cmsState.products, idx, -1)
                            }
                            title="Move Up"
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === cmsState.products.length - 1}
                            onClick={() =>
                              void handleReorder('products', cmsState.products, idx, 1)
                            }
                            title="Move Down"
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void toggleVisibility('products', prod)}
                            title={prod.visible !== false ? 'Hide Product' : 'Show Product'}
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                          >
                            {prod.visible !== false ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingProduct(prod)}
                            title="Edit Product"
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                section: 'products',
                                id: prod.id,
                                label: prod.name,
                              })
                            }
                            title="Delete Product"
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* 3. LOOKBOOK MODULE                                        */}
              {/* ========================================================= */}
              {activeModule === 'lookbook' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
                    <div>
                      <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#BDBDBD]">
                        SECTION 03 · IN THE WILD LOOKBOOK ARCHIVE
                      </div>
                      <h2 className="font-display-cutline text-2xl sm:text-3xl uppercase text-white mt-1">
                        LOOKBOOK
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={startNewLookbook}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#050505] font-mono-tabular text-xs font-bold tracking-[0.16em] uppercase hover:bg-[#E8E8E8] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Lookbook Entry</span>
                    </button>
                  </div>

                  {editingLookbook && (
                    <div className="bg-[#0B0B0B] border border-white/25 p-5 sm:p-6 space-y-5">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <span className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-white font-semibold">
                          {editingLookbook.id ? 'Edit Lookbook Entry' : 'New Lookbook Entry'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditingLookbook(null)}
                          className="p-1 text-[#BDBDBD] hover:text-white cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Lookbook Title *
                          </label>
                          <input
                            type="text"
                            value={editingLookbook.title}
                            onChange={(e) =>
                              setEditingLookbook({ ...editingLookbook, title: e.target.value })
                            }
                            placeholder="e.g. CODFIT Winter Streetwear Study"
                            className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                        </div>
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Tag / Category Label
                          </label>
                          <input
                            type="text"
                            value={editingLookbook.tag}
                            onChange={(e) =>
                              setEditingLookbook({ ...editingLookbook, tag: e.target.value })
                            }
                            placeholder="e.g. SHIRTING ARCHIVE"
                            className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                        </div>
                      </div>

                      <div className="text-xs">
                        <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          value={editingLookbook.description}
                          onChange={(e) =>
                            setEditingLookbook({
                              ...editingLookbook,
                              description: e.target.value,
                            })
                          }
                          placeholder="Editorial description for this lookbook column..."
                          className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Featured Product Link (Optional)
                          </label>
                          <select
                            value={editingLookbook.linkedProductId || ''}
                            onChange={(e) =>
                              setEditingLookbook({
                                ...editingLookbook,
                                linkedProductId: e.target.value || undefined,
                              })
                            }
                            className="w-full bg-[#161616] border border-white/20 px-3 py-2.5 text-white focus:outline-none focus:border-white"
                          >
                            <option value="">None</option>
                            {cmsState.products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-end">
                          <label className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[#161616] border border-white/20 cursor-pointer">
                            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-white">
                              Visible on Website
                            </span>
                            <input
                              type="checkbox"
                              checked={editingLookbook.visible}
                              onChange={(e) =>
                                setEditingLookbook({
                                  ...editingLookbook,
                                  visible: e.target.checked,
                                })
                              }
                              className="accent-white w-4 h-4"
                            />
                          </label>
                        </div>
                      </div>

                      <ImageDropUploader
                        token={token}
                        label="Lookbook Fashion Photographs *"
                        helperText="Photo #1 displays as main card; #2 & #3 fill top/bottom filmstrip tiles"
                        images={editingLookbook.images}
                        multiple={true}
                        onChange={(urls) =>
                          setEditingLookbook({ ...editingLookbook, images: urls })
                        }
                        onNotify={showNotice}
                      />

                      <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => setEditingLookbook(null)}
                          className="px-4 py-2.5 border border-white/20 font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#BDBDBD] hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            if (!editingLookbook.title.trim() || !editingLookbook.images.length) {
                              showNotice('error', 'Title and at least one photograph are required.');
                              return;
                            }
                            void saveSectionItem('lookbook', editingLookbook, 'draft', () =>
                              setEditingLookbook(null)
                            );
                          }}
                          className="px-5 py-2.5 border border-white text-white font-mono-tabular text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white/10 cursor-pointer disabled:opacity-50"
                        >
                          Save Draft
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            if (!editingLookbook.title.trim() || !editingLookbook.images.length) {
                              showNotice('error', 'Title and at least one photograph are required.');
                              return;
                            }
                            void saveSectionItem('lookbook', editingLookbook, 'publish', () =>
                              setEditingLookbook(null)
                            );
                          }}
                          className="px-6 py-2.5 bg-white text-[#050505] font-mono-tabular text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#E8E8E8] cursor-pointer disabled:opacity-50"
                        >
                          Publish
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Lookbook Entries Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {cmsState.lookbook.map((entry, idx) => (
                      <div
                        key={entry.id}
                        className="bg-[#0B0B0B] border border-white/15 p-4 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2 font-mono-tabular text-[10px] uppercase tracking-[0.14em]">
                            <span className="text-[#BDBDBD]">#{idx + 1} · {entry.tag}</span>
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-1.5 py-0.5 ${
                                  entry.hasUnpublishedChanges || entry.status === 'draft'
                                    ? 'bg-white/15 text-white'
                                    : 'border border-white/25 text-[#BDBDBD]'
                                }`}
                              >
                                {entry.hasUnpublishedChanges || entry.status === 'draft'
                                  ? 'DRAFT'
                                  : 'PUBLISHED'}
                              </span>
                              {!entry.visible && (
                                <span className="px-1.5 py-0.5 border border-white/20 text-[#BDBDBD]">
                                  HIDDEN
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            {entry.images.slice(0, 3).map((imgUrl, i) => (
                              <div
                                key={`${entry.id}-${i}`}
                                className="aspect-[3/4] bg-[#181818] border border-white/10 overflow-hidden"
                              >
                                <img
                                  src={imgUrl}
                                  alt={`${entry.title} ${i + 1}`}
                                  className="w-full h-full object-cover object-top"
                                />
                              </div>
                            ))}
                          </div>

                          <div>
                            <h3 className="text-sm font-semibold text-white">{entry.title}</h3>
                            <p className="text-xs text-[#BDBDBD] mt-1 line-clamp-2">
                              {entry.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
                          <span className="font-mono-tabular text-[10px] text-[#BDBDBD]">
                            {entry.images.length} photo(s)
                          </span>
                          <div className="flex items-center gap-1.5">
                            {(entry.hasUnpublishedChanges || entry.status === 'draft') && (
                              <button
                                type="button"
                                onClick={() => void publishSingleItem('lookbook', entry.id)}
                                className="px-2.5 py-1.5 bg-white text-[#050505] font-mono-tabular text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                              >
                                Publish
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                void handleReorder('lookbook', cmsState.lookbook, idx, -1)
                              }
                              className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === cmsState.lookbook.length - 1}
                              onClick={() =>
                                void handleReorder('lookbook', cmsState.lookbook, idx, 1)
                              }
                              className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void toggleVisibility('lookbook', entry)}
                              className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                            >
                              {entry.visible ? (
                                <Eye className="w-3.5 h-3.5" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingLookbook(entry)}
                              className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({
                                  section: 'lookbook',
                                  id: entry.id,
                                  label: entry.title,
                                })
                              }
                              className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* 4. ABOUT MODULE                                           */}
              {/* ========================================================= */}
              {activeModule === 'about' && aboutDraft && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
                    <div>
                      <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#BDBDBD]">
                        SECTION 04 · BRAND STORY &amp; FIELD NOTES
                      </div>
                      <h2 className="font-display-cutline text-2xl sm:text-3xl uppercase text-white mt-1">
                        ABOUT
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleSaveAbout('draft')}
                        className="px-4 py-2.5 border border-white text-white font-mono-tabular text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white/10 cursor-pointer disabled:opacity-50"
                      >
                        Save Draft
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleSaveAbout('publish')}
                        className="px-5 py-2.5 bg-white text-[#050505] font-mono-tabular text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#E8E8E8] cursor-pointer disabled:opacity-50"
                      >
                        Publish
                      </button>
                    </div>
                  </div>

                  <div className="bg-[#0B0B0B] border border-white/15 p-5 sm:p-6 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                          Eyebrow Label
                        </label>
                        <input
                          type="text"
                          value={aboutDraft.eyebrow}
                          onChange={(e) =>
                            setAboutDraft({ ...aboutDraft, eyebrow: e.target.value })
                          }
                          className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                        />
                      </div>
                      <div>
                        <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                          Section Heading *
                        </label>
                        <input
                          type="text"
                          value={aboutDraft.heading}
                          onChange={(e) =>
                            setAboutDraft({ ...aboutDraft, heading: e.target.value })
                          }
                          className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-3 text-xs">
                      <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD]">
                        Story Paragraphs
                      </label>
                      {aboutDraft.paragraphs.map((para, pIdx) => (
                        <div key={pIdx} className="flex gap-2">
                          <textarea
                            rows={2}
                            value={para}
                            onChange={(e) => {
                              const next = [...aboutDraft.paragraphs];
                              next[pIdx] = e.target.value;
                              setAboutDraft({ ...aboutDraft, paragraphs: next });
                            }}
                            className="flex-1 bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                          {aboutDraft.paragraphs.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setAboutDraft({
                                  ...aboutDraft,
                                  paragraphs: aboutDraft.paragraphs.filter((_, i) => i !== pIdx),
                                })
                              }
                              className="px-2.5 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          setAboutDraft({
                            ...aboutDraft,
                            paragraphs: [...aboutDraft.paragraphs, ''],
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/20 font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-white hover:border-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Paragraph</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      {aboutDraft.metaItems.map((meta, mIdx) => (
                        <div
                          key={mIdx}
                          className="p-3 bg-[#141414] border border-white/15 space-y-2"
                        >
                          <input
                            type="text"
                            value={meta.label}
                            onChange={(e) => {
                              const next = [...aboutDraft.metaItems];
                              next[mIdx] = { ...next[mIdx], label: e.target.value };
                              setAboutDraft({ ...aboutDraft, metaItems: next });
                            }}
                            placeholder="LABEL"
                            className="w-full bg-[#0B0B0B] border border-white/15 px-2.5 py-1.5 font-mono-tabular text-[10px] uppercase text-[#BDBDBD]"
                          />
                          <input
                            type="text"
                            value={meta.value}
                            onChange={(e) => {
                              const next = [...aboutDraft.metaItems];
                              next[mIdx] = { ...next[mIdx], value: e.target.value };
                              setAboutDraft({ ...aboutDraft, metaItems: next });
                            }}
                            placeholder="Value"
                            className="w-full bg-[#0B0B0B] border border-white/15 px-2.5 py-1.5 text-white"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                          CTA Button Text
                        </label>
                        <input
                          type="text"
                          value={aboutDraft.ctaText}
                          onChange={(e) =>
                            setAboutDraft({ ...aboutDraft, ctaText: e.target.value })
                          }
                          className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                        />
                      </div>
                      <div>
                        <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                          Bottom Image Caption
                        </label>
                        <input
                          type="text"
                          value={aboutDraft.caption}
                          onChange={(e) =>
                            setAboutDraft({ ...aboutDraft, caption: e.target.value })
                          }
                          className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                        />
                      </div>
                    </div>

                    <ImageDropUploader
                      token={token}
                      label="About Section Images (Image #1 = Main Photo · Image #2 = Inset Photo)"
                      helperText="Upload, replace, remove, or reorder images"
                      images={aboutDraft.images.map((i) => i.url)}
                      multiple={true}
                      onChange={(urls) => {
                        const updated = urls.map((url, idx) => ({
                          id: aboutDraft.images[idx]?.id || `abt-img-${Date.now()}-${idx}`,
                          url,
                          caption: aboutDraft.images[idx]?.caption || `CODFIT Story Image ${idx + 1}`,
                          displayOrder: idx + 1,
                        }));
                        setAboutDraft({ ...aboutDraft, images: updated });
                      }}
                      onNotify={showNotice}
                    />
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* 5. COLLECTIONS MODULE                                     */}
              {/* ========================================================= */}
              {activeModule === 'collections' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
                    <div>
                      <div className="font-mono-tabular text-[10px] tracking-[0.2em] uppercase text-[#BDBDBD]">
                        SECTION 05 · CURATED COLLECTIONS &amp; DROP ARCHIVES
                      </div>
                      <h2 className="font-display-cutline text-2xl sm:text-3xl uppercase text-white mt-1">
                        COLLECTIONS
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={startNewCollection}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#050505] font-mono-tabular text-xs font-bold tracking-[0.16em] uppercase hover:bg-[#E8E8E8] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Collection</span>
                    </button>
                  </div>

                  {editingCollection && (
                    <div className="bg-[#0B0B0B] border border-white/25 p-5 sm:p-6 space-y-5">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <span className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-white font-semibold">
                          {editingCollection.id
                            ? `Edit: ${editingCollection.name}`
                            : 'New Collection'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditingCollection(null)}
                          className="p-1 text-[#BDBDBD] hover:text-white cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Collection Name *
                          </label>
                          <input
                            type="text"
                            value={editingCollection.name}
                            onChange={(e) =>
                              setEditingCollection({ ...editingCollection, name: e.target.value })
                            }
                            placeholder="e.g. WINTER KNITWEAR DROP."
                            className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                        </div>
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Eyebrow Label
                          </label>
                          <input
                            type="text"
                            value={editingCollection.eyebrow}
                            onChange={(e) =>
                              setEditingCollection({
                                ...editingCollection,
                                eyebrow: e.target.value,
                              })
                            }
                            className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                          />
                        </div>
                      </div>

                      <div className="text-xs">
                        <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                          Collection Description
                        </label>
                        <textarea
                          rows={3}
                          value={editingCollection.description}
                          onChange={(e) =>
                            setEditingCollection({
                              ...editingCollection,
                              description: e.target.value,
                            })
                          }
                          placeholder="Describe this collection..."
                          className="w-full bg-[#161616] border border-white/20 px-3.5 py-2.5 text-white focus:outline-none focus:border-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div>
                          <label className="block font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#BDBDBD] mb-1.5">
                            Department Filter Link
                          </label>
                          <select
                            value={editingCollection.departmentLink}
                            onChange={(e) =>
                              setEditingCollection({
                                ...editingCollection,
                                departmentLink: e.target.value as CmsCollection['departmentLink'],
                              })
                            }
                            className="w-full bg-[#161616] border border-white/20 px-3 py-2.5 text-white focus:outline-none focus:border-white"
                          >
                            <option value="All">All Products</option>
                            <option value="Clothing">Clothing</option>
                            <option value="Sunglasses">Sunglasses</option>
                            <option value="Accessories">Accessories</option>
                          </select>
                        </div>

                        <div className="flex items-end">
                          <label className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[#161616] border border-white/20 cursor-pointer">
                            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-white">
                              Visible on Website
                            </span>
                            <input
                              type="checkbox"
                              checked={editingCollection.visible}
                              onChange={(e) =>
                                setEditingCollection({
                                  ...editingCollection,
                                  visible: e.target.checked,
                                })
                              }
                              className="accent-white w-4 h-4"
                            />
                          </label>
                        </div>
                      </div>

                      <ImageDropUploader
                        token={token}
                        label="Collection Cover Image *"
                        helperText="Primary spotlight cover photo"
                        images={editingCollection.coverImage ? [editingCollection.coverImage] : []}
                        multiple={false}
                        onChange={(urls) =>
                          setEditingCollection({
                            ...editingCollection,
                            coverImage: urls[0] || '',
                          })
                        }
                        onNotify={showNotice}
                      />

                      <ImageDropUploader
                        token={token}
                        label="Collection Gallery Images"
                        helperText="Additional lookbook/product frames for this collection"
                        images={editingCollection.images}
                        multiple={true}
                        onChange={(urls) =>
                          setEditingCollection({
                            ...editingCollection,
                            images: urls,
                            coverImage: editingCollection.coverImage || urls[0] || '',
                          })
                        }
                        onNotify={showNotice}
                      />

                      <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => setEditingCollection(null)}
                          className="px-4 py-2.5 border border-white/20 font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#BDBDBD] hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            if (!editingCollection.name.trim() || !editingCollection.coverImage) {
                              showNotice('error', 'Collection name and cover image are required.');
                              return;
                            }
                            void saveSectionItem('collections', editingCollection, 'draft', () =>
                              setEditingCollection(null)
                            );
                          }}
                          className="px-5 py-2.5 border border-white text-white font-mono-tabular text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white/10 cursor-pointer disabled:opacity-50"
                        >
                          Save Draft
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            if (!editingCollection.name.trim() || !editingCollection.coverImage) {
                              showNotice('error', 'Collection name and cover image are required.');
                              return;
                            }
                            void saveSectionItem('collections', editingCollection, 'publish', () =>
                              setEditingCollection(null)
                            );
                          }}
                          className="px-6 py-2.5 bg-white text-[#050505] font-mono-tabular text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#E8E8E8] cursor-pointer disabled:opacity-50"
                        >
                          Publish
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Collections List */}
                  <div className="space-y-3">
                    {cmsState.collections.map((col, idx) => (
                      <div
                        key={col.id}
                        className="bg-[#0B0B0B] border border-white/15 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-20 h-20 bg-[#181818] border border-white/10 shrink-0 overflow-hidden">
                            {col.coverImage && (
                              <img
                                src={col.coverImage}
                                alt={col.name}
                                className="w-full h-full object-cover object-top"
                              />
                            )}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[10px] uppercase tracking-[0.14em]">
                              <span className="text-[#BDBDBD]">
                                #{idx + 1} · {col.departmentLink}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 ${
                                  col.hasUnpublishedChanges || col.status === 'draft'
                                    ? 'bg-white/15 text-white'
                                    : 'border border-white/25 text-[#BDBDBD]'
                                }`}
                              >
                                {col.hasUnpublishedChanges || col.status === 'draft'
                                  ? 'DRAFT'
                                  : 'PUBLISHED'}
                              </span>
                              {!col.visible && (
                                <span className="px-1.5 py-0.5 border border-white/20 text-[#BDBDBD]">
                                  HIDDEN
                                </span>
                              )}
                            </div>
                            <div className="text-sm font-semibold text-white truncate">
                              {col.name}
                            </div>
                            <div className="text-xs text-[#BDBDBD] line-clamp-1">
                              {col.description} ({col.images?.length || 0} gallery images)
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 ml-auto shrink-0">
                          {(col.hasUnpublishedChanges || col.status === 'draft') && (
                            <button
                              type="button"
                              onClick={() => void publishSingleItem('collections', col.id)}
                              className="px-2.5 py-1.5 bg-white text-[#050505] font-mono-tabular text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                            >
                              Publish
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              void handleReorder('collections', cmsState.collections, idx, -1)
                            }
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === cmsState.collections.length - 1}
                            onClick={() =>
                              void handleReorder('collections', cmsState.collections, idx, 1)
                            }
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void toggleVisibility('collections', col)}
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                          >
                            {col.visible ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCollection(col)}
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                section: 'collections',
                                id: col.id,
                                label: col.name,
                              })
                            }
                            className="p-2 border border-white/15 text-[#BDBDBD] hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Confirmation Modal Before Deleting Content */}
      {deleteTarget && (
        <div
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full bg-[#0B0B0B] border border-white/25 p-6 space-y-4"
          >
            <div className="font-mono-tabular text-[10px] tracking-[0.22em] uppercase text-[#BDBDBD]">
              CONFIRM DELETION
            </div>
            <h3 className="font-display-cutline text-xl uppercase text-white">
              DELETE &ldquo;{deleteTarget.label}&rdquo;?
            </h3>
            <p className="text-xs text-[#E8E8E8]/80 leading-relaxed">
              This will permanently remove this entry from the database and from the live CODFIT storefront.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 border border-white/25 font-mono-tabular text-xs uppercase tracking-[0.14em] text-white hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void confirmDelete()}
                className="px-5 py-2 bg-white text-[#050505] font-mono-tabular text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#E8E8E8] cursor-pointer disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

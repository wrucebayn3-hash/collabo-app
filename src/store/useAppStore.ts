import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Application,
  AppNotification,
  Brand,
  Conversation,
  Creator,
  CreatorPackage,
  Deal,
  Job,
  Message,
  Offer,
  PortfolioItem,
  Review,
  Role,
  UsageRights,
} from '@/types/models';
import { buildInitialState } from '@/lib/seedLoader';
import { AUTO_RELEASE_DAYS } from '@/lib/contract';
import { captureEscrowPaymentIntent, createEscrowPaymentIntent } from '@/lib/integrations';
import { formatAED } from '@/theme/tokens';
import { parseDeliverableSummary } from '@/lib/pricing';

interface ToastState {
  id: string;
  title: string;
  body?: string;
  tone?: 'info' | 'success' | 'warning';
}

interface AppState {
  // Auth & Demo Role
  isAuthenticated: boolean;
  hasOnboarded: boolean;
  demoMode: boolean;
  language: 'en' | 'ar';
  role: Role;
  activeBrandId: string;
  activeCreatorId: string;

  // Entities
  creators: Creator[];
  brands: Brand[];
  jobs: Job[];
  applications: Application[];
  conversations: Conversation[];
  messages: Message[];
  offers: Offer[];
  deals: Deal[];
  reviews: Review[];
  notifications: AppNotification[];

  // UI
  toast: ToastState | null;

  // Actions
  enterDemoMode: (role?: Role) => void;
  signInDemo: (role: Role, email?: string) => void;
  completeOnboarding: (role: Role, payload?: Partial<Creator> | Partial<Brand>) => void;
  signOut: () => void;
  switchDemoRole: () => void;
  setRole: (role: Role) => void;
  setLanguage: (lang: 'en' | 'ar') => void;
  showToast: (title: string, body?: string, tone?: 'info' | 'success' | 'warning') => void;
  clearToast: () => void;

  // Jobs & Applications
  postJob: (job: {
    title: string;
    description: string;
    niche: string;
    deliverables: string;
    budget_min: number;
    budget_max: number;
    deadline_days: number;
    location: string;
    language: string;
  }) => Job;
  applyToJob: (jobId: string, pitch: string, proposedPrice: number) => Application;
  shortlistApplication: (appId: string) => void;

  // Chat & Offers
  getOrCreateConversation: (brandId: string, creatorId: string, jobId?: string | null) => Conversation;
  sendMessage: (conversationId: string, body: string) => void;
  sendOffer: (params: {
    conversationId: string;
    price: number;
    deliverables: string;
    deadline: string;
    usage_rights: UsageRights;
    parentOfferId?: string | null;
  }) => Offer;
  acceptOffer: (offerId: string) => Deal | null;
  declineOffer: (offerId: string) => void;

  // Deal Escrow State Machine
  fundEscrow: (dealId: string) => Promise<void>;
  uploadDeliverable: (dealId: string, fileUrl: string, fileName: string, note: string) => void;
  requestRevision: (dealId: string, note: string) => void;
  approveAndRelease: (dealId: string) => Promise<void>;
  simulateAutoRelease: (dealId: string) => Promise<void>;
  submitReview: (params: { dealId: string; toUser: string; rating: number; comment: string }) => void;

  // Creator profile & Portfolio
  updateCreatorProfile: (creatorId: string, patch: Partial<Creator>) => void;
  addPortfolioItem: (creatorId: string, item: Omit<PortfolioItem, 'id' | 'creator_id' | 'sort_order'>) => void;
  reorderPortfolio: (creatorId: string, fromIdx: number, toIdx: number) => void;
  updateCreatorPackages: (creatorId: string, packages: CreatorPackage[]) => void;

  // Notifications & Admin
  markAllNotificationsRead: () => void;
  togglePermitVerified: (creatorId: string) => void;
  resetDemoData: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

const seed = buildInitialState();

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      hasOnboarded: false,
      demoMode: true,
      language: 'en',
      role: 'brand',
      activeBrandId: 'b1',
      activeCreatorId: 'c18',

      ...seed,
      toast: null,

      enterDemoMode: (role) =>
        set((s) => ({
          isAuthenticated: true,
          hasOnboarded: true,
          demoMode: true,
          role: role ?? s.role,
          activeBrandId: 'b1',
          activeCreatorId: 'c18',
        })),

      signInDemo: (role) =>
        set({
          isAuthenticated: true,
          hasOnboarded: true,
          demoMode: true,
          role,
        }),

      completeOnboarding: (role, payload) =>
        set((s) => {
          let creators = s.creators;
          let brands = s.brands;
          if (role === 'creator' && payload) {
            creators = s.creators.map((c) =>
              c.id === s.activeCreatorId ? { ...c, ...(payload as Partial<Creator>) } : c
            );
          } else if (role === 'brand' && payload) {
            brands = s.brands.map((b) =>
              b.id === s.activeBrandId ? { ...b, ...(payload as Partial<Brand>) } : b
            );
          }
          return {
            isAuthenticated: true,
            hasOnboarded: true,
            role,
            creators,
            brands,
          };
        }),

      signOut: () =>
        set({
          isAuthenticated: false,
          hasOnboarded: false,
        }),

      switchDemoRole: () => {
        const nextRole: Role = get().role === 'brand' ? 'creator' : 'brand';
        const label = nextRole === 'brand' ? 'Qahwa & Co. (Brand)' : '@fatima.cafes (Creator)';
        set({
          role: nextRole,
          toast: {
            id: makeId('toast'),
            title: `Switched to ${label}`,
            tone: 'info',
          },
        });
      },

      setRole: (role) => set({ role }),

      setLanguage: (language) => set({ language }),

      showToast: (title, body, tone = 'info') =>
        set({ toast: { id: makeId('toast'), title, body, tone } }),

      clearToast: () => set({ toast: null }),

      postJob: (input) => {
        const s = get();
        const parsed = parseDeliverableSummary(input.deliverables);
        const newJob: Job = {
          id: makeId('j'),
          brand_id: s.activeBrandId,
          title: input.title,
          description: input.description,
          niche: input.niche,
          deliverables: input.deliverables,
          deliverable_type: parsed.type,
          deliverable_qty: parsed.qty,
          budget_min: input.budget_min,
          budget_max: input.budget_max,
          deadline_days: input.deadline_days,
          location: input.location,
          language: input.language,
          status: 'open',
          created_at: new Date().toISOString(),
        };
        set({
          jobs: [newJob, ...s.jobs],
          toast: {
            id: makeId('toast'),
            title: 'Campaign posted',
            body: 'AI matches are ready to review.',
            tone: 'success',
          },
        });
        return newJob;
      },

      applyToJob: (jobId, pitch, proposedPrice) => {
        const s = get();
        const creator = s.creators.find((c) => c.id === s.activeCreatorId);
        const job = s.jobs.find((j) => j.id === jobId);
        const app: Application = {
          id: makeId('app'),
          job_id: jobId,
          creator_id: s.activeCreatorId,
          pitch,
          proposed_price: proposedPrice,
          status: 'pending',
          created_at: new Date().toISOString(),
        };
        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: job?.brand_id || 'b1',
          type: 'application',
          title: `New application from ${creator?.name || 'Creator'}`,
          body: `Proposed ${formatAED(proposedPrice)} for "${job?.title || 'campaign'}".`,
          deal_id: null,
          conversation_id: null,
          read: false,
          created_at: new Date().toISOString(),
        };
        set({
          applications: [app, ...s.applications],
          notifications: [notif, ...s.notifications],
          toast: {
            id: makeId('toast'),
            title: 'Application sent',
            body: `Proposed ${formatAED(proposedPrice)}`,
            tone: 'success',
          },
        });
        return app;
      },

      shortlistApplication: (appId) =>
        set((s) => ({
          applications: s.applications.map((a) =>
            a.id === appId
              ? { ...a, status: a.status === 'shortlisted' ? 'pending' : 'shortlisted' }
              : a
          ),
        })),

      getOrCreateConversation: (brandId, creatorId, jobId = null) => {
        const s = get();
        const existing = s.conversations.find(
          (c) => c.brand_id === brandId && c.creator_id === creatorId
        );
        if (existing) return existing;
        const conv: Conversation = {
          id: makeId('conv'),
          brand_id: brandId,
          creator_id: creatorId,
          job_id: jobId,
          updated_at: new Date().toISOString(),
        };
        set({ conversations: [conv, ...s.conversations] });
        return conv;
      },

      sendMessage: (conversationId, body) => {
        const s = get();
        const senderId = s.role === 'brand' ? s.activeBrandId : s.activeCreatorId;
        const msg: Message = {
          id: makeId('msg'),
          conversation_id: conversationId,
          sender_id: senderId,
          type: 'text',
          body,
          offer_id: null,
          created_at: new Date().toISOString(),
        };
        set({
          messages: [...s.messages, msg],
          conversations: s.conversations.map((c) =>
            c.id === conversationId ? { ...c, updated_at: msg.created_at } : c
          ),
        });
      },

      sendOffer: ({ conversationId, price, deliverables, deadline, usage_rights, parentOfferId = null }) => {
        const s = get();
        const fromUser = s.role === 'brand' ? s.activeBrandId : s.activeCreatorId;
        const conv = s.conversations.find((c) => c.id === conversationId);
        const recipientId = s.role === 'brand' ? conv?.creator_id || 'c18' : conv?.brand_id || 'b1';

        const offer: Offer = {
          id: makeId('off'),
          conversation_id: conversationId,
          from_user: fromUser,
          price,
          deliverables,
          deadline,
          usage_rights,
          status: 'pending',
          parent_offer_id: parentOfferId,
          created_at: new Date().toISOString(),
        };

        const updatedOffers = parentOfferId
          ? s.offers.map((o) => (o.id === parentOfferId ? { ...o, status: 'countered' as const } : o))
          : s.offers;

        const msg: Message = {
          id: makeId('msg'),
          conversation_id: conversationId,
          sender_id: fromUser,
          type: parentOfferId ? 'counter_offer' : 'offer',
          body: parentOfferId
            ? `Counter-offer sent: ${formatAED(price)}`
            : `Offer sent: ${formatAED(price)}`,
          offer_id: offer.id,
          created_at: offer.created_at,
        };

        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: recipientId,
          type: parentOfferId ? 'counter_offer' : 'offer',
          title: parentOfferId ? 'Counter-offer received' : 'New offer received',
          body: `${formatAED(price)} · ${deliverables}`,
          deal_id: null,
          conversation_id: conversationId,
          read: false,
          created_at: offer.created_at,
        };

        set({
          offers: [...updatedOffers, offer],
          messages: [...s.messages, msg],
          conversations: s.conversations.map((c) =>
            c.id === conversationId ? { ...c, updated_at: offer.created_at } : c
          ),
          notifications: [notif, ...s.notifications],
          toast: {
            id: makeId('toast'),
            title: parentOfferId ? 'Counter-offer sent' : 'Offer sent',
            body: formatAED(price),
            tone: 'success',
          },
        });
        return offer;
      },

      acceptOffer: (offerId) => {
        const s = get();
        const offer = s.offers.find((o) => o.id === offerId);
        if (!offer) return null;
        const conv = s.conversations.find((c) => c.id === offer.conversation_id);
        if (!conv) return null;

        const now = new Date().toISOString();
        const deal: Deal = {
          id: makeId('deal'),
          offer_id: offer.id,
          job_id: conv.job_id,
          brand_id: conv.brand_id,
          creator_id: conv.creator_id,
          amount_aed: offer.price,
          deliverables: offer.deliverables,
          deadline: offer.deadline,
          usage_rights: offer.usage_rights,
          status: 'agreed',
          escrow_state: 'none',
          stripe_payment_intent_id: null,
          funded_at: null,
          delivered_at: null,
          auto_release_at: null,
          revision_note: null,
          deliverable_uploads: [],
          created_at: now,
        };

        const sysMsg: Message = {
          id: makeId('msg'),
          conversation_id: conv.id,
          sender_id: 'system',
          type: 'system',
          body: `Offer accepted at ${formatAED(offer.price)}. Deal created — ready to fund escrow.`,
          offer_id: offer.id,
          created_at: now,
        };

        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: s.role === 'brand' ? conv.creator_id : conv.brand_id,
          type: 'offer',
          title: 'Offer accepted!',
          body: `Deal agreed at ${formatAED(offer.price)}. Next step: fund escrow.`,
          deal_id: deal.id,
          conversation_id: conv.id,
          read: false,
          created_at: now,
        };

        set({
          offers: s.offers.map((o) => (o.id === offerId ? { ...o, status: 'accepted' } : o)),
          deals: [deal, ...s.deals],
          messages: [...s.messages, sysMsg],
          conversations: s.conversations.map((c) =>
            c.id === conv.id ? { ...c, updated_at: now } : c
          ),
          notifications: [notif, ...s.notifications],
          toast: {
            id: makeId('toast'),
            title: 'Deal agreed!',
            body: `Contract ready for ${formatAED(offer.price)}`,
            tone: 'success',
          },
        });
        return deal;
      },

      declineOffer: (offerId) => {
        const s = get();
        const offer = s.offers.find((o) => o.id === offerId);
        if (!offer) return;
        const now = new Date().toISOString();
        const sysMsg: Message = {
          id: makeId('msg'),
          conversation_id: offer.conversation_id,
          sender_id: 'system',
          type: 'system',
          body: `Offer of ${formatAED(offer.price)} was declined.`,
          offer_id: offer.id,
          created_at: now,
        };
        set({
          offers: s.offers.map((o) => (o.id === offerId ? { ...o, status: 'declined' } : o)),
          messages: [...s.messages, sysMsg],
        });
      },

      fundEscrow: async (dealId) => {
        const s = get();
        const deal = s.deals.find((d) => d.id === dealId);
        if (!deal) return;

        const { paymentIntentId } = await createEscrowPaymentIntent({
          dealId: deal.id,
          amountAed: deal.amount_aed,
          brandId: deal.brand_id,
          creatorId: deal.creator_id,
        });

        const now = new Date().toISOString();
        const conv = s.conversations.find(
          (c) => c.brand_id === deal.brand_id && c.creator_id === deal.creator_id
        );

        const sysMessages: Message[] = conv
          ? [
              {
                id: makeId('msg'),
                conversation_id: conv.id,
                sender_id: 'system',
                type: 'system',
                body: `Escrow funded (${formatAED(deal.amount_aed)} held). Creator can now start production.`,
                offer_id: null,
                created_at: now,
              },
            ]
          : [];

        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: deal.creator_id,
          type: 'funded',
          title: 'Escrow funded!',
          body: `${formatAED(deal.amount_aed)} is now held in escrow. You're cleared to create.`,
          deal_id: deal.id,
          conversation_id: conv?.id || null,
          read: false,
          created_at: now,
        };

        set((state) => ({
          deals: state.deals.map((d) =>
            d.id === dealId
              ? {
                  ...d,
                  status: 'in_progress',
                  escrow_state: 'held',
                  stripe_payment_intent_id: paymentIntentId,
                  funded_at: now,
                }
              : d
          ),
          messages: [...state.messages, ...sysMessages],
          notifications: [notif, ...state.notifications],
          toast: {
            id: makeId('toast'),
            title: 'Escrow funded',
            body: `${formatAED(deal.amount_aed)} safely held`,
            tone: 'success',
          },
        }));
      },

      uploadDeliverable: (dealId, fileUrl, fileName, note) => {
        const s = get();
        const deal = s.deals.find((d) => d.id === dealId);
        if (!deal) return;
        const now = new Date();
        const autoRelease = new Date(now.getTime() + AUTO_RELEASE_DAYS * 86400000).toISOString();
        const version = deal.deliverable_uploads.length + 1;
        const upload = {
          id: makeId('deliv'),
          deal_id: dealId,
          file_url: fileUrl,
          file_name: fileName,
          note,
          version,
          created_at: now.toISOString(),
        };

        const conv = s.conversations.find(
          (c) => c.brand_id === deal.brand_id && c.creator_id === deal.creator_id
        );
        const sysMessages: Message[] = conv
          ? [
              {
                id: makeId('msg'),
                conversation_id: conv.id,
                sender_id: 'system',
                type: 'system',
                body: `Deliverable v${version} uploaded (${fileName}). Auto-releases in ${AUTO_RELEASE_DAYS} days if no revision is requested.`,
                offer_id: null,
                created_at: now.toISOString(),
              },
            ]
          : [];

        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: deal.brand_id,
          type: 'delivered',
          title: 'Deliverable ready for review',
          body: `v${version}: ${fileName}. Approve to release ${formatAED(deal.amount_aed)}.`,
          deal_id: deal.id,
          conversation_id: conv?.id || null,
          read: false,
          created_at: now.toISOString(),
        };

        set({
          deals: s.deals.map((d) =>
            d.id === dealId
              ? {
                  ...d,
                  status: 'delivered',
                  delivered_at: now.toISOString(),
                  auto_release_at: autoRelease,
                  revision_note: null,
                  deliverable_uploads: [upload, ...d.deliverable_uploads],
                }
              : d
          ),
          messages: [...s.messages, ...sysMessages],
          notifications: [notif, ...s.notifications],
          toast: {
            id: makeId('toast'),
            title: 'Delivery uploaded',
            body: 'Brand notified for review.',
            tone: 'success',
          },
        });
      },

      requestRevision: (dealId, note) => {
        const s = get();
        const deal = s.deals.find((d) => d.id === dealId);
        if (!deal) return;
        const now = new Date().toISOString();
        const conv = s.conversations.find(
          (c) => c.brand_id === deal.brand_id && c.creator_id === deal.creator_id
        );
        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: deal.creator_id,
          type: 'revision',
          title: 'Revision requested',
          body: note || 'Brand requested a quick edit on the delivery.',
          deal_id: deal.id,
          conversation_id: conv?.id || null,
          read: false,
          created_at: now,
        };
        set({
          deals: s.deals.map((d) =>
            d.id === dealId ? { ...d, status: 'revision_requested', revision_note: note } : d
          ),
          notifications: [notif, ...s.notifications],
          toast: {
            id: makeId('toast'),
            title: 'Revision requested',
            body: 'Creator has been notified.',
            tone: 'warning',
          },
        });
      },

      approveAndRelease: async (dealId) => {
        const s = get();
        const deal = s.deals.find((d) => d.id === dealId);
        if (!deal) return;

        if (deal.stripe_payment_intent_id) {
          await captureEscrowPaymentIntent(deal.stripe_payment_intent_id);
        }

        const now = new Date().toISOString();
        const conv = s.conversations.find(
          (c) => c.brand_id === deal.brand_id && c.creator_id === deal.creator_id
        );
        const sysMessages: Message[] = conv
          ? [
              {
                id: makeId('msg'),
                conversation_id: conv.id,
                sender_id: 'system',
                type: 'system',
                body: `Approved! ${formatAED(deal.amount_aed)} released from escrow to creator.`,
                offer_id: null,
                created_at: now,
              },
            ]
          : [];

        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: deal.creator_id,
          type: 'paid',
          title: `Paid ${formatAED(deal.amount_aed)}!`,
          body: 'Brand approved your delivery and released escrow.',
          deal_id: deal.id,
          conversation_id: conv?.id || null,
          read: false,
          created_at: now,
        };

        set((state) => ({
          deals: state.deals.map((d) =>
            d.id === dealId ? { ...d, status: 'paid', escrow_state: 'released' } : d
          ),
          messages: [...state.messages, ...sysMessages],
          notifications: [notif, ...state.notifications],
          toast: {
            id: makeId('toast'),
            title: 'Approved & Paid!',
            body: `${formatAED(deal.amount_aed)} released to creator`,
            tone: 'success',
          },
        }));
      },

      simulateAutoRelease: async (dealId) => {
        await get().approveAndRelease(dealId);
        set({
          toast: {
            id: makeId('toast'),
            title: '⏩ 3 days simulated — auto-released!',
            body: 'Escrow automatically released to creator.',
            tone: 'success',
          },
        });
      },

      submitReview: ({ dealId, toUser, rating, comment }) => {
        const s = get();
        const fromUser = s.role === 'brand' ? s.activeBrandId : s.activeCreatorId;
        const fromName =
          s.role === 'brand'
            ? s.brands.find((b) => b.id === fromUser)?.company_name || 'Brand'
            : s.creators.find((c) => c.id === fromUser)?.name || 'Creator';

        const rev: Review = {
          id: makeId('rev'),
          deal_id: dealId,
          from_user: fromUser,
          from_name: fromName,
          to_user: toUser,
          rating,
          comment,
          verified_deal: true,
          created_at: new Date().toISOString(),
        };

        const allReviews = [rev, ...s.reviews];
        const creators = s.creators.map((c) => {
          if (c.id !== toUser) return c;
          const cRevs = allReviews.filter((r) => r.to_user === c.id);
          const avg = cRevs.reduce((acc, r) => acc + r.rating, 0) / Math.max(cRevs.length, 1);
          return { ...c, rating: Number(avg.toFixed(1)), review_count: cRevs.length };
        });

        set({
          reviews: allReviews,
          creators,
          toast: {
            id: makeId('toast'),
            title: 'Review published',
            body: 'Tagged as Verified deal.',
            tone: 'success',
          },
        });
      },

      updateCreatorProfile: (creatorId, patch) =>
        set((s) => ({
          creators: s.creators.map((c) => (c.id === creatorId ? { ...c, ...patch } : c)),
          toast: { id: makeId('toast'), title: 'Profile updated', tone: 'success' },
        })),

      addPortfolioItem: (creatorId, item) =>
        set((s) => ({
          creators: s.creators.map((c) => {
            if (c.id !== creatorId) return c;
            const newItem: PortfolioItem = {
              ...item,
              id: makeId('port'),
              creator_id: creatorId,
              sort_order: c.portfolio.length,
            };
            return { ...c, portfolio: [newItem, ...c.portfolio] };
          }),
          toast: { id: makeId('toast'), title: 'Added to portfolio', tone: 'success' },
        })),

      reorderPortfolio: (creatorId, fromIdx, toIdx) =>
        set((s) => ({
          creators: s.creators.map((c) => {
            if (c.id !== creatorId) return c;
            const list = [...c.portfolio];
            if (fromIdx < 0 || toIdx < 0 || fromIdx >= list.length || toIdx >= list.length) return c;
            const [moved] = list.splice(fromIdx, 1);
            list.splice(toIdx, 0, moved);
            return {
              ...c,
              portfolio: list.map((it, idx) => ({ ...it, sort_order: idx })),
            };
          }),
        })),

      updateCreatorPackages: (creatorId, packages) =>
        set((s) => ({
          creators: s.creators.map((c) => (c.id === creatorId ? { ...c, packages } : c)),
          toast: { id: makeId('toast'), title: 'Packages saved', tone: 'success' },
        })),

      markAllNotificationsRead: () =>
        set((s) => {
          const uid = s.role === 'brand' ? s.activeBrandId : s.activeCreatorId;
          return {
            notifications: s.notifications.map((n) =>
              n.user_id === uid ? { ...n, read: true } : n
            ),
          };
        }),

      togglePermitVerified: (creatorId) =>
        set((s) => ({
          creators: s.creators.map((c) =>
            c.id === creatorId
              ? {
                  ...c,
                  permit_number: c.permit_number || `AP-2026-${Math.floor(100000 + Math.random() * 899999)}`,
                  permit_verified: !c.permit_verified,
                }
              : c
          ),
        })),

      resetDemoData: () => {
        const fresh = buildInitialState();
        set({
          ...fresh,
          role: 'brand',
          activeBrandId: 'b1',
          activeCreatorId: 'c18',
          toast: {
            id: makeId('toast'),
            title: 'Demo data reset',
            body: 'Seed state restored cleanly.',
            tone: 'info',
          },
        });
      },
    }),
    {
      name: 'collabo-app-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        hasOnboarded: state.hasOnboarded,
        demoMode: state.demoMode,
        language: state.language,
        role: state.role,
        activeBrandId: state.activeBrandId,
        activeCreatorId: state.activeCreatorId,
        creators: state.creators,
        brands: state.brands,
        jobs: state.jobs,
        applications: state.applications,
        conversations: state.conversations,
        messages: state.messages,
        offers: state.offers,
        deals: state.deals,
        reviews: state.reviews,
        notifications: state.notifications,
      }),
    }
  )
);

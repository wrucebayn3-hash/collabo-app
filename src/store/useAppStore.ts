import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Application,
  AppNotification,
  Brand,
  Brief,
  Conversation,
  Creator,
  CreatorService,
  CreatorType,
  Deal,
  HirerRole,
  Influencer,
  isHirerRole,
  Message,
  Offer,
  PortfolioItem,
  Review,
  Role,
  ServiceKey,
  UsageRights,
} from '@/types/models';
import { buildInitialState, STYLE_PHOTOS } from '@/lib/seedLoader';
import { AUTO_RELEASE_DAYS } from '@/lib/contract';
import { captureEscrowPaymentIntent, createEscrowPaymentIntent } from '@/lib/integrations';
import { formatAED } from '@/theme/tokens';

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
  activeInfluencerId: string; // Demo influencer: c01 (@layla.eats.dxb)
  activeBrandId: string; // Demo brand: b1 (Qahwa & Co.)
  activeCreatorId: string; // Demo creator: p01 (@yara.films)

  // Entities
  creators: Creator[];
  influencers: Influencer[];
  brands: Brand[];
  briefs: Brief[];
  applications: Application[];
  conversations: Conversation[];
  messages: Message[];
  offers: Offer[];
  deals: Deal[];
  reviews: Review[];
  notifications: AppNotification[];
  savedCreatorIds: string[];

  // UI
  toast: ToastState | null;

  // Helpers
  getActiveHirerId: () => string;
  getActiveHirerRole: () => HirerRole;
  getActiveUserId: () => string;

  // Actions
  enterDemoMode: (role?: Role) => void;
  signInDemo: (role: Role, email?: string) => void;
  completeOnboarding: (role: Role, payload?: Partial<Creator> | Partial<Influencer> | Partial<Brand>) => void;
  signOut: () => void;
  switchDemoRole: () => void;
  setRole: (role: Role) => void;
  setLanguage: (lang: 'en' | 'ar') => void;
  toggleSaveCreator: (creatorId: string) => void;
  showToast: (title: string, body?: string, tone?: 'info' | 'success' | 'warning') => void;
  clearToast: () => void;

  // Briefs & Applications
  postBrief: (brief: {
    title: string;
    description: string;
    creator_type: CreatorType;
    style: string;
    deliverables: string;
    service_keys: ServiceKey[];
    qty: number;
    shoot_date: string;
    location: string;
    remote: boolean;
    budget_min: number;
    budget_max: number;
    deadline_days: number;
    rush: boolean;
    usage: UsageRights;
    language: string;
  }) => Brief;
  applyToBrief: (briefId: string, pitch: string, proposedPrice: number) => Application;
  shortlistApplication: (appId: string) => void;

  // Chat & Offers
  getOrCreateConversation: (
    hirerId: string,
    hirerRole: HirerRole,
    creatorId: string,
    briefId?: string | null
  ) => Conversation;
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
  approveAndRelease: (dealId: string, approveCredit?: boolean) => Promise<void>;
  simulateAutoRelease: (dealId: string) => Promise<void>;
  submitReview: (params: { dealId: string; toUser: string; rating: number; comment: string }) => void;

  // Creator profile & Portfolio
  updateCreatorProfile: (creatorId: string, patch: Partial<Creator>) => void;
  addPortfolioItem: (
    creatorId: string,
    item: Omit<PortfolioItem, 'id' | 'creator_id' | 'sort_order'>
  ) => void;
  reorderPortfolio: (creatorId: string, fromIdx: number, toIdx: number) => void;
  updateCreatorServices: (creatorId: string, services: CreatorService[]) => void;

  // Notifications & Admin
  markAllNotificationsRead: () => void;
  toggleInfluencerPermitVerified: (influencerId: string) => void;
  toggleCreatorIdVerified: (creatorId: string) => void;
  resetDemoData: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

const initialSeed = buildInitialState();

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      hasOnboarded: false,
      demoMode: true,
      language: 'en',
      role: 'influencer',
      activeInfluencerId: 'c01', // @layla.eats.dxb
      activeBrandId: 'b1', // Qahwa & Co.
      activeCreatorId: 'p01', // @yara.films

      ...initialSeed,
      savedCreatorIds: ['p01', 'p06'],
      toast: null,

      getActiveHirerId: () => {
        const s = get();
        return s.role === 'brand' ? s.activeBrandId : s.activeInfluencerId;
      },

      getActiveHirerRole: () => {
        return get().role === 'brand' ? 'brand' : 'influencer';
      },

      getActiveUserId: () => {
        const s = get();
        if (s.role === 'creator') return s.activeCreatorId;
        if (s.role === 'brand') return s.activeBrandId;
        return s.activeInfluencerId;
      },

      enterDemoMode: (role = 'influencer') => {
        set({
          isAuthenticated: true,
          hasOnboarded: true,
          demoMode: true,
          role,
        });
      },

      signInDemo: (role) => {
        set({
          isAuthenticated: true,
          hasOnboarded: true,
          demoMode: true,
          role,
        });
      },

      completeOnboarding: (role, payload) => {
        const state = get();
        if (role === 'creator' && payload) {
          set({
            isAuthenticated: true,
            hasOnboarded: true,
            role: 'creator',
            creators: state.creators.map((c) =>
              c.id === state.activeCreatorId ? { ...c, ...(payload as Partial<Creator>) } : c
            ),
          });
        } else if (role === 'influencer' && payload) {
          set({
            isAuthenticated: true,
            hasOnboarded: true,
            role: 'influencer',
            influencers: state.influencers.map((inf) =>
              inf.id === state.activeInfluencerId
                ? { ...inf, ...(payload as Partial<Influencer>) }
                : inf
            ),
          });
        } else if (role === 'brand' && payload) {
          set({
            isAuthenticated: true,
            hasOnboarded: true,
            role: 'brand',
            brands: state.brands.map((b) =>
              b.id === state.activeBrandId ? { ...b, ...(payload as Partial<Brand>) } : b
            ),
          });
        } else {
          set({ isAuthenticated: true, hasOnboarded: true, role });
        }
      },

      signOut: () => set({ isAuthenticated: false, hasOnboarded: false }),

      switchDemoRole: () => {
        const current = get().role;
        const next: Role = isHirerRole(current) ? 'creator' : 'influencer';
        set({ role: next });
        get().showToast(
          next === 'influencer' ? 'Switched to Influencer' : 'Switched to Creator',
          next === 'influencer' ? '@layla.eats.dxb (Dubai)' : 'Yara Haddad (@yara.films)',
          'info'
        );
      },

      setRole: (role) => set({ role }),
      setLanguage: (language) => set({ language }),

      toggleSaveCreator: (creatorId) => {
        const saved = get().savedCreatorIds;
        const exists = saved.includes(creatorId);
        set({
          savedCreatorIds: exists
            ? saved.filter((id) => id !== creatorId)
            : [...saved, creatorId],
        });
      },

      showToast: (title, body, tone = 'info') =>
        set({ toast: { id: makeId('toast'), title, body, tone } }),
      clearToast: () => set({ toast: null }),

      postBrief: (input) => {
        const state = get();
        const hirerRole = state.getActiveHirerRole();
        const hirerId = state.getActiveHirerId();
        const photos = STYLE_PHOTOS[input.style] || STYLE_PHOTOS['Food & Dining'];
        const newBrief: Brief = {
          id: makeId('br'),
          hirer_id: hirerId,
          hirer_role: hirerRole,
          title: input.title,
          description: input.description,
          creator_type: input.creator_type,
          style: input.style,
          deliverables: input.deliverables,
          service_keys: input.service_keys,
          qty: input.qty,
          shoot_date: input.shoot_date || 'This week',
          location: input.location || 'Dubai',
          remote: input.remote,
          budget_min: input.budget_min,
          budget_max: input.budget_max,
          deadline_days: input.deadline_days,
          rush: input.rush,
          usage: input.usage,
          language: input.language || 'ar/en',
          style_references: [input.style, input.creator_type],
          cover_image: photos[0],
          status: 'open',
          created_at: new Date().toISOString(),
        };
        set({ briefs: [newBrief, ...state.briefs] });
        get().showToast('Brief published', 'Top matched creators are ready to review', 'success');
        return newBrief;
      },

      applyToBrief: (briefId, pitch, proposedPrice) => {
        const state = get();
        const brief = state.briefs.find((b) => b.id === briefId);
        const creator = state.creators.find((c) => c.id === state.activeCreatorId);
        const app: Application = {
          id: makeId('app'),
          brief_id: briefId,
          creator_id: state.activeCreatorId,
          pitch,
          proposed_price: proposedPrice,
          status: 'pending',
          created_at: new Date().toISOString(),
        };
        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: brief?.hirer_id || state.activeInfluencerId,
          type: 'application',
          title: `New application from ${creator?.handle || 'Creator'}`,
          body: `Proposed ${formatAED(proposedPrice)} for "${brief?.title || 'your brief'}"`,
          read: false,
          created_at: new Date().toISOString(),
        };
        set({
          applications: [app, ...state.applications],
          notifications: [notif, ...state.notifications],
        });
        get().showToast('Application sent', `${formatAED(proposedPrice)} proposal submitted`, 'success');
        return app;
      },

      shortlistApplication: (appId) => {
        set((state) => ({
          applications: state.applications.map((a) =>
            a.id === appId
              ? { ...a, status: a.status === 'shortlisted' ? 'pending' : 'shortlisted' }
              : a
          ),
        }));
      },

      getOrCreateConversation: (hirerId, hirerRole, creatorId, briefId = null) => {
        const state = get();
        const existing = state.conversations.find(
          (c) => c.hirer_id === hirerId && c.creator_id === creatorId
        );
        if (existing) {
          if (briefId && !existing.brief_id) {
            const updated = { ...existing, brief_id: briefId };
            set({
              conversations: state.conversations.map((c) =>
                c.id === existing.id ? updated : c
              ),
            });
            return updated;
          }
          return existing;
        }
        const conv: Conversation = {
          id: makeId('conv'),
          hirer_id: hirerId,
          hirer_role: hirerRole,
          creator_id: creatorId,
          brief_id: briefId,
          updated_at: new Date().toISOString(),
        };
        set({ conversations: [conv, ...state.conversations] });
        return conv;
      },

      sendMessage: (conversationId, body) => {
        const state = get();
        const senderId = state.getActiveUserId();
        const msgId = makeId('msg');
        const msg: Message = {
          id: msgId,
          conversation_id: conversationId,
          sender_id: senderId,
          type: 'text',
          body,
          offer_id: null,
          sending: true,
          created_at: new Date().toISOString(),
        };
        set({
          messages: [...state.messages, msg],
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, updated_at: msg.created_at } : c
          ),
        });
        setTimeout(() => {
          set((s) => ({
            messages: s.messages.map((m) => (m.id === msgId ? { ...m, sending: false } : m)),
          }));
        }, 280);
      },

      sendOffer: ({ conversationId, price, deliverables, deadline, usage_rights, parentOfferId = null }) => {
        const state = get();
        const conv = state.conversations.find((c) => c.id === conversationId);
        const fromUser = state.getActiveUserId();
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
        const isCounter = Boolean(parentOfferId);
        const updatedOffers = state.offers.map((o) =>
          o.id === parentOfferId ? { ...o, status: 'countered' as const } : o
        );
        const msgId = makeId('msg');
        const msg: Message = {
          id: msgId,
          conversation_id: conversationId,
          sender_id: fromUser,
          type: isCounter ? 'counter_offer' : 'offer',
          body: isCounter
            ? `Counter-offer: ${formatAED(price)}`
            : `Sent an offer: ${formatAED(price)}`,
          offer_id: offer.id,
          sending: true,
          created_at: offer.created_at,
        };
        const recipientId =
          state.role === 'creator'
            ? conv?.hirer_id || state.activeInfluencerId
            : conv?.creator_id || state.activeCreatorId;
        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: recipientId,
          type: isCounter ? 'counter' : 'offer',
          title: isCounter ? 'New counter-offer' : 'New offer received',
          body: `${formatAED(price)} · ${deliverables}`,
          conversation_id: conversationId,
          read: false,
          created_at: offer.created_at,
        };
        set({
          offers: [...updatedOffers, offer],
          messages: [...state.messages, msg],
          notifications: [notif, ...state.notifications],
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, updated_at: offer.created_at } : c
          ),
        });
        setTimeout(() => {
          set((s) => ({
            messages: s.messages.map((m) => (m.id === msgId ? { ...m, sending: false } : m)),
          }));
        }, 280);
        get().showToast(
          isCounter ? 'Counter-offer sent' : 'Offer sent',
          `${formatAED(price)} · ${deliverables}`,
          'success'
        );
        return offer;
      },

      acceptOffer: (offerId) => {
        const state = get();
        const offer = state.offers.find((o) => o.id === offerId);
        if (!offer) return null;
        const conv = state.conversations.find((c) => c.id === offer.conversation_id);
        if (!conv) return null;
        const brief = state.briefs.find((b) => b.id === conv.brief_id);

        const deal: Deal = {
          id: makeId('deal'),
          offer_id: offer.id,
          brief_id: conv.brief_id,
          hirer_id: conv.hirer_id,
          hirer_role: conv.hirer_role,
          creator_id: conv.creator_id,
          title: brief?.title || offer.deliverables,
          deliverables: offer.deliverables,
          deadline: offer.deadline,
          usage_rights: offer.usage_rights,
          amount_aed: offer.price,
          status: 'agreed',
          escrow_state: 'none',
          stripe_payment_intent_id: null,
          funded_at: null,
          delivered_at: null,
          auto_release_at: null,
          deliverables_uploaded: [],
          revision_notes: [],
          created_at: new Date().toISOString(),
        };

        const sysMsg: Message = {
          id: makeId('msg'),
          conversation_id: conv.id,
          sender_id: 'system',
          type: 'system',
          body: `Deal agreed at ${formatAED(offer.price)}. Ready to fund escrow.`,
          offer_id: offer.id,
          created_at: deal.created_at,
        };

        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: state.role === 'creator' ? conv.hirer_id : conv.creator_id,
          type: 'offer',
          title: 'Offer accepted',
          body: `Deal created for ${formatAED(offer.price)}. Next: fund escrow.`,
          deal_id: deal.id,
          read: false,
          created_at: deal.created_at,
        };

        set({
          offers: state.offers.map((o) =>
            o.id === offerId ? { ...o, status: 'accepted' } : o
          ),
          deals: [deal, ...state.deals],
          messages: [...state.messages, sysMsg],
          notifications: [notif, ...state.notifications],
        });
        get().showToast('Offer accepted', `Deal created for ${formatAED(offer.price)}`, 'success');
        return deal;
      },

      declineOffer: (offerId) => {
        const state = get();
        const offer = state.offers.find((o) => o.id === offerId);
        if (!offer) return;
        const sysMsg: Message = {
          id: makeId('msg'),
          conversation_id: offer.conversation_id,
          sender_id: 'system',
          type: 'system',
          body: `Offer of ${formatAED(offer.price)} was declined.`,
          offer_id: offer.id,
          created_at: new Date().toISOString(),
        };
        set({
          offers: state.offers.map((o) =>
            o.id === offerId ? { ...o, status: 'declined' } : o
          ),
          messages: [...state.messages, sysMsg],
        });
        get().showToast('Offer declined', undefined, 'info');
      },

      fundEscrow: async (dealId) => {
        const state = get();
        const deal = state.deals.find((d) => d.id === dealId);
        if (!deal) return;
        const pi = await createEscrowPaymentIntent(deal.id, deal.amount_aed);
        const now = new Date().toISOString();
        const conv = state.conversations.find(
          (c) => c.hirer_id === deal.hirer_id && c.creator_id === deal.creator_id
        );
        const sysMsg: Message | null = conv
          ? {
              id: makeId('msg'),
              conversation_id: conv.id,
              sender_id: 'system',
              type: 'system',
              body: `Escrow funded · ${formatAED(deal.amount_aed)} held safely. Creator can start production.`,
              offer_id: null,
              created_at: now,
            }
          : null;

        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: deal.creator_id,
          type: 'funded',
          title: 'Escrow funded',
          body: `${formatAED(deal.amount_aed)} is held in escrow. You're good to shoot!`,
          deal_id: deal.id,
          read: false,
          created_at: now,
        };

        set({
          deals: state.deals.map((d) =>
            d.id === dealId
              ? {
                  ...d,
                  status: 'in_progress',
                  escrow_state: 'held',
                  stripe_payment_intent_id: pi.paymentIntentId,
                  funded_at: now,
                }
              : d
          ),
          messages: sysMsg ? [...state.messages, sysMsg] : state.messages,
          notifications: [notif, ...state.notifications],
        });
        get().showToast(
          `Escrow funded · ${formatAED(deal.amount_aed)} held`,
          'Protected until you approve delivery',
          'success'
        );
      },

      uploadDeliverable: (dealId, fileUrl, fileName, note) => {
        const state = get();
        const deal = state.deals.find((d) => d.id === dealId);
        if (!deal) return;
        const now = new Date();
        const autoRelease = new Date(now.getTime() + AUTO_RELEASE_DAYS * 86400000);
        const version = deal.deliverables_uploaded.length + 1;
        const newDeliv = {
          id: makeId('deliv'),
          deal_id: dealId,
          file_url: fileUrl,
          file_name: fileName,
          note,
          version,
          created_at: now.toISOString(),
        };
        const conv = state.conversations.find(
          (c) => c.hirer_id === deal.hirer_id && c.creator_id === deal.creator_id
        );
        const sysMsg: Message | null = conv
          ? {
              id: makeId('msg'),
              conversation_id: conv.id,
              sender_id: 'system',
              type: 'system',
              body: `Delivery v${version} uploaded (${fileName}). Auto-releases in ${AUTO_RELEASE_DAYS} days if unreviewed.`,
              offer_id: null,
              created_at: now.toISOString(),
            }
          : null;

        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: deal.hirer_id,
          type: 'delivered',
          title: 'Delivery uploaded',
          body: `Review "${fileName}" and approve to release ${formatAED(deal.amount_aed)}.`,
          deal_id: deal.id,
          read: false,
          created_at: now.toISOString(),
        };

        set({
          deals: state.deals.map((d) =>
            d.id === dealId
              ? {
                  ...d,
                  status: 'delivered',
                  delivered_at: now.toISOString(),
                  auto_release_at: autoRelease.toISOString(),
                  deliverables_uploaded: [...d.deliverables_uploaded, newDeliv],
                }
              : d
          ),
          messages: sysMsg ? [...state.messages, sysMsg] : state.messages,
          notifications: [notif, ...state.notifications],
        });
        get().showToast('Delivery uploaded', 'Waiting for hirer approval', 'success');
      },

      requestRevision: (dealId, note) => {
        const state = get();
        const deal = state.deals.find((d) => d.id === dealId);
        if (!deal) return;
        const now = new Date().toISOString();
        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: deal.creator_id,
          type: 'revision',
          title: 'Revision requested',
          body: note,
          deal_id: deal.id,
          read: false,
          created_at: now,
        };
        set({
          deals: state.deals.map((d) =>
            d.id === dealId
              ? {
                  ...d,
                  status: 'revision_requested',
                  revision_notes: [...d.revision_notes, note],
                }
              : d
          ),
          notifications: [notif, ...state.notifications],
        });
        get().showToast('Revision requested', 'Creator notified with your notes', 'warning');
      },

      approveAndRelease: async (dealId, approveCredit = true) => {
        const state = get();
        const deal = state.deals.find((d) => d.id === dealId);
        if (!deal) return;
        if (deal.stripe_payment_intent_id) {
          await captureEscrowPaymentIntent(deal.stripe_payment_intent_id);
        }
        const now = new Date().toISOString();
        const conv = state.conversations.find(
          (c) => c.hirer_id === deal.hirer_id && c.creator_id === deal.creator_id
        );
        const hirerInf = state.influencers.find((i) => i.id === deal.hirer_id);
        const hirerBrand = state.brands.find((b) => b.id === deal.hirer_id);
        const creditHandle = hirerInf ? hirerInf.handle : hirerBrand?.company_name || 'Hirer';

        const sysMsg: Message | null = conv
          ? {
              id: makeId('msg'),
              conversation_id: conv.id,
              sender_id: 'system',
              type: 'system',
              body: `Approved & Paid · ${formatAED(deal.amount_aed)} released from escrow.`,
              offer_id: null,
              created_at: now,
            }
          : null;

        const notif: AppNotification = {
          id: makeId('notif'),
          user_id: deal.creator_id,
          type: 'paid',
          title: `Paid ${formatAED(deal.amount_aed)}`,
          body: `Delivery approved & verified work credit added ("Shot for ${creditHandle}").`,
          deal_id: deal.id,
          read: false,
          created_at: now,
        };

        set({
          deals: state.deals.map((d) =>
            d.id === dealId
              ? {
                  ...d,
                  status: 'paid',
                  escrow_state: 'released',
                  credit_approved: approveCredit,
                }
              : d
          ),
          creators: state.creators.map((c) => {
            if (c.id !== deal.creator_id) return c;
            const hasCredit = c.credits.some((cr) => cr.handle === creditHandle);
            return {
              ...c,
              deals_done: c.deals_done + 1,
              portfolio_verified: approveCredit ? true : c.portfolio_verified,
              credits:
                approveCredit && !hasCredit
                  ? [{ handle: creditHandle, label: `Shot for ${creditHandle}`, verified: true }, ...c.credits]
                  : c.credits,
            };
          }),
          messages: sysMsg ? [...state.messages, sysMsg] : state.messages,
          notifications: [notif, ...state.notifications],
        });
        get().showToast('Paid! Escrow released', `${formatAED(deal.amount_aed)} sent to creator`, 'success');
      },

      simulateAutoRelease: async (dealId) => {
        await get().approveAndRelease(dealId, true);
        get().showToast('Auto-released after 3 days', 'Escrow funds released to creator', 'success');
      },

      submitReview: ({ dealId, toUser, rating, comment }) => {
        const state = get();
        let fromUser = state.activeInfluencerId;
        let fromName = 'Hirer';
        let fromHandle: string | undefined;
        let fromAvatar = '';

        if (state.role === 'creator') {
          const creator = state.creators.find((c) => c.id === state.activeCreatorId);
          fromUser = state.activeCreatorId;
          fromName = creator?.name || 'Creator';
          fromHandle = creator?.handle;
          fromAvatar = creator?.avatar || '';
        } else if (state.role === 'brand') {
          const brand = state.brands.find((b) => b.id === state.activeBrandId);
          fromUser = state.activeBrandId;
          fromName = brand?.company_name || 'Brand';
          fromAvatar = brand?.logo_url || '';
        } else {
          const inf = state.influencers.find((i) => i.id === state.activeInfluencerId);
          fromUser = state.activeInfluencerId;
          fromName = inf?.name || 'Influencer';
          fromHandle = inf?.handle;
          fromAvatar = inf?.avatar || '';
        }

        const review: Review = {
          id: makeId('rev'),
          deal_id: dealId,
          from_user: fromUser,
          from_name: fromName,
          from_handle: fromHandle,
          from_avatar: fromAvatar,
          to_user: toUser,
          rating,
          comment,
          verified_deal: true,
          created_at: new Date().toISOString(),
        };
        const updatedReviews = [review, ...state.reviews];
        const targetReviews = updatedReviews.filter((r) => r.to_user === toUser);
        const avgRating =
          targetReviews.length > 0
            ? Math.round((targetReviews.reduce((s, r) => s + r.rating, 0) / targetReviews.length) * 10) / 10
            : rating;

        set({
          reviews: updatedReviews,
          creators: state.creators.map((c) =>
            c.id === toUser
              ? { ...c, rating: avgRating, reviews_count: targetReviews.length }
              : c
          ),
        });
        get().showToast('Review published', 'Tagged as Verified deal', 'success');
      },

      updateCreatorProfile: (creatorId, patch) => {
        set((state) => ({
          creators: state.creators.map((c) =>
            c.id === creatorId ? { ...c, ...patch } : c
          ),
        }));
        get().showToast('Profile saved', undefined, 'success');
      },

      addPortfolioItem: (creatorId, item) => {
        set((state) => ({
          creators: state.creators.map((c) => {
            if (c.id !== creatorId) return c;
            const newItem: PortfolioItem = {
              ...item,
              id: makeId('pf'),
              creator_id: creatorId,
              sort_order: c.portfolio.length,
            };
            return { ...c, portfolio: [newItem, ...c.portfolio] };
          }),
        }));
        get().showToast('Portfolio updated', 'Added new media item', 'success');
      },

      reorderPortfolio: (creatorId, fromIdx, toIdx) => {
        set((state) => ({
          creators: state.creators.map((c) => {
            if (c.id !== creatorId) return c;
            const list = [...c.portfolio];
            if (fromIdx < 0 || toIdx < 0 || fromIdx >= list.length || toIdx >= list.length) {
              return c;
            }
            const [moved] = list.splice(fromIdx, 1);
            list.splice(toIdx, 0, moved);
            return {
              ...c,
              portfolio: list.map((it, i) => ({ ...it, sort_order: i })),
            };
          }),
        }));
      },

      updateCreatorServices: (creatorId, services) => {
        set((state) => ({
          creators: state.creators.map((c) =>
            c.id === creatorId
              ? {
                  ...c,
                  services,
                  starting_price_aed: services[0]?.price_aed ?? c.starting_price_aed,
                }
              : c
          ),
        }));
        get().showToast('Services updated', undefined, 'success');
      },

      markAllNotificationsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }));
      },

      toggleInfluencerPermitVerified: (influencerId) => {
        set((state) => ({
          influencers: state.influencers.map((inf) =>
            inf.id === influencerId
              ? {
                  ...inf,
                  permit_number: inf.permit_number || `AP-2026-${Math.floor(200000 + Math.random() * 700000)}`,
                  permit_verified: !inf.permit_verified,
                }
              : inf
          ),
        }));
        get().showToast('Influencer permit updated', undefined, 'info');
      },

      toggleCreatorIdVerified: (creatorId) => {
        set((state) => ({
          creators: state.creators.map((c) =>
            c.id === creatorId ? { ...c, id_verified: !c.id_verified } : c
          ),
        }));
        get().showToast('Creator ID status updated', undefined, 'info');
      },

      resetDemoData: () => {
        const fresh = buildInitialState();
        set({
          ...fresh,
          isAuthenticated: true,
          hasOnboarded: true,
          role: 'influencer',
          activeInfluencerId: 'c01',
          activeBrandId: 'b1',
          activeCreatorId: 'p01',
          savedCreatorIds: ['p01', 'p06'],
        });
        get().showToast('Demo data reset', 'Fresh seed loaded', 'info');
      },
    }),
    {
      name: 'collabo-app-store-v2',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        hasOnboarded: state.hasOnboarded,
        demoMode: state.demoMode,
        language: state.language,
        role: state.role,
        activeInfluencerId: state.activeInfluencerId,
        activeBrandId: state.activeBrandId,
        activeCreatorId: state.activeCreatorId,
        creators: state.creators,
        influencers: state.influencers,
        brands: state.brands,
        briefs: state.briefs,
        applications: state.applications,
        conversations: state.conversations,
        messages: state.messages,
        offers: state.offers,
        deals: state.deals,
        reviews: state.reviews,
        notifications: state.notifications,
        savedCreatorIds: state.savedCreatorIds,
      }),
    }
  )
);

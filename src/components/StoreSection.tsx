import { ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { SplitText } from './SplitText';
import {
  BOOK_PRODUCT,
  BOOK_VARIANTS,
  BookVariant,
  CURRENCIES,
  CurrencyCode,
  formatCurrency,
  Language,
} from '../data/content';
import { SiteStoreConfig } from '../lib/siteConfig';

interface StoreSectionProps {
  language: Language;
  currencyCode: CurrencyCode;
  cartCount: number;
  storeOverride?: SiteStoreConfig;
  onAddToCart: (variant: BookVariant, quantity: number) => void;
  onBuyNow: (variant: BookVariant, quantity: number) => void;
  onOpenCart: () => void;
}

const STORE_COPY: Record<
  Language,
  {
    kicker: string;
    heading: string;
    subheading: string;
    coverTab: string;
    flyerTab: string;
    available: string;
    authorLabel: string;
    selectOption: string;
    qtyLabel: string;
    addToCart: string;
    buyNow: string;
    viewBag: string;
    topicsTitle: string;
    topics: string[];
    quote: string;
    addedFeedback: string;
  }
> = {
  en: {
    kicker: 'Store',
    heading: 'The Last Audio Guide You Needed First',
    subheading: 'Mixing Fundamentals for Churches, Schools & Venue Production Teams',
    coverTab: 'Cover',
    flyerTab: 'Launch Flyer',
    available: 'In Stock',
    authorLabel: 'Demar Brown',
    selectOption: 'Choose edition',
    qtyLabel: 'Quantity',
    addToCart: 'Add to Cart',
    buyNow: 'Buy Now',
    viewBag: 'View Cart',
    topicsTitle: 'Inside the guide',
    topics: [
      'Signal flow',
      'Microphones',
      'Mixers & routing',
      'EQ & tone shaping',
      'Dynamics & compression',
      'Effects & space',
      'Speakers & monitors',
      'Troubleshooting',
      'Room acoustics',
    ],
    quote: 'Less guessing. Better decisions. Clearer sound.',
    addedFeedback: 'Added to cart',
  },
  es: {
    kicker: 'Tienda',
    heading: 'The Last Audio Guide You Needed First',
    subheading: 'Fundamentos de Mezcla para Iglesias, Escuelas y Equipos de Producción',
    coverTab: 'Portada',
    flyerTab: 'Flyer',
    available: 'En stock',
    authorLabel: 'Demar Brown',
    selectOption: 'Selecciona edición',
    qtyLabel: 'Cantidad',
    addToCart: 'Agregar al carrito',
    buyNow: 'Comprar ahora',
    viewBag: 'Ver carrito',
    topicsTitle: 'Qué incluye la guía',
    topics: [
      'Flujo de señal',
      'Micrófonos',
      'Consolas y ruteo',
      'EQ y balance tonal',
      'Dinámica y compresión',
      'Efectos',
      'Altavoces y monitores',
      'Diagnóstico de fallas',
      'Acústica de sala',
    ],
    quote: 'Menos suposiciones. Mejores decisiones. Sonido más claro.',
    addedFeedback: 'Agregado al carrito',
  },
  fr: {
    kicker: 'Boutique',
    heading: 'The Last Audio Guide You Needed First',
    subheading: 'Fondamentaux du Mixage pour Églises, Écoles et Équipes de Production',
    coverTab: 'Couverture',
    flyerTab: 'Flyer',
    available: 'En stock',
    authorLabel: 'Demar Brown',
    selectOption: 'Choisir le format',
    qtyLabel: 'Quantité',
    addToCart: 'Ajouter au panier',
    buyNow: 'Acheter maintenant',
    viewBag: 'Voir le panier',
    topicsTitle: 'Au programme',
    topics: [
      'Flux du signal',
      'Microphones',
      'Consoles & routage',
      'Égalisation (EQ)',
      'Dynamique & compression',
      'Effets',
      'Enceintes & retours',
      'Dépannage',
      'Acoustique de salle',
    ],
    quote: 'Moins d’hésitations. De meilleures décisions. Un son plus clair.',
    addedFeedback: 'Ajouté au panier',
  },
  pt: {
    kicker: 'Loja',
    heading: 'The Last Audio Guide You Needed First',
    subheading: 'Fundamentos de Mixagem para Igrejas, Escolas e Equipes de Produção',
    coverTab: 'Capa',
    flyerTab: 'Flyer',
    available: 'Em estoque',
    authorLabel: 'Demar Brown',
    selectOption: 'Escolha a edição',
    qtyLabel: 'Quantidade',
    addToCart: 'Adicionar ao carrinho',
    buyNow: 'Comprar agora',
    viewBag: 'Ver carrinho',
    topicsTitle: 'Conteúdo do guia',
    topics: [
      'Fluxo de sinal',
      'Microfones',
      'Mesas e roteamento',
      'EQ e timbre',
      'Dinâmica e compressão',
      'Efeitos',
      'Caixas e monitores',
      'Resolução de problemas',
      'Acústica do ambiente',
    ],
    quote: 'Menos achismo. Melhores decisões. Som mais limpo.',
    addedFeedback: 'Adicionado ao carrinho',
  },
};

export function StoreSection({
  language,
  currencyCode,
  cartCount,
  storeOverride,
  onAddToCart,
  onBuyNow,
  onOpenCart,
}: StoreSectionProps) {
  const copy = STORE_COPY[language];
  const variants: BookVariant[] =
    storeOverride && storeOverride.variants.length > 0
      ? storeOverride.variants.map((v) => ({
          id: v.id,
          name: v.name,
          priceUsd: v.priceUsd,
          note: v.note,
        }))
      : BOOK_VARIANTS;
  const heading = language === 'en' && storeOverride?.title ? storeOverride.title : copy.heading;
  const subheading =
    language === 'en' && storeOverride?.subtitle ? storeOverride.subtitle : copy.subheading;
  const shortIntro = storeOverride?.shortIntro ?? BOOK_PRODUCT.shortIntro;
  const description = storeOverride?.description ?? BOOK_PRODUCT.description;
  const quote = language === 'en' && storeOverride?.quote ? storeOverride.quote : copy.quote;
  const coverImage = storeOverride?.coverImage ?? BOOK_PRODUCT.coverImage;
  const coverAlt =
    storeOverride?.coverAlt ??
    'The Last Audio Guide You Needed First book cover by Demar Brown';
  const flyerImage = storeOverride?.flyerImage ?? BOOK_PRODUCT.flyerImage;
  const flyerAlt =
    storeOverride?.flyerAlt ??
    'Book launch flyer featuring Demar Brown and description of The Last Audio Guide You Needed First';
  const topics =
    language === 'en' && storeOverride && storeOverride.topics.length > 0
      ? storeOverride.topics
      : copy.topics;

  const [imageView, setImageView] = useState<'cover' | 'flyer'>('cover');
  const [selectedVariantId, setSelectedVariantId] = useState<string>(variants[0].id);
  const [quantity, setQuantity] = useState<number>(1);
  const [justAdded, setJustAdded] = useState(false);

  const currency = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0];

  const handleAdd = () => {
    onAddToCart(activeVariant, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <section
      id="store"
      className="scroll-mt-20 py-20 sm:py-28 border-t border-neutral-200 dark:border-neutral-800/80"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {copy.kicker}
            </p>
            <SplitText
              key={heading}
              text={heading}
              as="h2"
              trigger="scroll"
              delay={0.05}
              duration={0.82}
              stagger={0.04}
              className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white leading-[1.1]"
            />
          </div>

          {cartCount > 0 && (
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#16161b] text-xs font-semibold text-neutral-900 dark:text-white hover:border-amber-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-amber-500" />
              <span>
                {copy.viewBag} ({cartCount})
              </span>
            </button>
          )}
        </div>

        {/* Contiguous Product Display & Purchase Module */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Product Gallery */}
          <div className="lg:col-span-6">
            <div className="rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-[#121216] p-4 sm:p-6 flex items-center justify-center min-h-[420px]">
              <img
                src={imageView === 'cover' ? coverImage : flyerImage}
                alt={imageView === 'cover' ? coverAlt : flyerAlt}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="max-h-[520px] w-auto max-w-full rounded-md object-contain shadow-md"
              />
            </div>

            <div className="mt-3 inline-flex items-center gap-1 p-1 rounded-lg bg-neutral-200/70 dark:bg-[#16161b]">
              <button
                type="button"
                onClick={() => setImageView('cover')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  imageView === 'cover'
                    ? 'bg-white dark:bg-[#26262e] text-neutral-950 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {copy.coverTab}
              </button>
              <button
                type="button"
                onClick={() => setImageView('flyer')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  imageView === 'flyer'
                    ? 'bg-white dark:bg-[#26262e] text-neutral-950 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {copy.flyerTab}
              </button>
            </div>
          </div>

          {/* Right: Sticky Purchase Module */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <span>{copy.available}</span>
              <span aria-hidden="true">·</span>
              <span>{copy.authorLabel}</span>
            </div>

            <p className="mt-2 font-display text-lg text-neutral-700 dark:text-neutral-300 leading-snug">
              {subheading}
            </p>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-mono text-3xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                {formatCurrency(activeVariant.priceUsd, currency)}
              </span>
              <span className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
                {currency.code}
              </span>
            </div>

            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
              {shortIntro}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {description}
            </p>

            <blockquote className="mt-4 font-display text-base font-medium text-neutral-900 dark:text-neutral-100">
              “{quote}”
            </blockquote>

            {/* Edition selector */}
            <div className="mt-6">
              <span className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
                {copy.selectOption}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {variants.map((variant) => {
                  const selected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600'
                      }`}
                    >
                      <div className="text-xs font-semibold text-neutral-950 dark:text-white leading-snug">
                        {variant.name}
                      </div>
                      <div className="mt-1 font-mono text-xs tabular-nums text-amber-600 dark:text-amber-400">
                        {formatCurrency(variant.priceUsd, currency)}
                      </div>
                      <div className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                        {variant.note}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#16161b]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-l-md cursor-pointer"
                >
                  −
                </button>
                <span className="px-3 py-2.5 font-mono text-sm tabular-nums text-neutral-950 dark:text-white min-w-[2.5rem] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="px-3 py-2.5 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-r-md cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-neutral-950 text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{justAdded ? copy.addedFeedback : copy.addToCart}</span>
              </button>

              <button
                type="button"
                onClick={() => onBuyNow(activeVariant, quantity)}
                className="px-5 py-2.5 rounded-md bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
              >
                {copy.buyNow}
              </button>
            </div>

            {/* Key topics covered */}
            <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800">
              <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                {copy.topicsTitle}
              </h3>
              <ul className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2.5 text-sm text-neutral-800 dark:text-neutral-200">
                {topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

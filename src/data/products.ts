// The registry (code, slug, name, warranty length) lives in functions/ because
// the warranty function validates against it and only that folder is deployed
// with it. Everything a page needs beyond that is added here, keyed by code.
import type { ImageMetadata } from 'astro';
import registry from '../../functions/products.json';
// Product photos live in products/<slug>/ at the project root.
import butterflyPlanter from '../../products/butterfly-wall-planter/1.jpeg';
import butterflyVideoPoster from '../../products/butterfly-wall-planter/install-video.jpg';
import wiseOwls from '../../products/wise-owls/1.jpeg';
import marbleVase from '../../products/green-marble-bud-vase/1.jpeg';

interface ProductContent {
  summary: string;
  description: string[];
  // Amazon listing URL. Leave null until the listing is live; the button
  // shows "Coming soon to Amazon" in the meantime.
  amazonUrl: string | null;
  image: ImageMetadata | null;
  imageAlt: string;
  details: { label: string; value: string }[];
  // Shown at /install/<slug>. With no steps and no video the page says the
  // guide is coming. null for pieces that need no installing: no page, no link.
  install: {
    intro: string;
    // A YouTube video. The poster is a local copy of its thumbnail, so nothing
    // loads from YouTube until the visitor presses play.
    video: { id: string; title: string; poster: ImageMetadata } | null;
    tools: string[];
    steps: { title: string; body: string }[];
  } | null;
}

const content: Record<string, ProductContent> = {
  'wp-butterfly': {
    summary: 'Carved wooden butterflies that each hold a glass tube, for a fresh cutting or a few stems on the wall.',
    description: [
      'Fill a tube with water, drop in a cutting or a flower, and the butterfly carries it. Sizes and materials go up here as soon as the Amazon listing is live.',
    ],
    amazonUrl: null,
    image: butterflyPlanter,
    imageAlt:
      'Three carved wooden butterflies mounted on a wall, each holding a glass tube with a plant cutting or flower.',
    details: [],
    install: {
      intro: 'Watch the set of three go up on the wall, then follow along with yours.',
      video: {
        id: 't1VlFp9QffQ',
        title: 'How to install the Butterfly Wall Planter',
        poster: butterflyVideoPoster,
      },
      tools: [],
      steps: [],
    },
  },
  'wise-owls': {
    summary: 'Two owls on weathered blocks, each keeping watch over a glass tube for a cutting or a single stem.',
    description: [
      'Fill a tube with water, drop in a cutting, and watch the roots come in through the glass. They sit on a desk, a shelf or a windowsill, no tools needed. Sizes and materials go up here as soon as the Amazon listing is live.',
    ],
    amazonUrl: null,
    image: wiseOwls,
    imageAlt:
      'Two owl figurines on weathered blocks on a wooden desk, each beside a glass tube holding a string-of-hearts cutting.',
    details: [],
    install: null,
  },
  'marble-vase': {
    summary: 'A tall green marble frame around a single glass tube, for one stem or a cutting.',
    description: [
      'Fill the tube with water and drop in a stem. The marble frame keeps it standing tall on a shelf, a sideboard or a desk, no tools needed. Sizes go up here as soon as the Amazon listing is live.',
    ],
    amazonUrl: null,
    image: marbleVase,
    imageAlt:
      'A green marble bud vase on a wooden sideboard: an open rectangular frame holding a glass tube with a single white calla lily.',
    details: [],
    install: null,
  },
};

export const products = registry.map((entry) => ({ ...entry, ...content[entry.code] }));

export type Product = (typeof products)[number];

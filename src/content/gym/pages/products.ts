import type { MockPage } from '../../types';

/**
 * Product grid: six cards, each with an image, a name, a price and an
 * "Add to cart" button. The repeated buttons are what makes strict mode bite.
 *
 * Deliberately imperfect:
 * - the search box has only a placeholder, no label
 * - the USB-C Cable card's "Add to cart" is a <div class="btn"> with no role,
 *   so getByRole('button', { name: 'Add to cart' }) finds 5, not 6
 * Name overlaps on purpose: "Headphones" is in two cards, "Wireless" in two.
 */

const card = (n: number, name: string, img: string, price: string, extra = '', button?: string) => `
    <li class="card" data-testid="product-card">
      <img src="gym/${img}.svg" alt="${name}">
      <h2 data-gym="name-${n}">${name}</h2>
      <p class="price">${price}</p>${extra}
      ${button ?? '<button type="button" class="btn">Add to cart</button>'}
    </li>`;

export const products: MockPage = {
  id: 'products',
  title: { en: 'Shopwise · Audio', te: 'Shopwise · Audio' },
  html: `
<header class="shop">
  <span class="logo">Shopwise</span>
  <input type="search" class="search" placeholder="Search products" data-gym="search">
  <a href="#cart" class="cart" aria-label="Cart" title="View cart" data-testid="cart-link" data-gym="cart"><span class="cart-icon">🛒</span><span class="badge">2</span></a>
</header>
<main class="catalogue">
  <div class="heading-row">
    <h1>Audio</h1>
    <p class="count">6 products</p>
  </div>
  <ul class="grid">${[
    card(1, 'Wireless Headphones', 'headphones', '₹2,499', '', '<button type="button" class="btn" data-gym="add-headphones">Add to cart</button>'),
    card(2, 'Studio Headphones', 'studio', '₹4,999'),
    card(3, 'Bluetooth Speaker', 'speaker', '₹1,799', '', '<button type="button" class="btn" data-gym="add-speaker">Add to cart</button>'),
    card(4, 'Wireless Earbuds', 'earbuds', '₹1,999'),
    card(5, 'Soundbar', 'soundbar', '₹8,999', '\n      <span class="tag">Sold out</span>', '<button type="button" class="btn" disabled>Add to cart</button>'),
    card(6, 'USB-C Cable', 'cable', '₹299', '', '<div class="btn" data-gym="add-cable">Add to cart</div>'),
  ].join('')}
  </ul>
</main>
`,
  css: `
:host { font: 15px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #1f2328; background: #fafaf7; }
.shop { display: flex; gap: 12px; align-items: center; padding: 10px 14px; background: #14532d; }
.logo { font-weight: 800; color: #fef3c7; font-size: 17px; }
.search { flex: 1; min-width: 0; font: inherit; padding: 7px 11px; border: 0; border-radius: 999px; background: #f0fdf4; }
.cart { position: relative; display: inline-flex; align-items: center; padding: 4px 8px; border-radius: 8px; background: #166534; color: #fff; text-decoration: none; }
.badge { margin-left: 4px; font-size: 12px; font-weight: 700; background: #facc15; color: #1f2328; border-radius: 999px; padding: 0 6px; }
.catalogue { padding: 14px; }
.heading-row { display: flex; align-items: baseline; gap: 10px; }
h1 { margin: 0 0 12px; font-size: 22px; }
.count { margin: 0; color: #6b7280; font-size: 13px; }
.grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; }
.card { display: grid; gap: 6px; align-content: start; padding: 12px; background: #fff; border: 1px solid #e7e5e4; border-radius: 12px; }
.card img { width: 100%; aspect-ratio: 4 / 3; object-fit: contain; background: #f5f5f4; border-radius: 8px; }
h2 { margin: 0; font-size: 15px; }
.price { margin: 0; font-weight: 700; color: #14532d; }
.tag { justify-self: start; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #9a3412; background: #ffedd5; padding: 2px 7px; border-radius: 999px; }
.btn { font: inherit; font-size: 14px; font-weight: 600; text-align: center; padding: 8px 10px; border: 0; border-radius: 8px; background: #facc15; color: #1f2328; cursor: pointer; }
.btn[disabled] { background: #e7e5e4; color: #78716c; cursor: not-allowed; }
`,
};

import { useMemo, useState } from 'react';
import {
  LuSearch, LuShoppingCart, LuUser, LuSettings, LuStar, LuPlus, LuMinus, LuTrash2, LuX, LuHeadphones, LuSpeaker, LuWatch,
  LuLaptop, LuKeyboard, LuMouse, LuLamp, LuShirt, LuBackpack, LuCoffee, LuLeaf, LuCamera, LuGamepad2, LuSun, LuPackage,
  LuTruck, LuCreditCard, LuSmartphone, LuBanknote, LuCircleCheck, LuArrowLeft, LuStore, LuTriangleAlert, LuSlidersHorizontal, LuLogOut,
} from 'react-icons/lu';
import { useStored, cx } from '../../lib/hooks.js';
import { demoKey, useDemo } from '../DemoRunner.jsx';
import MpesaSimulator from '../../components/MpesaSimulator.jsx';
import CardCheckout from '../../components/CardCheckout.jsx';
import { CATEGORIES, ZONES_KE, ZONES_INTL, seedProducts, seedOrders, SHOP_PHOTOS } from './data.js';

/** Region-aware money helpers: product prices use retail price points (.99) in USD. */
function useM() {
  const { money: m } = useDemo();
  const RP = { retail: true };
  return {
    m,
    P: (kes) => m.k(kes, RP),
    up: (kes) => m.unit(kes, RP),
    orderTotal: (o) => o.items.reduce((a, i) => a + i.qty * m.unit(i.price, RP), 0) + m.unit(o.delivery || 0),
  };
}

const ICONS = { headphones: LuHeadphones, speaker: LuSpeaker, watch: LuWatch, laptop: LuLaptop, keyboard: LuKeyboard, mouse: LuMouse, lamp: LuLamp, shirt: LuShirt, backpack: LuBackpack, coffee: LuCoffee, leaf: LuLeaf, camera: LuCamera, gamepad: LuGamepad2, sun: LuSun };
const K = (k) => demoKey('commerce', k);

// Product artwork. Shows a real photo from /media/shop/<id>.jpg (or product.photo) when the file exists,
// and falls back to the branded illustration if it's missing or fails to load. Drop real product photos
// into public/media/shop/ named <product-id>.jpg (see that folder's README) to make the store photographic.
function Art({ product, className = '' }) {
  const I = ICONS[product.icon] || LuPackage;
  const h = product.hue;
  const [photoOk, setPhotoOk] = useState(true);
  // A per-product photo URL always wins; otherwise use the drop-in file only when SHOP_PHOTOS is on.
  const src = product.photo || (SHOP_PHOTOS ? `/media/shop/${product.id}.jpg` : null);
  return (
    <div className={cx('relative grid place-items-center overflow-hidden', className)} style={{ background: `radial-gradient(120% 120% at 20% 10%, hsl(${h} 90% 96%), hsl(${h} 70% 86%) 60%, hsl(${(h + 30) % 360} 60% 78%))` }}>
      <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full" style={{ background: `hsl(${h} 70% 70% / .35)` }} />
      <I className="relative h-1/3 w-1/3 drop-shadow-sm" style={{ color: `hsl(${h} 55% 32%)` }} strokeWidth={1.4} />
      {src && photoOk && <img src={src} alt={product.name} loading="lazy" onError={() => setPhotoOk(false)} className="absolute inset-0 h-full w-full object-cover" />}
    </div>
  );
}

export default function Commerce() {
  const { interact } = useDemo();
  const { m, up } = useM();
  const [products, setProducts] = useStored(K('products'), seedProducts);
  const [orders, setOrders] = useStored(K('orders'), seedOrders);
  const [cart, setCart] = useStored(K('cart'), []);
  const [user, setUser] = useStored(K('user'), null);
  const [view, setView] = useState({ name: 'shop' });
  const [cartOpen, setCartOpen] = useState(false);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [sort, setSort] = useState('featured');
  const [inStock, setInStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState(100000);

  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const cartItems = cart.map((c) => ({ ...c, product: byId[c.id] })).filter((c) => c.product);
  const cartCount = cartItems.reduce((a, c) => a + c.qty, 0);
  const subtotal = cartItems.reduce((a, c) => a + c.qty * up(c.product.price), 0);

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.active);
    if (cat !== 'All') list = list.filter((p) => p.category === cat);
    if (q.trim()) { const t = q.toLowerCase(); list = list.filter((p) => (p.name + ' ' + p.desc + ' ' + p.category).toLowerCase().includes(t)); }
    if (inStock) list = list.filter((p) => p.stock > 0);
    list = list.filter((p) => p.price <= maxPrice);
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, cat, q, sort, inStock, maxPrice]);

  const addToCart = (id, qty = 1) => {
    const p = byId[id];
    const inCart = cart.find((c) => c.id === id)?.qty || 0;
    if (!p || p.stock < inCart + qty) return;
    setCart((c) => (c.some((x) => x.id === id) ? c.map((x) => (x.id === id ? { ...x, qty: x.qty + qty } : x)) : [...c, { id, qty }]));
    setCartOpen(true);
    interact('add_to_cart');
  };
  const setQty = (id, qty) => setCart((c) => (qty <= 0 ? c.filter((x) => x.id !== id) : c.map((x) => (x.id === id ? { ...x, qty: Math.min(qty, byId[id].stock) } : x))));

  const placeOrder = ({ customer, zone, payment }) => {
    const id = 'KM-' + (10418 + orders.length);
    const order = {
      id, date: new Date().toISOString(), customer: customer.name, phone: customer.phone, email: customer.email, zone: zone.name,
      items: cartItems.map((c) => ({ id: c.id, name: c.product.name, qty: c.qty, price: c.product.price })),
      delivery: zone.fee, currency: m.currency, market: m.region,
      status: payment.status === 'Paid' ? 'Processing' : 'Pending payment', payment, userEmail: user?.email,
    };
    setProducts((ps) => ps.map((p) => { const it = cart.find((c) => c.id === p.id); return it ? { ...p, stock: Math.max(0, p.stock - it.qty) } : p; }));
    setOrders((os) => [order, ...os]);
    setCart([]);
    setView({ name: 'confirm', order });
    interact('order_placed');
  };

  return (
    <div className="min-h-full bg-[#FFFBF7] font-sans text-stone-900">
      {/* Store header */}
      <header className="sticky top-12 z-30 border-b border-orange-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6">
          <button onClick={() => setView({ name: 'shop' })} className="flex shrink-0 items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-500 text-white"><LuStore /></span>
            <span className="hidden font-display text-lg font-bold sm:block">Kito<span className="text-orange-500">Market</span></span>
          </button>
          <div className="relative flex-1">
            <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setView({ name: 'shop' }); }} placeholder="Search products…" className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2.5 pl-10 pr-3 text-sm focus:border-orange-400 focus:bg-white focus:outline-none" aria-label="Search products" data-testid="shop-search" />
          </div>
          <nav className="flex items-center gap-1">
            <button onClick={() => setView({ name: 'account' })} className={cx('flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium hover:bg-orange-50', view.name === 'account' && 'text-orange-600')}><LuUser /> <span className="hidden md:inline">{user ? user.name.split(' ')[0] : 'Account'}</span></button>
            <button onClick={() => setView({ name: 'admin' })} className={cx('flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium hover:bg-orange-50', view.name === 'admin' && 'text-orange-600')} data-testid="admin-tab"><LuSettings /> <span className="hidden md:inline">Admin</span></button>
            <button onClick={() => setCartOpen(true)} className="relative flex items-center gap-1.5 rounded-xl bg-stone-900 px-3 py-2 text-sm font-medium text-white" data-testid="cart-button">
              <LuShoppingCart /> <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-orange-500 px-1 text-[11px] font-bold">{cartCount}</span>}
            </button>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6">
        {view.name === 'shop' && (
          <Shop {...{ filtered, cat, setCat, sort, setSort, inStock, setInStock, maxPrice, setMaxPrice, q }} onOpen={(id) => { setView({ name: 'product', id }); interact('view_product'); }} onAdd={addToCart} />
        )}
        {view.name === 'product' && byId[view.id] && (
          <ProductView product={byId[view.id]} related={products.filter((p) => p.category === byId[view.id].category && p.id !== view.id && p.active).slice(0, 4)} onBack={() => setView({ name: 'shop' })} onAdd={addToCart} onOpen={(id) => setView({ name: 'product', id })} />
        )}
        {view.name === 'checkout' && (
          <Checkout items={cartItems} subtotal={subtotal} user={user} onBack={() => setView({ name: 'shop' })} onPlace={placeOrder} interact={interact} />
        )}
        {view.name === 'confirm' && <Confirmation order={view.order} onContinue={() => setView({ name: 'shop' })} onAccount={() => setView({ name: 'account' })} />}
        {view.name === 'account' && <Account user={user} setUser={setUser} orders={orders.filter((o) => user && o.userEmail === user.email)} interact={interact} />}
        {view.name === 'admin' && <Admin products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} interact={interact} />}
      </div>

      {cartOpen && (
        <div className="fixed inset-0 z-[60] flex justify-end bg-black/40" onClick={() => setCartOpen(false)}>
          <aside className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl" onClick={(e) => e.stopPropagation()} aria-label="Shopping cart">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="text-lg font-bold">Your cart ({cartCount})</h2>
              <button onClick={() => setCartOpen(false)} className="rounded-lg p-2 hover:bg-stone-100" aria-label="Close cart"><LuX /></button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {cartItems.length === 0 && <p className="py-16 text-center text-stone-500">Your cart is empty.</p>}
              {cartItems.map((c) => (
                <div key={c.id} className="flex gap-3 rounded-xl border border-stone-100 p-3">
                  <Art product={c.product} className="h-20 w-20 shrink-0 rounded-lg" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold leading-tight">{c.product.name}</p>
                    <p className="mt-1 text-sm text-orange-600">{m.k(c.product.price, { retail: true })}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button className="grid h-7 w-7 place-items-center rounded-lg border" onClick={() => setQty(c.id, c.qty - 1)} aria-label="Decrease"><LuMinus className="h-3 w-3" /></button>
                      <span className="w-6 text-center text-sm font-semibold">{c.qty}</span>
                      <button className="grid h-7 w-7 place-items-center rounded-lg border disabled:opacity-40" disabled={c.qty >= c.product.stock} onClick={() => setQty(c.id, c.qty + 1)} aria-label="Increase"><LuPlus className="h-3 w-3" /></button>
                      <button className="ml-auto rounded-lg p-1.5 text-stone-400 hover:text-red-500" onClick={() => setQty(c.id, 0)} aria-label="Remove"><LuTrash2 /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t p-5">
              <div className="flex justify-between text-sm"><span>Subtotal</span><b>{m.f(subtotal)}</b></div>
              <p className="mt-1 text-xs text-stone-500">Delivery calculated at checkout.</p>
              <button disabled={!cartItems.length} onClick={() => { setCartOpen(false); setView({ name: 'checkout' }); interact('begin_checkout'); }} className="btn mt-4 w-full bg-orange-500 !py-3.5 text-white hover:bg-orange-600" data-testid="checkout-button">Checkout</button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function Shop({ filtered, cat, setCat, sort, setSort, inStock, setInStock, maxPrice, setMaxPrice, q, onOpen, onAdd }) {
  const [showFilters, setShowFilters] = useState(false);
  const { m, P } = useM();
  return (
    <>
      {!q && cat === 'All' && (
        <div className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-orange-500 to-amber-400 p-6 text-white sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-100">{m.intl ? 'Secure card checkout · Ships worldwide' : 'Pay with M-Pesa · Delivery countrywide'}</p>
          <h1 className="mt-2 max-w-lg font-display text-3xl font-bold leading-tight sm:text-4xl">Everyday tech & lifestyle, delivered fast.</h1>
          <p className="mt-2 max-w-md text-orange-50">{m.intl ? 'Prices in USD. Tracked international shipping from Nairobi in 3–8 days.' : 'Same-day delivery in Nairobi CBD. Secure M-Pesa checkout.'}</p>
        </div>
      )}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div className="no-scrollbar -mx-4 flex basis-full gap-2 overflow-x-auto px-4 sm:mx-0 sm:basis-auto sm:flex-1 sm:px-0">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={cx('whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition', cat === c ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-200 bg-white hover:border-orange-300')}>{c}</button>
          ))}
        </div>
        <button onClick={() => setShowFilters((s) => !s)} className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-medium"><LuSlidersHorizontal /> Filters</button>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-stone-200 bg-white px-4 py-2 text-sm" aria-label="Sort products">
          <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option>
        </select>
      </div>
      {showFilters && (
        <div className="mb-5 flex flex-wrap items-center gap-6 rounded-2xl border border-stone-200 bg-white p-4 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="h-4 w-4 accent-orange-500" /> In stock only</label>
          <label className="flex flex-1 items-center gap-3">Max price <input type="range" min="1000" max="100000" step="1000" value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} className="flex-1 accent-orange-500" /> <b className="w-28">{m.k(maxPrice)}</b></label>
        </div>
      )}
      <p className="mb-4 text-sm text-stone-500">{filtered.length} products{q && <> for “{q}”</>}</p>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {filtered.map((p) => (
          <article key={p.id} className="group overflow-hidden rounded-2xl border border-stone-100 bg-white transition hover:-translate-y-0.5 hover:shadow-lg" data-testid="product-card">
            <button onClick={() => onOpen(p.id)} className="block w-full text-left">
              <div className="relative">
                <Art product={p} className="aspect-square" />
                {p.compareAt && <span className="absolute left-2 top-2 rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">−{Math.round((1 - p.price / p.compareAt) * 100)}%</span>}
                {p.stock === 0 && <span className="absolute inset-0 grid place-items-center bg-white/60 text-sm font-bold text-stone-700">Out of stock</span>}
                {p.stock > 0 && p.stock <= 3 && <span className="absolute right-2 top-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Only {p.stock} left</span>}
              </div>
              <div className="p-3 sm:p-4">
                <p className="text-[11px] font-medium uppercase tracking-wide text-stone-400">{p.category}</p>
                <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug sm:text-[15px]">{p.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-stone-500"><LuStar className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {p.rating}</p>
                <p className="mt-2 font-display font-bold">{P(p.price)} {p.compareAt && <span className="ml-1 text-xs font-normal text-stone-400 line-through">{P(p.compareAt)}</span>}</p>
              </div>
            </button>
            <div className="px-3 pb-3 sm:px-4 sm:pb-4">
              <button disabled={p.stock === 0} onClick={() => onAdd(p.id)} className="btn w-full !py-2 bg-orange-50 text-orange-700 hover:bg-orange-500 hover:text-white disabled:bg-stone-100 disabled:text-stone-400" data-testid="add-to-cart">
                <LuPlus /> Add to cart
              </button>
            </div>
          </article>
        ))}
      </div>
      {filtered.length === 0 && <p className="py-20 text-center text-stone-500">No products match your filters.</p>}
    </>
  );
}

function ProductView({ product: p, related, onBack, onAdd, onOpen }) {
  const [qty, setQty] = useState(1);
  const { m, P } = useM();
  return (
    <div>
      <button onClick={onBack} className="mb-4 flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-orange-600"><LuArrowLeft /> Back to shop</button>
      <div className="grid gap-8 md:grid-cols-2">
        <Art product={p} className="aspect-square rounded-3xl" />
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-orange-600">{p.category}</p>
          <h1 className="mt-2 font-display text-3xl font-bold">{p.name}</h1>
          <p className="mt-2 flex items-center gap-1 text-sm text-stone-500"><LuStar className="fill-amber-400 text-amber-400" /> {p.rating} · Verified sample reviews</p>
          <p className="mt-5 font-display text-3xl font-bold">{P(p.price)} {p.compareAt && <span className="text-lg font-normal text-stone-400 line-through">{P(p.compareAt)}</span>}</p>
          <p className="mt-5 leading-relaxed text-stone-600">{p.desc}</p>
          <p className={cx('mt-5 text-sm font-medium', p.stock === 0 ? 'text-red-600' : p.stock <= 3 ? 'text-amber-600' : 'text-emerald-600')}>{p.stock === 0 ? 'Out of stock' : `${p.stock} in stock`}</p>
          <div className="mt-6 flex gap-3">
            <div className="flex items-center rounded-xl border border-stone-200 bg-white">
              <button className="p-3" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><LuMinus /></button>
              <span className="w-8 text-center font-semibold">{qty}</span>
              <button className="p-3" onClick={() => setQty(Math.min(p.stock, qty + 1))} aria-label="Increase"><LuPlus /></button>
            </div>
            <button disabled={p.stock === 0} onClick={() => onAdd(p.id, qty)} className="btn flex-1 bg-orange-500 !py-3.5 text-white hover:bg-orange-600">Add to cart</button>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3 text-center text-xs text-stone-600">
            <div className="rounded-xl bg-white p-3">{m.intl ? <><LuCreditCard className="mx-auto mb-1 h-5 w-5 text-emerald-600" />Visa · Mastercard · Amex</> : <><LuSmartphone className="mx-auto mb-1 h-5 w-5 text-emerald-600" />M-Pesa checkout</>}</div>
            <div className="rounded-xl bg-white p-3"><LuTruck className="mx-auto mb-1 h-5 w-5 text-orange-500" />{m.intl ? 'Ships worldwide' : 'Countrywide delivery'}</div>
            <div className="rounded-xl bg-white p-3"><LuPackage className="mx-auto mb-1 h-5 w-5 text-sky-600" />7-day returns</div>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <div className="mt-12">
          <h2 className="font-display text-xl font-bold">You may also like</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((r) => (
              <button key={r.id} onClick={() => onOpen(r.id)} className="overflow-hidden rounded-2xl border border-stone-100 bg-white text-left">
                <Art product={r} className="aspect-[4/3]" />
                <div className="p-3"><p className="text-sm font-semibold">{r.name}</p><p className="text-sm text-orange-600">{P(r.price)}</p></div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Checkout({ items, subtotal, user, onBack, onPlace, interact }) {
  const { m, up } = useM();
  const zones = m.intl ? ZONES_INTL : ZONES_KE;
  const methods = m.intl
    ? [['card', 'Card', LuCreditCard], ['bank', 'Bank transfer', LuBanknote]]
    : [['mpesa', 'M-Pesa', LuSmartphone], ['card', 'Card', LuCreditCard], ['cod', 'On delivery', LuBanknote]];
  const [c, setC] = useState(() => (m.intl
    ? { name: user?.name || 'Alex Morgan', phone: '+1 555 0100', email: user?.email || 'alex@example.com', address: '350 5th Ave, New York, NY 10118, USA' }
    : { name: user?.name || 'Wanjiku Demo', phone: '0712345678', email: user?.email || 'wanjiku@example.com', address: 'Westlands, Nairobi' }));
  const [zoneId, setZoneId] = useState(zones[m.intl ? 0 : 1].id);
  const [method, setMethod] = useState(methods[0][0]);
  const [step, setStep] = useState(1);
  // If the visitor switches market mid-checkout, fall back to that market's defaults.
  const zone = zones.find((z) => z.id === zoneId) || zones[m.intl ? 0 : 1];
  const activeMethod = methods.some(([k]) => k === method) ? method : methods[0][0];
  const fee = m.unit(zone.fee);
  const total = Math.round((subtotal + fee) * 100) / 100;
  const ref = useMemo(() => 'KM-' + Math.random().toString(36).slice(2, 7).toUpperCase(), []);
  const place = (payment) => onPlace({ customer: c, zone, payment });

  if (!items.length) return <div className="py-20 text-center"><p>Your cart is empty.</p><button onClick={onBack} className="mt-4 text-orange-600 underline">Continue shopping</button></div>;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <button onClick={onBack} className="mb-4 flex items-center gap-1.5 text-sm font-medium text-stone-600"><LuArrowLeft /> Continue shopping</button>
        <h1 className="font-display text-2xl font-bold">Checkout</h1>
        <ol className="mt-4 flex gap-2 text-sm">
          {['Delivery', 'Payment'].map((s, i) => <li key={s} className={cx('flex-1 rounded-full py-1.5 text-center font-medium', step >= i + 1 ? 'bg-orange-500 text-white' : 'bg-stone-100 text-stone-500')}>{i + 1}. {s}</li>)}
        </ol>
        {step === 1 && (
          <form className="mt-6 space-y-4 rounded-2xl border border-stone-100 bg-white p-5" onSubmit={(e) => { e.preventDefault(); setStep(2); interact('checkout_delivery'); }}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">Full name<input required className="field mt-1" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></label>
              <label className="block text-sm font-medium">Phone<input required className="field mt-1" value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} /></label>
            </div>
            <label className="block text-sm font-medium">Email<input required type="email" className="field mt-1" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} /></label>
            <label className="block text-sm font-medium">{m.intl ? 'Shipping address' : 'Delivery location'}<input required className="field mt-1" value={c.address} onChange={(e) => setC({ ...c, address: e.target.value })} /></label>
            <fieldset>
              <legend className="text-sm font-medium">{m.intl ? 'Shipping' : 'Delivery'}</legend>
              <div className="mt-2 grid gap-2">
                {zones.map((z) => (
                  <label key={z.id} className={cx('flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-sm', zone.id === z.id ? 'border-orange-400 bg-orange-50' : 'border-stone-200')}>
                    <span className="flex items-center gap-3"><input type="radio" name="zone" className="accent-orange-500" checked={zone.id === z.id} onChange={() => setZoneId(z.id)} /><span><b>{z.name}</b><br /><span className="text-stone-500">{z.eta}</span></span></span>
                    <b>{z.fee ? m.k(z.fee) : 'Free'}</b>
                  </label>
                ))}
              </div>
            </fieldset>
            {m.intl && <p className="text-xs text-stone-500">Import duties and taxes may be charged by the destination country on delivery.</p>}
            <button className="btn w-full bg-orange-500 !py-3.5 text-white hover:bg-orange-600" data-testid="to-payment">Continue to payment</button>
          </form>
        )}
        {step === 2 && (
          <div className="mt-6 space-y-4">
            <div className={cx('grid gap-2', methods.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
              {methods.map(([id, label, I]) => (
                <button key={id} onClick={() => setMethod(id)} className={cx('flex flex-col items-center gap-1 rounded-xl border p-3 text-sm font-medium', activeMethod === id ? 'border-orange-400 bg-orange-50 text-orange-700' : 'border-stone-200 bg-white')}><I className="h-5 w-5" />{label}</button>
              ))}
            </div>
            {activeMethod === 'mpesa' && (
              <MpesaSimulator amount={Math.round(total)} reference={ref} description={`Kito Market order ${ref}`} merchant="KITO MARKET"
                onResult={(r) => { if (r.status === 'paid') setTimeout(() => place({ method: 'M-Pesa', receipt: r.receipt, status: 'Paid' }), 900); }} />
            )}
            {activeMethod === 'card' && (
              <CardCheckout amount={m.minor(total)} currency={m.currency} reference={ref} description={`Kito Market order ${ref}`} accent="bg-orange-500 hover:bg-orange-600"
                onResult={(r) => { if (r.status === 'paid') setTimeout(() => place({ method: 'Card', receipt: r.receipt, status: 'Paid' }), 900); }} />
            )}
            {activeMethod === 'cod' && (
              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="text-sm text-stone-600">Pay with cash or M-Pesa when your order arrives.</p>
                <button onClick={() => place({ method: 'Pay on delivery', receipt: '', status: 'Unpaid' })} className="btn mt-4 w-full bg-stone-900 !py-3.5 text-white">Place order</button>
              </div>
            )}
            {activeMethod === 'bank' && (
              <div className="rounded-2xl border border-stone-200 bg-white p-5 text-sm">
                <p className="text-stone-600">Your order is reserved for 3 days. Transfer the total using the reference below — we ship as soon as funds arrive.</p>
                <dl className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-stone-50 p-3 font-mono text-xs">
                  <dt className="text-stone-500">Beneficiary</dt><dd>Kito Market Ltd (demo)</dd>
                  <dt className="text-stone-500">SWIFT</dt><dd>DEMOKENAXXX</dd>
                  <dt className="text-stone-500">Account (USD)</dt><dd>0000 0000 0000</dd>
                  <dt className="text-stone-500">Reference</dt><dd className="font-bold">{ref}</dd>
                </dl>
                <button onClick={() => place({ method: 'Bank transfer', receipt: '', status: 'Unpaid' })} className="btn mt-4 w-full bg-stone-900 !py-3.5 text-white">Place order</button>
              </div>
            )}
            <button onClick={() => setStep(1)} className="text-sm text-stone-500 underline">Back to delivery</button>
          </div>
        )}
      </div>
      <aside className="h-fit rounded-2xl border border-stone-100 bg-white p-5 lg:sticky lg:top-32">
        <h2 className="font-semibold">Order summary</h2>
        <ul className="mt-4 space-y-3">
          {items.map((i) => <li key={i.id} className="flex justify-between gap-3 text-sm"><span>{i.qty} × {i.product.name}</span><span>{m.f(i.qty * up(i.product.price))}</span></li>)}
        </ul>
        <div className="mt-4 space-y-1.5 border-t pt-4 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{m.f(subtotal)}</span></div>
          <div className="flex justify-between gap-3"><span>{m.intl ? 'Shipping' : 'Delivery'} ({zone.name})</span><span>{zone.fee ? m.k(zone.fee) : 'Free'}</span></div>
          <div className="flex justify-between pt-2 text-base font-bold"><span>Total</span><span>{m.f(total)}</span></div>
          <p className="pt-1 text-[11px] text-stone-400">{m.intl ? `Charged in USD. Demo prices converted at an illustrative rate.` : 'Prices include 16% VAT.'}</p>
        </div>
      </aside>
    </div>
  );
}

function Confirmation({ order, onContinue, onAccount }) {
  const { m, up, orderTotal } = useM();
  return (
    <div className="mx-auto max-w-xl py-10 text-center">
      <LuCircleCheck className="mx-auto h-16 w-16 text-emerald-500" />
      <h1 className="mt-4 font-display text-3xl font-bold">Order {order.id} confirmed</h1>
      <p className="mt-2 text-stone-600">{order.payment.status === 'Paid' ? `Payment verified via ${order.payment.method}${order.payment.receipt ? ` · receipt ${order.payment.receipt}` : ''}.` : order.payment.method === 'Bank transfer' ? 'Awaiting your bank transfer — we ship once funds arrive.' : 'You’ll pay on delivery.'}</p>
      <div className="mt-6 rounded-2xl border border-stone-100 bg-white p-5 text-left text-sm">
        {order.items.map((i) => <div key={i.id} className="flex justify-between py-1"><span>{i.qty} × {i.name}</span><span>{m.f(i.qty * up(i.price))}</span></div>)}
        <div className="mt-2 flex justify-between border-t pt-2 font-bold"><span>Total</span><span>{m.f(orderTotal(order))}</span></div>
      </div>
      <p className="mt-4 text-sm text-stone-500">In a live store, the customer would now receive an SMS/WhatsApp confirmation and the order would appear in the admin dashboard.</p>
      <div className="mt-6 flex justify-center gap-3"><button onClick={onContinue} className="btn bg-orange-500 text-white">Continue shopping</button><button onClick={onAccount} className="btn border border-stone-200 bg-white">My orders</button></div>
    </div>
  );
}

function Account({ user, setUser, orders, interact }) {
  const { m, orderTotal } = useM();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: 'Wanjiku Demo', email: 'wanjiku@example.com' });
  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-stone-100 bg-white p-6">
        <h1 className="font-display text-2xl font-bold">{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
        <p className="mt-1 text-sm text-stone-500">Demo accounts are stored only in your browser.</p>
        <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); setUser({ name: f.name, email: f.email }); interact(mode); }}>
          {mode === 'register' && <input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Full name" required />}
          <input className="field" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="Email" required />
          <input className="field" type="password" defaultValue="demo-only" placeholder="Password" aria-label="Password (demo)" />
          <button className="btn w-full bg-orange-500 !py-3 text-white">{mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <button className="mt-4 text-sm text-orange-600" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'New here? Create an account' : 'Have an account? Sign in'}</button>
      </div>
    );
  }
  return (
    <div>
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold">Hi, {user.name.split(' ')[0]}</h1><p className="text-sm text-stone-500">{user.email}</p></div>
        <button onClick={() => setUser(null)} className="flex items-center gap-1.5 text-sm text-stone-500"><LuLogOut /> Sign out</button>
      </div>
      <h2 className="mt-8 font-semibold">Your orders</h2>
      {orders.length === 0 && <p className="mt-3 rounded-2xl border border-dashed border-stone-200 p-8 text-center text-sm text-stone-500">No orders yet — place one and it will appear here.</p>}
      <div className="mt-3 space-y-3">
        {orders.map((o) => (
          <div key={o.id} className="rounded-2xl border border-stone-100 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><b>{o.id}</b><StatusPill s={o.status} /></div>
            <p className="mt-1 text-sm text-stone-500">{new Date(o.date).toLocaleString()} · {o.items.length} item(s) · {m.f(orderTotal(o))}</p>
            <Timeline status={o.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

const FLOW = ['Pending payment', 'Processing', 'Dispatched', 'Delivered'];
function Timeline({ status }) {
  const idx = FLOW.indexOf(status);
  return (
    <ol className="mt-4 flex items-center gap-1">
      {FLOW.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col items-center gap-1 text-center text-[10px] sm:text-xs">
          <span className={cx('h-1.5 w-full rounded-full', i <= idx ? 'bg-orange-500' : 'bg-stone-200')} />
          <span className={i <= idx ? 'font-medium text-stone-800' : 'text-stone-400'}>{s}</span>
        </li>
      ))}
    </ol>
  );
}

function StatusPill({ s }) {
  const c = { 'Pending payment': 'bg-amber-100 text-amber-800', Processing: 'bg-sky-100 text-sky-800', Dispatched: 'bg-violet-100 text-violet-800', Delivered: 'bg-emerald-100 text-emerald-800', Cancelled: 'bg-stone-200 text-stone-600' }[s];
  return <span className={cx('rounded-full px-2.5 py-0.5 text-xs font-semibold', c)}>{s}</span>;
}

function Admin({ products, setProducts, orders, setOrders, interact }) {
  const [tab, setTab] = useState('orders');
  const { m, orderTotal } = useM();
  const [adding, setAdding] = useState(false);
  const revenue = orders.filter((o) => o.payment.status === 'Paid').reduce((a, o) => a + orderTotal(o), 0);
  const low = products.filter((p) => p.stock <= 3);
  const stockValue = products.reduce((a, p) => a + p.stock * p.price, 0);
  const upd = (id, patch) => setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-widest text-orange-600">Store admin</p><h1 className="font-display text-2xl font-bold">Dashboard</h1></div>
        <div className="flex rounded-xl border border-stone-200 bg-white p-1 text-sm">
          {['orders', 'products', 'inventory'].map((t) => <button key={t} onClick={() => setTab(t)} className={cx('rounded-lg px-3 py-1.5 font-medium capitalize', tab === t && 'bg-stone-900 text-white')}>{t}</button>)}
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[['Paid revenue', m.f(revenue)], ['Orders', orders.length], ['Low-stock items', low.length], ['Stock value', m.k(stockValue)]].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-stone-100 bg-white p-4"><p className="text-xs text-stone-500">{k}</p><p className="mt-1 font-display text-xl font-bold">{v}</p></div>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-stone-100 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="p-3">Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-stone-100">
                  <td className="p-3"><b>{o.id}</b><br /><span className="text-xs text-stone-500">{new Date(o.date).toLocaleDateString()}</span></td>
                  <td>{o.customer}<br /><span className="text-xs text-stone-500">{o.zone}</span></td>
                  <td className="font-medium">{m.f(orderTotal(o))}{o.market === 'INTL' && <span className="ml-1 text-[10px] text-sky-600">INTL</span>}</td>
                  <td><span className={cx('text-xs font-semibold', o.payment.status === 'Paid' ? 'text-emerald-600' : 'text-amber-600')}>{o.payment.method} · {o.payment.status}</span><br /><span className="font-mono text-xs text-stone-400">{o.payment.receipt}</span></td>
                  <td>
                    <select value={o.status} onChange={(e) => { setOrders((os) => os.map((x) => (x.id === o.id ? { ...x, status: e.target.value } : x))); interact('order_status'); }} className="rounded-lg border border-stone-200 px-2 py-1 text-sm" aria-label={`Status for ${o.id}`}>
                      {[...FLOW, 'Cancelled'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'products' && (
        <div className="mt-5">
          <button onClick={() => setAdding(true)} className="btn mb-3 bg-orange-500 text-white"><LuPlus /> Add product</button>
          <div className="overflow-x-auto rounded-2xl border border-stone-100 bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="p-3">Product</th><th>Base price (KES){m.intl && ' → USD'}</th><th>Stock</th><th>Visible</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t border-stone-100">
                    <td className="flex items-center gap-3 p-3"><Art product={p} className="h-10 w-10 rounded-lg" /><span><b>{p.name}</b><br /><span className="text-xs text-stone-500">{p.category}</span></span></td>
                    <td><input type="number" className="w-28 rounded-lg border border-stone-200 px-2 py-1" value={p.price} onChange={(e) => upd(p.id, { price: Math.max(0, +e.target.value) })} aria-label={`Price of ${p.name}`} />{m.intl && <span className="ml-2 text-xs text-stone-500">{m.k(p.price, { retail: true })}</span>}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button className="rounded border px-2" onClick={() => upd(p.id, { stock: Math.max(0, p.stock - 1) })} aria-label="Decrease stock">−</button>
                        <span className={cx('w-10 text-center font-semibold', p.stock <= 3 && 'text-red-600')}>{p.stock}</span>
                        <button className="rounded border px-2" onClick={() => { upd(p.id, { stock: p.stock + 1 }); interact('stock_adjust'); }} aria-label="Increase stock" data-testid={`stock-plus-${p.id}`}>+</button>
                      </div>
                    </td>
                    <td><input type="checkbox" className="h-4 w-4 accent-orange-500" checked={p.active} onChange={(e) => upd(p.id, { active: e.target.checked })} aria-label={`Show ${p.name}`} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'inventory' && (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-stone-100 bg-white p-5">
            <h2 className="flex items-center gap-2 font-semibold"><LuTriangleAlert className="text-amber-500" /> Reorder alerts</h2>
            <ul className="mt-3 divide-y text-sm">
              {low.map((p) => <li key={p.id} className="flex items-center justify-between py-2.5"><span>{p.name}</span><span className="flex items-center gap-2"><b className={p.stock === 0 ? 'text-red-600' : 'text-amber-600'}>{p.stock} left</b><button className="rounded-lg bg-orange-50 px-2 py-1 text-xs font-semibold text-orange-700" onClick={() => { upd(p.id, { stock: p.stock + 20 }); interact('restock'); }}>Restock +20</button></span></li>)}
              {low.length === 0 && <li className="py-3 text-stone-500">All products are above reorder level.</li>}
            </ul>
          </div>
          <div className="rounded-2xl border border-stone-100 bg-white p-5">
            <h2 className="font-semibold">Stock by category</h2>
            <ul className="mt-3 space-y-3 text-sm">
              {CATEGORIES.slice(1).map((c) => {
                const units = products.filter((p) => p.category === c).reduce((a, p) => a + p.stock, 0);
                const max = Math.max(...CATEGORIES.slice(1).map((x) => products.filter((p) => p.category === x).reduce((a, p) => a + p.stock, 0)), 1);
                return <li key={c}><div className="flex justify-between"><span>{c}</span><b>{units}</b></div><div className="mt-1 h-2 rounded-full bg-stone-100"><div className="h-2 rounded-full bg-orange-400" style={{ width: `${(units / max) * 100}%` }} /></div></li>;
              })}
            </ul>
          </div>
        </div>
      )}

      {adding && <AddProduct onClose={() => setAdding(false)} onSave={(p) => { setProducts((ps) => [p, ...ps]); setAdding(false); interact('add_product'); }} />}
    </div>
  );
}

function AddProduct({ onClose, onSave }) {
  const [f, setF] = useState({ name: '', category: 'Home', price: 2500, stock: 10, desc: '' });
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <form className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); onSave({ id: 'p' + Date.now(), ...f, price: +f.price, stock: +f.stock, icon: 'lamp', hue: Math.floor(Math.random() * 360), rating: 0, active: true }); }}>
        <h2 className="text-lg font-bold">New product</h2>
        <input required className="field" placeholder="Product name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <select className="field" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATEGORIES.slice(1).map((c) => <option key={c}>{c}</option>)}</select>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">Price (KES)<input type="number" min="1" className="field mt-1" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></label>
          <label className="text-sm">Stock<input type="number" min="0" className="field mt-1" value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value })} /></label>
        </div>
        <textarea className="field" placeholder="Description" value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} />
        <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="btn border">Cancel</button><button className="btn bg-orange-500 text-white">Save product</button></div>
      </form>
    </div>
  );
}

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Menu as MenuIcon, X, MapPin, Phone, Mail, Instagram, ChevronLeft, ChevronRight, ShoppingBag, Plus, Minus, Trash2, CalendarDays, Clock3, Users, MessageCircle } from 'lucide-react'
import { restaurant, type Dish } from './data/restaurant'
import { cleanPhone, formatMoney, getDishPrice, getValidMenu, hasValidCoordinates, localDateString, mapsDirectionsUrl, mapsEmbedUrl, safeHttpsUrl, useRestaurantCart, validCustomerPhone, validEmail, validWhatsAppNumber, whatsappUrl } from './lib/business'

const fadeUp = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: .75, ease: [0.22,1,0.36,1] } } }
const links = [{label:'Home',id:'home'},{label:'Our Story',id:'story'},{label:'Explore Menu',id:'menu'},{label:'Gallery',id:'gallery'},{label:'Location',id:'location'},{label:'Contact',id:'contact'}]

type CartState = ReturnType<typeof useRestaurantCart>

function useScrollReveal() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>([
      '.intro .section-kicker', '.intro-heading', '.story-visual', '.intro-foot',
      '.menu-head', '.menu-feature-photo', '.menu-content', '.interlude-content',
      '.gallery-heading', '.gallery-tile', '.gallery-foot', '.location-top',
      '.location-card', '.map-panel', '.contact-left', '.contact-right',
      '.reservation-heading', '.reservation-form', '.menu-page-hero-copy',
      '.menu-page-intro', '.menu-page-filter', '.full-dish', '.full-menu-empty',
      '.menu-page-bottom'
    ].join(','))
    if (!targets.length) return
    const revealImmediately = () => targets.forEach(target => target.classList.add('is-visible'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      revealImmediately()
      return
    }
    document.documentElement.classList.add('motion-ready')
    targets.forEach((target, index) => {
      target.dataset.scrollReveal = 'true'
      target.style.setProperty('--reveal-delay', `${(index % 4) * 65}ms`)
    })
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' })
    targets.forEach(target => observer.observe(target))
    return () => {
      observer.disconnect()
      document.documentElement.classList.remove('motion-ready')
    }
  }, [])
}

function SeoMetadata({ page = 'home' }: { page?: 'home' | 'menu' }) {
  useEffect(() => {
    const title = page === 'menu' ? `${restaurant.name} | Menu` : `${restaurant.name} — A place to gather`
    document.title = title
    const description = page === 'menu' ? `Explore the current menu at ${restaurant.name}.` : restaurant.description
    const setMeta = (selector: string, attribute: string, value: string) => {
      let element = document.head.querySelector(selector) as HTMLMetaElement | null
      if (!element) { element = document.createElement('meta'); document.head.appendChild(element) }
      element.setAttribute(attribute, value)
    }
    setMeta('meta[name="description"]', 'content', description)
    setMeta('meta[property="og:title"]', 'content', title)
    setMeta('meta[property="og:description"]', 'content', description)
    setMeta('meta[property="og:type"]', 'content', 'website')
    setMeta('meta[property="og:site_name"]', 'content', restaurant.name)
    setMeta('meta[property="og:image"]', 'content', restaurant.images.hero)
    setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image')
    setMeta('meta[name="twitter:title"]', 'content', title)
    setMeta('meta[name="twitter:description"]', 'content', description)
    setMeta('meta[name="twitter:image"]', 'content', restaurant.images.hero)
    if (safeHttpsUrl(restaurant.siteUrl)) {
      const canonicalUrl = `${safeHttpsUrl(restaurant.siteUrl)!.replace(/\/$/, '')}${page === 'menu' ? '/menu' : '/'}`
      let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical) }
      canonical.href = canonicalUrl
    }
    const hasRealBusinessData = Boolean(restaurant.address.trim() || validCustomerPhone(restaurant.phone) || hasValidCoordinates())
    const existing = document.getElementById('panthashala-restaurant-schema')
    if (existing) existing.remove()
    if (page === 'home' && hasRealBusinessData) {
      const schema: Record<string, unknown> = { '@context': 'https://schema.org', '@type': 'Restaurant', name: restaurant.name, description: restaurant.description }
      if (safeHttpsUrl(restaurant.siteUrl)) { schema.url = safeHttpsUrl(restaurant.siteUrl); schema.hasMenu = `${safeHttpsUrl(restaurant.siteUrl)!.replace(/\/$/, '')}/menu` }
      if (validCustomerPhone(restaurant.phone)) schema.telephone = restaurant.phone
      if (validEmail(restaurant.email)) schema.email = restaurant.email
      if (restaurant.address.trim()) schema.address = restaurant.address
      if (safeHttpsUrl(restaurant.logo)) schema.logo = safeHttpsUrl(restaurant.logo)
      if (hasValidCoordinates()) schema.geo = { '@type': 'GeoCoordinates', latitude: restaurant.latitude, longitude: restaurant.longitude }
      if (safeHttpsUrl(restaurant.instagramUrl)) schema.sameAs = [safeHttpsUrl(restaurant.instagramUrl)]
      const validHours = restaurant.openingHours.filter(hour => ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].includes(hour.day) && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(hour.opens) && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(hour.closes))
      if (validHours.length) schema.openingHoursSpecification = validHours.map(hour => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: hour.day, opens: hour.opens, closes: hour.closes }))
      const script = document.createElement('script'); script.id = 'panthashala-restaurant-schema'; script.type = 'application/ld+json'; script.textContent = JSON.stringify(schema); document.head.appendChild(script)
    }
  }, [page])
  return null
}

function CartButton({ cart, onClick }: { cart: CartState; onClick: () => void }) {
  return <button className="nav-cta cart-nav-button" onClick={onClick} aria-label={`Open cart, ${cart.count} items`}><ShoppingBag size={15}/> Cart {cart.count > 0 && <span className="cart-count">{cart.count}</span>}</button>
}

function CartDrawer({ cart, onClose }: { cart: CartState; onClose: () => void }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown) }
  }, [onClose])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [fulfilment, setFulfilment] = useState<'delivery' | 'pickup'>(restaurant.ordering.deliveryEnabled ? 'delivery' : 'pickup')
  const [address, setAddress] = useState('')
  const [instructions, setInstructions] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const total = cart.subtotal
  const availableItems = cart.lines.length
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setNotice('')
    if (!cart.lines.length) { setError('Your cart is empty. Add a priced menu item before continuing.'); return }
    if (!name.trim() || !validCustomerPhone(phone)) { setError('Enter your name and a valid contact number (7–15 digits, country code optional).'); return }
    if (fulfilment === 'delivery' && !address.trim()) { setError('Please enter the delivery address.'); return }
    if (!validWhatsAppNumber(restaurant.whatsappNumber)) { setError('Restaurant WhatsApp is not configured. Ask the owner to add the international WhatsApp number in src/data/restaurant.ts.'); return }
    const lines = cart.lines.map(line => `• ${line.dish.name} × ${line.quantity} — ${formatMoney((getDishPrice(line.dish) ?? 0) * line.quantity)} (each ${formatMoney(getDishPrice(line.dish) ?? 0)})`).join('\n')
    const message = [`New order enquiry — ${restaurant.name}`, '', `Customer: ${name.trim()}`, `Phone: ${cleanPhone(phone)}`, `Order type: ${fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}`, ...(fulfilment === 'delivery' ? [`Delivery address: ${address.trim()}`] : []), '', 'Order items:', lines, '', `Subtotal: ${formatMoney(total)}`, `Total: ${formatMoney(total)}`, ...(instructions.trim() ? ['', `Customer instructions: ${instructions.trim()}`] : []), '', 'Please confirm availability and the final order. This is an order request, not a confirmed order.'].join('\n')
    const url = whatsappUrl(message)
    if (!url) { setError('The configured WhatsApp number is invalid.'); return }
    window.open(url, '_blank', 'noopener,noreferrer')
    setNotice('WhatsApp should open in a new tab. Review the message and press Send there. Your order is not confirmed until the restaurant replies.')
  }

  return <div className="business-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <section className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <div className="business-panel-head"><div><span className="eyebrow">YOUR SELECTION</span><h2 id="cart-title">Your <em>cart.</em></h2></div><button className="business-close" onClick={onClose} aria-label="Close cart"><X/></button></div>
      {availableItems ? <div className="cart-lines">{cart.lines.map(line => <article className="cart-line" key={line.dishId}><div className="cart-line-copy"><b>{line.dish.name}</b><small>{formatMoney(getDishPrice(line.dish) ?? 0)} each</small><strong>{formatMoney((getDishPrice(line.dish) ?? 0) * line.quantity)}</strong></div><div className="quantity-control"><button type="button" onClick={() => cart.setQuantity(line.dishId, line.quantity - 1)} aria-label={`Decrease ${line.dish.name}`}><Minus size={14}/></button><span>{line.quantity}</span><button type="button" onClick={() => cart.setQuantity(line.dishId, line.quantity + 1)} aria-label={`Increase ${line.dish.name}`}><Plus size={14}/></button></div><button className="remove-line" type="button" onClick={() => cart.remove(line.dishId)} aria-label={`Remove ${line.dish.name}`}><Trash2 size={16}/></button></article>)}</div> : <div className="cart-empty"><ShoppingBag size={28}/><b>Your cart is waiting.</b><p>Add menu items with confirmed prices to start an order.</p></div>}
      <div className="cart-total"><span>Subtotal / total</span><b>{formatMoney(total)}</b></div>
      <form className="business-form cart-checkout" onSubmit={submit}>
        <h3>Order details</h3>
        <label>Customer name<input value={name} onChange={event => setName(event.target.value)} autoComplete="name" required maxLength={100}/></label>
        <label>Contact number<input value={phone} onChange={event => setPhone(event.target.value)} autoComplete="tel" type="tel" placeholder="Include country code if possible" required maxLength={24}/></label>
        <fieldset><legend>Delivery or pickup</legend><div className="choice-row">{restaurant.ordering.deliveryEnabled && <label><input type="radio" name="fulfilment" checked={fulfilment === 'delivery'} onChange={() => setFulfilment('delivery')}/> Delivery</label>}{restaurant.ordering.pickupEnabled && <label><input type="radio" name="fulfilment" checked={fulfilment === 'pickup'} onChange={() => setFulfilment('pickup')}/> Pickup</label>}</div></fieldset>
        {fulfilment === 'delivery' && restaurant.ordering.deliveryEnabled && <label>Delivery address<textarea value={address} onChange={event => setAddress(event.target.value)} rows={2} required maxLength={500}/></label>}
        <label>Optional instructions<textarea value={instructions} onChange={event => setInstructions(event.target.value)} rows={2} maxLength={500} placeholder="Anything the restaurant should know?"/></label>
        {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-notice" role="status">{notice}</p>}
        <button className="solid-link business-submit" type="submit" disabled={!cart.lines.length || !restaurant.ordering.deliveryEnabled && !restaurant.ordering.pickupEnabled}>Continue with WhatsApp <MessageCircle size={16}/></button>
        <p className="form-disclaimer">No payment or delivery fee is calculated here; the displayed total is the menu subtotal. Sending the WhatsApp message does not confirm an order; the restaurant must reply to confirm.</p>
      </form>
    </section>
  </div>
}

function AddToCart({ dish, cart }: { dish: Dish; cart: CartState }) {
  const price = getDishPrice(dish)
  if (price === null || dish.available === false) return <span className="dish-unavailable">{dish.available === false ? 'Currently unavailable' : 'Price to be confirmed'}</span>
  return <button className="add-to-cart" onClick={() => cart.add(dish)} aria-label={`Add ${dish.name} to cart`}><Plus size={14}/> Add · {formatMoney(price)}</button>
}

function ReservationForm() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [guests, setGuests] = useState('2')
  const [requests, setRequests] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setNotice('')
    if (!name.trim() || !validCustomerPhone(phone) || !date || !time || Number(guests) < 1 || Number(guests) > 30) { setError('Please complete all required fields with a valid phone number and guest count (1–30).'); return }
    if (date < localDateString()) { setError('Please choose today or a future date.'); return }
    const message = [`Table reservation request — ${restaurant.name}`, '', `Name: ${name.trim()}`, `Contact: ${cleanPhone(phone)}`, `Date: ${date}`, `Preferred time: ${time}`, `Guests: ${guests}`, ...(requests.trim() ? [`Special requests: ${requests.trim()}`] : []), '', 'Please confirm whether a table is available. This is a reservation request only; no table is booked until the restaurant confirms.'].join('\n')
    const url = whatsappUrl(message)
    if (!url) { setError('Restaurant WhatsApp is not configured. Ask the owner to add the international WhatsApp number in src/data/restaurant.ts.'); return }
    window.open(url, '_blank', 'noopener,noreferrer')
    setNotice('WhatsApp should open in a new tab. Review and send the request there. Your table is not reserved until the restaurant confirms.')
  }
  if (!restaurant.reservation.enabled) return null
  return <section className="reservation-section section-pad" id="reservations"><div className="reservation-heading"><div className="section-kicker"><span>06 — PLAN A VISIT</span><span className="kicker-line"/></div><p className="eyebrow">SAVE A PLACE AT THE TABLE</p><h2>A table for<br/><em>good times.</em></h2><p>Send a reservation enquiry and the restaurant will confirm availability with you.</p></div><form className="business-form reservation-form" onSubmit={submit}><div className="form-grid"><label>Your name<input value={name} onChange={event => setName(event.target.value)} autoComplete="name" required maxLength={100}/></label><label>Contact number<input value={phone} onChange={event => setPhone(event.target.value)} autoComplete="tel" type="tel" required maxLength={24}/></label><label><span><CalendarDays size={14}/> Preferred date</span><input type="date" value={date} min={localDateString()} onChange={event => setDate(event.target.value)} required/></label><label><span><Clock3 size={14}/> Preferred time</span><input type="time" value={time} onChange={event => setTime(event.target.value)} required/></label><label><span><Users size={14}/> Number of guests</span><input type="number" value={guests} min="1" max="30" onChange={event => setGuests(event.target.value)} required/></label><label className="form-span-two">Special requests (optional)<textarea value={requests} onChange={event => setRequests(event.target.value)} rows={2} maxLength={500}/></label></div>{error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-notice" role="status">{notice}</p>}<button className="solid-link business-submit" type="submit">Send reservation request <MessageCircle size={16}/></button><p className="form-disclaimer">This is an enquiry, not an automatic booking. Your reservation is confirmed only after the restaurant approves it.</p></form></section>
}

function ContactForm() {
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [message, setMessage] = useState(''); const [error, setError] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError('')
    const body = `Hello ${restaurant.name},\n\nFrom: ${name.trim()}\nReply email: ${email.trim()}\n\n${message.trim()}`
    const wa = whatsappUrl(body)
    if (wa) { window.open(wa, '_blank', 'noopener,noreferrer'); return }
    if (validEmail(restaurant.email)) { window.location.href = `mailto:${restaurant.email}?subject=${encodeURIComponent(`Website enquiry — ${restaurant.name}`)}&body=${encodeURIComponent(body)}`; return }
    setError('Contact is not configured yet. Add a valid WhatsApp number or email address in src/data/restaurant.ts.')
  }
  return <form className="business-form contact-form" onSubmit={submit}><h3>Send us a message</h3><label>Your name<input value={name} onChange={event => setName(event.target.value)} required maxLength={100}/></label><label>Your email<input type="email" value={email} onChange={event => setEmail(event.target.value)} required maxLength={160}/></label><label>Your message<textarea value={message} onChange={event => setMessage(event.target.value)} rows={3} required maxLength={1500}/></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="outline-link business-submit" type="submit">Prepare message <ArrowUpRight size={15}/></button><p className="form-disclaimer">This form opens WhatsApp or your email app; it does not submit to a website server.</p></form>
}

function HomePage() {
  useScrollReveal()
  const reduce = useReducedMotion()
  const cart = useRestaurantCart()
  const [cartOpen, setCartOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('home')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [category, setCategory] = useState('All')
  const [lightbox, setLightbox] = useState<number | null>(null)

  useEffect(() => {
    const onScroll = () => { setScrolled(window.scrollY > 36); const current = links.map(x => ({...x, top: document.getElementById(x.id)?.getBoundingClientRect().top ?? 9999})).filter(x => x.top < window.innerHeight * .45).sort((a,b) => b.top-a.top)[0]; if (current) setActive(current.id) }
    window.addEventListener('scroll', onScroll, {passive:true}); onScroll(); return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { setLightbox(null); setCartOpen(false) }; if (lightbox !== null && event.key === 'ArrowRight') setLightbox((lightbox + 1) % restaurant.images.gallery.length); if (lightbox !== null && event.key === 'ArrowLeft') setLightbox((lightbox - 1 + restaurant.images.gallery.length) % restaurant.images.gallery.length) }
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey)
  }, [lightbox])
  const scrollTo = (id: string) => { document.getElementById(id)?.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); setMobileOpen(false) }
  const categories = ['All', ...restaurant.categories]
  const dishes = getValidMenu().filter(d => category === 'All' || d.category === category)
  const tel = validCustomerPhone(restaurant.phone) ? `tel:${restaurant.phone.replace(/[^\d+]/g,'')}` : undefined
  const mail = validEmail(restaurant.email) ? `mailto:${restaurant.email}` : undefined
  const directions = mapsDirectionsUrl()
  const embed = mapsEmbedUrl()
  const whatsapp = validWhatsAppNumber(restaurant.whatsappNumber) ? `https://wa.me/${restaurant.whatsappNumber}` : undefined

  return <div className="site-shell"><SeoMetadata/>
    <header className={`nav ${scrolled ? 'nav-scrolled' : ''}`}>
      <button className="brand" onClick={() => scrollTo('home')} aria-label="Panthashala home">{restaurant.logo ? <img src={restaurant.logo} alt="Panthashala Restaurant logo"/> : <span className="brand-mark">P<span>•</span></span>}<span className="brand-type"><b>{restaurant.brandName}</b><small>{restaurant.descriptor}</small></span></button>
      <nav className="desktop-nav" aria-label="Main navigation">{links.map(link=><button key={link.id} className={active===link.id?'active':''} onClick={()=>scrollTo(link.id)}>{link.label}</button>)}</nav>
      <div className="nav-actions"><button className="nav-cta" onClick={()=>scrollTo('menu')}>Discover the menu <ArrowUpRight size={15}/></button><CartButton cart={cart} onClick={()=>setCartOpen(true)}/></div>
      <button className="mobile-toggle" aria-label={mobileOpen?'Close menu':'Open menu'} aria-expanded={mobileOpen} onClick={()=>setMobileOpen(!mobileOpen)}>{mobileOpen?<X/>:<MenuIcon/>}</button>
    </header>
    <AnimatePresence>{mobileOpen && <motion.div className="mobile-menu" initial={{opacity:0,y:-12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}}><div className="mobile-menu-links">{links.map(link=><button key={link.id} onClick={()=>scrollTo(link.id)}>{link.label}<ArrowUpRight size={18}/></button>)}<button onClick={()=>{setCartOpen(true);setMobileOpen(false)}}>Your cart ({cart.count}) <ShoppingBag size={18}/></button></div><span className="mobile-menu-note">A table, a story, a little time well spent.</span></motion.div>}</AnimatePresence>
    <main>
      <section className="hero" id="home"><div className="hero-image" style={{backgroundImage:`url(${restaurant.images.hero})`}}/><div className="hero-shade"/><div className="hero-topline"><span>GOOD FOOD · GOOD COMPANY</span><span className="hero-index">EST. <i>—</i> A PLACE TO GATHER</span></div><motion.div className="hero-copy" initial="hidden" animate="show" variants={fadeUp}><p className="eyebrow light">WELCOME TO PANTHASHALA</p><h1>Come for the<br/><em>flavour.</em> Stay for<br/>the feeling.</h1><div className="hero-bottom"><div><p>A warm welcome. A memorable meal.<br/>Your next favourite place to gather.</p><a className="hero-menu-link" href="/menu">Explore the menu <ArrowUpRight size={16}/></a></div><button className="round-link" onClick={()=>scrollTo('menu')} aria-label="Scroll to menu showcase"><ArrowDown/></button></div></motion.div><div className="hero-stamp"><span>THE ART OF</span><b>HOSPITALITY</b><i>✳</i></div><div className="hero-caption"><span>01 / THE EXPERIENCE</span><span>SCROLL TO DISCOVER ↓</span></div></section>
      <section className="intro section-pad" id="story"><div className="section-kicker"><span>01 — OUR STORY</span><span className="kicker-line"/></div><div className="intro-grid"><div className="intro-heading"><p className="eyebrow">A PLACE WITH A POINT OF VIEW</p><h2>Gather around<br/>something <em>good.</em></h2><p className="intro-copy">The best moments rarely need a reason. Just good food, familiar faces and a place that makes you feel at home.</p><button className="text-link" onClick={()=>scrollTo('location')}>Find your way here <ArrowUpRight size={17}/></button></div><div className="story-visual"><div className="story-photo" style={{backgroundImage:`url(${restaurant.images.story})`}}/><div className="story-orbit">MADE FOR SHARED MOMENTS · MADE FOR SHARED MOMENTS ·</div><div className="story-note"><span>THE PANTHASHALA FEELING</span><b>Stay a little<br/><em>longer.</em></b></div></div></div><div className="intro-foot"><span>HOSPITALITY, WITH HEART.</span><span>FOOD IS BETTER WHEN IT BRINGS US TOGETHER.</span></div></section>
      <section className="menu-section section-pad" id="menu"><div className="menu-head"><div><div className="section-kicker light-kicker"><span>02 — THE MENU</span><span className="kicker-line"/></div><p className="eyebrow light">MADE TO BE DISCOVERED</p><h2>A little bit of<br/><em>delicious.</em></h2></div><div className="menu-aside"><span className="menu-aside-mark">✳</span><p>Explore the menu<br/>at your own pace.</p><a className="outline-link" href="/menu">Explore full menu <ArrowUpRight size={16}/></a></div></div><div className="menu-display"><div className="menu-feature-photo" style={{backgroundImage:`url(${restaurant.images.detail})`}}><span className="photo-vertical">A FEAST FOR THE SENSES</span><span className="photo-number">02 <i>/</i> 06</span></div><div className="menu-content"><div className="menu-content-top"><span>THE COLLECTION</span><span>{getValidMenu().length.toString().padStart(2,'0')} DISHES</span></div><div className="category-row" role="tablist" aria-label="Menu categories">{categories.map(item=><button role="tab" aria-selected={category===item} className={category===item?'selected':''} key={item} onClick={()=>setCategory(item)}>{item}</button>)}</div><AnimatePresence mode="wait"><motion.div className="dish-list" key={category} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.25}}>{dishes.length ? dishes.map((dish,index)=><article className="dish" key={dish.id || `${dish.name}-${index}`}><div className="dish-thumb" style={dish.image ? {backgroundImage:`url(${dish.image})`} : undefined}/><div className="dish-info"><div className="dish-title">{dish.name}{dish.tag&&<span>{dish.tag}</span>}</div>{dish.description&&<p>{dish.description}</p>}</div>{dish.price !== undefined && Number.isFinite(dish.price) && dish.price >= 0 && <b className="dish-price">{formatMoney(dish.price)}</b>}<AddToCart dish={dish} cart={cart}/></article>) : <div className="menu-empty"><span className="empty-flower">✳</span><h3>The menu, coming into focus.</h3><p>Our current menu and prices will appear here once added. We don't make up dishes or prices.</p><span className="empty-caption">REAL FOOD. REAL DETAILS.</span></div>}</motion.div></AnimatePresence><div className="menu-bottom"><span>FRESHLY PREPARED · THOUGHTFULLY SERVED</span><a className="menu-full-link" href="/menu">EXPLORE FULL MENU <ArrowUpRight size={14}/></a></div></div></div></section>
      <section className="interlude"><div className="interlude-image" style={{backgroundImage:`url(${restaurant.images.gallery[1]})`}}/><div className="interlude-overlay"/><div className="interlude-content"><span>THE SPACE BETWEEN BITES</span><h2>Make room<br/>for <em>moments.</em></h2><p>Because the atmosphere is part of the meal.</p><button className="round-link pale" onClick={()=>scrollTo('gallery')} aria-label="View gallery"><ArrowDown/></button></div><div className="interlude-side">PANTHASHALA — A PLACE TO PAUSE</div></section>
      <section className="gallery-section section-pad" id="gallery"><div className="gallery-heading"><div><div className="section-kicker"><span>03 — THE GALLERY</span><span className="kicker-line"/></div><h2>Seen, savoured<br/>& <em>remembered.</em></h2></div><p>A visual taste of the experience.<br/><span>Tap any frame to take a closer look.</span></p></div><div className="gallery-grid">{restaurant.images.gallery.map((src,index)=><button key={src+index} className={`gallery-tile tile-${index+1}`} onClick={()=>setLightbox(index)} aria-label={`Open gallery image ${index+1}`}><img src={src} alt={`Representative restaurant and food photography, gallery frame ${index+1}`} loading="lazy" decoding="async"/><span className="tile-overlay"><span>VIEW FRAME 0{index+1}</span><ArrowUpRight/></span></button>)}</div><div className="gallery-foot"><span>VISUAL NOTES FROM THE TABLE</span><span>01 — 06</span></div></section>
      <section className="location-section section-pad" id="location"><div className="location-top"><div className="section-kicker light-kicker"><span>04 — FIND US</span><span className="kicker-line"/></div><p className="eyebrow light">YOUR NEXT STOP</p><h2>Good things<br/>are <em>closer.</em></h2></div><div className="location-layout"><div className="location-card"><span className="location-icon"><MapPin/></span><span className="small-label">COME ON IN</span><h3>{restaurant.name}</h3><p>{restaurant.address || 'The verified restaurant address will appear here once supplied.'}</p><div className="location-actions">{directions&&<a href={directions} target="_blank" rel="noopener noreferrer" className="solid-link">Get directions <ArrowUpRight size={16}/></a>}{tel&&<a href={tel} className="outline-link">Call restaurant <Phone size={15}/></a>}</div><span className="location-coordinate">PANTHASHALA · FIND YOUR WAY</span></div>{embed ? <div className="map-panel map-panel-live"><iframe title={`${restaurant.name} map`} src={embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen/><div className="map-bottom"><span>LOCATION / DIRECTIONS</span>{directions&&<a href={directions} target="_blank" rel="noopener noreferrer">OPEN MAP <ArrowUpRight size={14}/></a>}</div></div> : <div className="map-panel"><div className="map-grid"/><div className="map-location-empty"><MapPin size={30}/><b>LOCATION TO BE ADDED</b><span>Verified address or coordinates required</span></div><div className="map-bottom"><span>LOCATION / DIRECTIONS</span><span>AWAITING OWNER DETAILS</span></div></div>}</div></section>
      <section className="contact-section section-pad" id="contact"><div className="contact-left"><div className="section-kicker"><span>05 — SAY HELLO</span><span className="kicker-line"/></div><p className="eyebrow">WE'D LOVE TO WELCOME YOU</p><h2>Let's make<br/>it a <em>good day.</em></h2><div className="contact-flower">✳</div></div><div className="contact-right"><p className="contact-intro">A question, a quick hello, or just finding your way to us — we're right here.</p><a className="reservation-jump" href="#reservations">Make a reservation enquiry <ArrowUpRight size={14}/></a><div className="contact-detail"><span><Phone size={18}/></span><div><small>GIVE US A CALL</small>{tel?<a href={tel}>{restaurant.phone}</a>:<b>Phone number to be supplied</b>}</div>{tel&&<a href={tel} aria-label="Call restaurant"><ArrowUpRight/></a>}</div><div className="contact-detail"><span><Mail size={18}/></span><div><small>DROP A NOTE</small>{mail?<a href={mail}>{restaurant.email}</a>:<b>Email not listed</b>}</div>{mail&&<a href={mail} aria-label="Email restaurant"><ArrowUpRight/></a>}</div><div className="contact-detail"><span><MapPin size={18}/></span><div><small>COME FIND US</small>{directions?<a href={directions} target="_blank" rel="noopener noreferrer">{restaurant.address || 'Open restaurant location'}</a>:<b>{restaurant.address || 'Restaurant address to be supplied'}</b>}</div>{directions&&<a href={directions} target="_blank" rel="noopener noreferrer" aria-label="Directions"><ArrowUpRight/></a>}</div><div className="contact-social"><span>FOLLOW THE GOOD TIMES</span>{safeHttpsUrl(restaurant.instagramUrl) ? <a href={safeHttpsUrl(restaurant.instagramUrl)!} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={19}/></a> : <span className="social-unconfigured">Instagram link to be supplied</span>}</div>{whatsapp&&<a className="contact-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/> Chat on WhatsApp</a>}<ContactForm/></div></section>
      <ReservationForm/>
    </main>
    <footer className="footer"><button className="footer-brand" onClick={()=>scrollTo('home')}><span className="brand-mark">P<span>•</span></span><span><b>{restaurant.brandName}</b><small>{restaurant.descriptor}</small></span></button><span className="footer-note">GOOD FOOD. GOOD COMPANY. GOOD TO BE HERE.</span><button className="back-top" onClick={()=>scrollTo('home')}>BACK TO TOP ↑</button><span className="copyright">© {new Date().getFullYear()} {restaurant.name.toUpperCase()}</span></footer>
    <AnimatePresence>{lightbox!==null&&<motion.div className="lightbox" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setLightbox(null)}><button className="lightbox-close" onClick={()=>setLightbox(null)} aria-label="Close image"><X/></button><button className="lightbox-arrow left" onClick={event=>{event.stopPropagation();setLightbox((lightbox-1+restaurant.images.gallery.length)%restaurant.images.gallery.length)}} aria-label="Previous image"><ChevronLeft/></button><motion.img key={lightbox} initial={{opacity:0,scale:.97}} animate={{opacity:1,scale:1}} src={restaurant.images.gallery[lightbox]} alt={`Expanded representative gallery photograph ${lightbox+1}`} onClick={event=>event.stopPropagation()}/><button className="lightbox-arrow right" onClick={event=>{event.stopPropagation();setLightbox((lightbox+1)%restaurant.images.gallery.length)}} aria-label="Next image"><ChevronRight/></button><span className="lightbox-count">{String(lightbox+1).padStart(2,'0')} / 06</span></motion.div>}</AnimatePresence>
    {cartOpen&&<CartDrawer cart={cart} onClose={()=>setCartOpen(false)}/>}
  </div>
}

function MenuPage() {
  useScrollReveal()
  const cart = useRestaurantCart()
  const [cartOpen, setCartOpen] = useState(false)
  const [category, setCategory] = useState('All')
  const [mobileNav, setMobileNav] = useState(false)
  const categories = ['All', ...restaurant.categories]
  const dishes = getValidMenu().filter(dish => category === 'All' || dish.category === category)
  const navItems = [{label:'Home',href:'/'},{label:'Our Story',href:'/#story'},{label:'Explore Menu',href:'/menu'},{label:'Gallery',href:'/#gallery'},{label:'Location',href:'/#location'},{label:'Contact',href:'/#contact'}]
  return <div className="site-shell menu-page"><SeoMetadata page="menu"/>
    <header className="nav nav-scrolled menu-page-nav"><a className="brand" href="/" aria-label="Panthashala home">{restaurant.logo ? <img src={restaurant.logo} alt="Panthashala Restaurant logo"/> : <span className="brand-mark">P<span>•</span></span>}<span className="brand-type"><b>{restaurant.brandName}</b><small>{restaurant.descriptor}</small></span></a><nav className="desktop-nav" aria-label="Main navigation">{navItems.map(item=><a key={item.label} className={item.label==='Explore Menu'?'active':''} href={item.href}>{item.label}</a>)}</nav><div className="nav-actions"><a className="nav-cta" href="/#location">Find us <ArrowUpRight size={15}/></a><CartButton cart={cart} onClick={()=>setCartOpen(true)}/></div><button className="mobile-toggle" aria-label="Toggle navigation" aria-expanded={mobileNav} onClick={()=>setMobileNav(!mobileNav)}>{mobileNav?<X/>:<MenuIcon/>}</button></header>
    <AnimatePresence>{mobileNav&&<motion.div className="mobile-menu" initial={{opacity:0,y:-12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}}><div className="mobile-menu-links">{navItems.map(item=><a key={item.label} href={item.href}>{item.label}<ArrowUpRight size={18}/></a>)}<button onClick={()=>{setCartOpen(true);setMobileNav(false)}}>Your cart ({cart.count}) <ShoppingBag size={18}/></button></div></motion.div>}</AnimatePresence>
    <main><section className="menu-page-hero"><div className="menu-page-hero-image" style={{backgroundImage:`url(${restaurant.images.detail})`}}/><div className="menu-page-hero-shade"/><div className="menu-page-hero-copy"><span className="eyebrow light">PANTHASHALA RESTAURANT · THE MENU</span><h1>A menu made<br/>for <em>moments.</em></h1><p>Take your time. Find something lovely.</p><span className="menu-page-index">THE FULL COLLECTION <i>✳</i></span></div></section>
      <section className="menu-page-body section-pad"><div className="menu-page-intro"><div><div className="section-kicker"><span>01 — EXPLORE THE MENU</span><span className="kicker-line"/></div><h2>Find your<br/><em>favourite.</em></h2></div><p>{getValidMenu().length ? 'Browse the restaurant’s current menu, filter by category and add priced dishes to your order.' : 'Browse by category and discover the dishes waiting at Panthashala. The current menu will appear here once supplied by the restaurant.'}</p></div><div className="menu-page-filter" role="tablist" aria-label="Filter menu by category">{categories.map(item=><button role="tab" aria-selected={category===item} className={category===item?'selected':''} key={item} onClick={()=>setCategory(item)}>{item}</button>)}</div>
        {dishes.length ? <div className="full-menu-list"><AnimatePresence mode="wait"><motion.div className="full-menu-grid" key={category} initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}>{dishes.map((dish,index)=><article className={`full-dish full-dish-${index%3}`} key={dish.id || dish.name}><div className="full-dish-image">{dish.image&&<img src={dish.image} alt={dish.name} loading="lazy" decoding="async"/>}{dish.tag&&<span>{dish.tag}</span>}</div><div className="full-dish-meta"><div><h3>{dish.name}</h3>{dish.description&&<p>{dish.description}</p>}</div>{dish.price!==undefined&&Number.isFinite(dish.price)&&dish.price>=0&&<b>{formatMoney(dish.price)}</b>}</div><small className="full-dish-category">{dish.category}</small><AddToCart dish={dish} cart={cart}/></article>)}</motion.div></AnimatePresence></div> : <div className="full-menu-empty"><div className="empty-image" style={{backgroundImage:`url(${restaurant.images.hero})`}}><span>✳</span></div><div className="empty-copy"><span className="eyebrow">A NOTE FROM THE KITCHEN</span><h3>The good things<br/>are worth <em>getting right.</em></h3><p>The current restaurant menu has not been added to the project yet. Once supplied, every category, dish, description and actual price will be presented here — with no invented menu details.</p><a href="/#contact" className="solid-link">Contact the restaurant <ArrowUpRight size={16}/></a></div></div>}
        <div className="menu-page-bottom"><span>MADE FOR SHARING · SERVED WITH CARE</span><a href="/">BACK TO THE EXPERIENCE <ArrowUpRight size={14}/></a></div>
      </section></main>
    <footer className="footer"><a className="footer-brand" href="/"><span className="brand-mark">P<span>•</span></span><span><b>{restaurant.brandName}</b><small>{restaurant.descriptor}</small></span></a><span className="footer-note">GOOD FOOD. GOOD COMPANY. GOOD TO BE HERE.</span><a className="back-top" href="/">BACK TO HOME ↑</a><span className="copyright">© {new Date().getFullYear()} {restaurant.name.toUpperCase()}</span></footer>
    {cartOpen&&<CartDrawer cart={cart} onClose={()=>setCartOpen(false)}/>}
  </div>
}

function App() { return window.location.pathname.replace(/\/$/, '') === '/menu' ? <MenuPage/> : <HomePage/> }
export default App

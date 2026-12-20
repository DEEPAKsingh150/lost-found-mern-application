import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Home.css';

const categories = [
  { name: 'Electronics', icon: '⌘', tone: 'lavender' },
  { name: 'Documents', icon: '▤', tone: 'blue' },
  { name: 'Accessories', icon: '✦', tone: 'peach' },
  { name: 'Clothing', icon: '♧', tone: 'mint' },
  { name: 'Keys', icon: '⚿', tone: 'yellow' },
  { name: 'Bags', icon: '▱', tone: 'pink' },
];

const Home = ({ user }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filters, setFilters] = useState({ search: '', status: '', category: '' });

  useEffect(() => {
    let active = true;
    axios.get('/api/items')
      .then(({ data }) => { if (active) setItems(Array.isArray(data) ? data : []); })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredItems = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return items.filter((item) => {
      const searchable = `${item.title || ''} ${item.description || ''} ${item.location || ''}`.toLowerCase();
      return (!query || searchable.includes(query))
        && (!filters.status || item.status === filters.status)
        && (!filters.category || item.category === filters.category);
    });
  }, [items, filters]);

  const chooseCategory = (category) => {
    setFilters((current) => ({ ...current, category: current.category === category ? '' : category }));
    document.getElementById('recent-items')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="home-page" id="top">
      <section className="home-hero">
        <div className="home-hero-inner">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> A little help goes a long way</span>
            <h1>Lost something?<br /><em>Let’s find its way home.</em></h1>
            <p>One community, looking out for each other. Search recent reports or share something you’ve found.</p>
            <div className="hero-actions">
              <a className="hero-primary" href="#recent-items">Explore items <span>↘</span></a>
              <Link className="hero-secondary" to={user ? '/add-item' : '/login'}>＋ Report an item</Link>
            </div>
            <div className="hero-note"><span className="avatar-stack"><i>J</i><i>M</i><i>A</i></span><span>Small acts bring people together.</span></div>
          </div>
          <div className="hero-art" aria-label="A community lost and found board">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <div className="art-sun" />
            <div className="art-board">
              <div className="board-pin" />
              <div className="board-label">COMMUNITY NOTICE</div>
              <div className="board-title">Found<br />together.</div>
              <div className="board-line" />
              <div className="board-foot"><span>LOST · FOUND · RETURNED</span><span>✳</span></div>
            </div>
            <div className="float-card float-key"><span>⚿</span><small>KEYS</small></div>
            <div className="float-card float-note"><span>✓</span><small>BACK HOME</small></div>
            <div className="art-caption">Good things find their way back.</div>
          </div>
        </div>
        <div className="hero-bottom"><span>THE NEIGHBORHOOD BOARD</span><span>LOOKING OUT FOR WHAT MATTERS <b>✳</b></span></div>
      </section>

      <section className="home-content">
        <div className="home-container">
          <div className="welcome-strip"><div><span className="section-kicker">A COMMUNITY THAT CARES</span><h2>Every little thing matters.</h2><p>From keys to keepsakes, someone nearby might have just what you’re looking for.</p></div><div className="welcome-mark">↗</div></div>

          <div className="section-heading category-heading"><div><span className="section-kicker">BROWSE THE BOARD</span><h2>What are you looking for?</h2></div><button className="text-button" onClick={() => setFilters((current) => ({ ...current, category: '' }))}>All categories <span>→</span></button></div>
          <div className="category-grid">
            {categories.map((category) => <button key={category.name} onClick={() => chooseCategory(category.name)} className={`category-tile tone-${category.tone} ${filters.category === category.name ? 'category-active' : ''}`}><span className="category-icon">{category.icon}</span><span>{category.name}</span><span className="category-arrow">↗</span></button>)}
          </div>

          <section className="listing-section" id="recent-items">
            <div className="section-heading listing-heading"><div><span className="section-kicker">FRESH FROM THE COMMUNITY</span><h2>Recently posted</h2></div><span className="listing-count">{loading ? 'Loading…' : `${filteredItems.length} ${filteredItems.length === 1 ? 'listing' : 'listings'}`}</span></div>
            <div className="listing-toolbar">
              <label className="search-box"><span aria-hidden="true">⌕</span><input aria-label="Search listings" value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} placeholder="Search an item, place or detail…" /></label>
              <select aria-label="Filter by status" value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}><option value="">Lost & found</option><option value="lost">Lost items</option><option value="found">Found items</option></select>
              {user && <Link className="listing-add" to="/add-item">＋ Post an item</Link>}
            </div>

            {loading ? <div className="listing-message"><span className="loading-dot" />Finding recent reports…</div> : loadError ? <div className="listing-message listing-error"><strong>We couldn’t load the board.</strong><span>Check that the backend is running, then refresh this page.</span></div> : filteredItems.length === 0 ? <div className="listing-message"><span className="empty-icon">⌕</span><strong>{items.length ? 'No matches just yet.' : 'The board is waiting for its first post.'}</strong><span>{items.length ? 'Try another search or category.' : 'Share a lost or found item to help your community get started.'}</span>{user && <Link to="/add-item" className="listing-add empty-add">＋ Post an item</Link>}</div> : <div className="listing-grid">
              {filteredItems.map((item) => <Link to={`/item/${item._id}`} key={item._id} className="listing-card">
                <div className={`listing-image ${item.imageUrl ? 'has-image' : `category-art art-${(item.category || 'others').toLowerCase()}`}`}>
                  {item.imageUrl ? <img src={item.imageUrl} alt={item.title} onError={(event) => { event.currentTarget.style.display = 'none'; }} /> : <><span className="listing-art-shape">{(categories.find((category) => category.name === item.category) || { icon: '✳' }).icon}</span><span className="listing-art-category">{item.category || 'Item'}</span></>}
                  <span className={`listing-status status-${item.status}`}>{item.status === 'lost' ? '● Lost' : '● Found'}</span>
                </div>
                <div className="listing-card-body"><div className="listing-card-top"><span>{item.category || 'Other'}</span><span>{item.date ? new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''}</span></div><h3>{item.title}</h3><p>{item.description || 'More details available in this listing.'}</p><div className="listing-location"><span>⌖</span> {item.location || 'Location not listed'}<span className="listing-link-arrow">↗</span></div></div>
              </Link>)}
            </div>}
          </section>

          <section className="community-cta"><div className="cta-star">✳</div><div><span className="section-kicker">BE SOMEONE’S GOOD NEWS</span><h2>Found something? Make someone’s day.</h2><p>A quick post could help a neighbor get back something they thought was gone for good.</p></div><Link to={user ? '/add-item' : '/register'} className="cta-button">Share a found item <span>↗</span></Link></section>
        </div>
      </section>
      <footer className="home-footer"><span>LOST & FOUND <b>✳</b></span><span>Made for neighbors, by neighbors.</span><a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Back to top ↑</a></footer>
    </main>
  );
};

export default Home;

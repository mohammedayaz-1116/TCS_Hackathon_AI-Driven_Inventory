import React, { useEffect, useMemo, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';
import { Activity, Boxes, Users, AlertTriangle, Sparkles, Search, CheckCircle2, XCircle, RefreshCw, TrendingUp, Package, MapPin } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

export default function App() {
  const [dashboard, setDashboard] = useState(null);
  const [items, setItems] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [region, setRegion] = useState('All');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activePage, setActivePage] = useState("Overview");

  async function load() {
    setLoading(true); setError('');
    try {
      const [d, r, c] = await Promise.all([
        fetch(`${API}/api/dashboard`).then(x => { if (!x.ok) throw new Error('Dashboard API failed'); return x.json(); }),
        fetch(`${API}/api/recommendations`).then(x => x.json()),
        fetch(`${API}/api/campaigns`).then(x => x.json())
      ]);
      setDashboard(d); setItems(r); setCampaigns(c);
    } catch (e) { setError(`${e.message}. Start the FastAPI backend and check VITE_API_URL.`); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function decide(item, status) {
    try {
      const res = await fetch(`${API}/api/campaigns/${item.id}/decision`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, note: 'Reviewed in SmartRetail AI dashboard' })
      });
      if (!res.ok) throw new Error('Could not save decision');
      await load();
    } catch (e) { alert(e.message); }
  }

  const [showForm, setShowForm] = useState(false);
const [editingProduct, setEditingProduct] = useState(null);

const [formData, setFormData] = useState({
  name: "",
  category: "Electronics",
  price: 1000,
  cost: 500,
  stock: 50,
  demand: 50,
  affinity: 50,
  margin: 50,
  region: "Hyderabad"
});



const API = "http://localhost:8000";

const saveProduct = async () => {
  try {
    const url = editingProduct
      ? `${API}/api/products/${editingProduct.id}`
      : `${API}/api/products`;

    const method = editingProduct ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        price: Number(formData.price),
        cost: Number(formData.cost),
        stock: Number(formData.stock),
        demand: Number(formData.demand),
        affinity: Number(formData.affinity),
        margin: Number(formData.margin)
      })
    });

    if (!response.ok) throw new Error("Unable to save product");

    setShowForm(false);
    setEditingProduct(null);
    await load();
    alert("Product saved successfully!");
  } catch (error) {
    alert(error.message);
  }
};

const deleteProduct = async (id) => {
  if (!window.confirm("Are you sure you want to delete this product?")) return;

  try {
    const response = await fetch(`${API}/api/products/${id}`, {
      method: "DELETE"
    });

    if (!response.ok) throw new Error("Unable to delete product");

    await load();
    alert("Product deleted successfully!");
  } catch (error) {
    alert(error.message);
  }
};

const editProduct = (product) => {
  setEditingProduct(product);
  setFormData({
    name: product.name,
    category: product.category,
    price: product.price,
    cost: product.cost,
    stock: product.stock,
    demand: product.demand,
    affinity: product.affinity,
    margin: product.margin,
    region: product.region
  });
  setShowForm(true);
};


  const filtered = useMemo(() => items.filter(p =>
    (region === 'All' || p.region === region) &&
    `${p.name} ${p.category} ${p.region}`.toLowerCase().includes(query.toLowerCase())
  ), [items, region, query]);

  const chartData = items.map(p => ({ name: p.name.split(' ')[0], demand: p.demand, stock: p.stock }));
  const approved = campaigns.filter(c => c.status === 'Approved').length;

  if (loading && !dashboard) return <div className="loading">Loading SmartRetail AI…</div>;

  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Sparkles size={21}/></div><div><b>SmartRetail</b><small>AI PLANNER</small></div></div>
      {["Overview", "Promotions", "Inventory", "Customers"].map((page) => (
  <button
    key={page}
    className={activePage === page ? "nav active" : "nav"}
    onClick={() => setActivePage(page)}
  >
    {page}
  </button>
))}
      <div className="side-bottom"><span className="live-dot"/> AI Engine Online<small>Retail decision support</small></div>
    </aside>

    <main className="main">
      <header className="topbar"><div><div className="eyebrow">RETAIL INTELLIGENCE / OVERVIEW</div><h1>Promotion & Inventory Planner</h1><p>Make smarter campaigns with customer demand, stock and margin signals.</p></div><button className="refresh" onClick={load}><RefreshCw size={16}/> Refresh data</button></header>
      {error && <div className="error">{error}</div>}

      <section className="stats">
        <Stat icon={<TrendingUp/>} label="Baseline sales value" value={money(dashboard?.revenue)} sub="Sample demand × price" />
        <Stat icon={<Package/>} label="Products tracked" value={dashboard?.product_count ?? 0} sub="Across retail categories" />
        <Stat icon={<Users/>} label="Customer segments" value={dashboard?.customer_segments ?? 0} sub="Behavior-based groups" />
        <Stat icon={<AlertTriangle/>} label="Low-stock alerts" value={dashboard?.low_stock ?? 0} sub="Replenishment attention" warning />
      </section>

      <section className="content-grid">
        <div className="panel chart-panel"><div className="panel-head"><div><h2>Demand vs available stock</h2><p>Compare demand signal with current inventory</p></div><span className="pill">LIVE DATA</span></div>
          <div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="demandFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5b68e8" stopOpacity={0.25}/><stop offset="100%" stopColor="#5b68e8" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/><XAxis dataKey="name" tickLine={false} axisLine={false}/><YAxis tickLine={false} axisLine={false}/><Tooltip/><Area type="monotone" dataKey="stock" stroke="#13a88a" fill="#13a88a" fillOpacity={0.08}/><Area type="monotone" dataKey="demand" stroke="#5b68e8" fill="url(#demandFill)"/></AreaChart></ResponsiveContainer></div>
          <div className="legend"><span><i className="purple"/> Demand index</span><span><i className="teal"/> Available stock</span></div>
        </div>
        <div className="panel insight-panel"><div className="panel-head"><div><h2><Sparkles size={17}/> AI campaign outlook</h2><p>Computed from current sample data</p></div></div>
          <div className="insight-number">{dashboard?.campaign_opportunities ?? 0}<small>promotion opportunities</small></div>
          <div className="insight-row"><span>Estimated campaign revenue</span><b>{money(dashboard?.estimated_campaign_revenue)}</b></div>
          <div className="insight-row"><span>Estimated campaign profit</span><b className="green">{money(dashboard?.estimated_campaign_profit)}</b></div>
          <div className="insight-row"><span>Campaigns approved</span><b>{approved}</b></div>
          <div className="hint">Recommendations include an inventory safety gate to avoid promoting critically low-stock items.</div>
        </div>
      </section>

      <section className="panel recommendations">
        <div className="panel-head table-head"><div><h2>Promotion recommendations</h2><p>Ranked opportunities with explainable decisions</p></div>
          <div className="filters"><div className="search"><Search size={15}/><input placeholder="Search products…" value={query} onChange={e=>setQuery(e.target.value)}/></div>
          <select value={region} onChange={e=>setRegion(e.target.value)}><option>All</option>{[...new Set(items.map(p=>p.region))].map(r=><option key={r}>{r}</option>)}</select></div>
        </div>
        <div className="table-wrap">
<button
  onClick={() => {
    setEditingProduct(null);

    setFormData({
      name: "",
      category: "Electronics",
      price: 1000,
      cost: 500,
      stock: 50,
      demand: 50,
      affinity: 50,
      margin: 50,
      region: "Hyderabad"
    });

    setShowForm(true);
  }}
>
  + Add Product
</button>
<table><thead><tr><th>PRODUCT</th><th>LOCATION</th><th>STOCK</th><th>AI SCORE</th><th>OFFER</th><th>RECOMMENDATION</th><th>ACTION</th></tr></thead>
          <tbody>{filtered.map(p=><tr key={p.id}><td><b>{p.name}</b><small>{p.category}</small></td><td><MapPin size={13}/> {p.region}</td><td><b>{p.stock}</b><small className={p.stock_risk==='High'?'red':''}>{p.stock_risk} risk</small></td><td><div className="score"><span>{p.score}</span><div><i style={{width:`${p.score}%`}}/></div></div></td><td><b className="discount">{p.discount ? `${p.discount}% OFF` : '—'}</b></td><td><span className={`status ${p.discount ? 'recommended' : 'blocked'}`}>{p.recommendation}</span><small className="reason">{p.reason}</small></td><td>{p.discount ? <div className="actions"><button title="Approve campaign" className="approve" onClick={()=>decide(p,'Approved')}><CheckCircle2 size={16}/></button><button title="Reject campaign" className="reject" onClick={()=>decide(p,'Rejected')}><XCircle size={16}/></button></div> : <span className="muted">Review stock</span>}</td><td>
  <button onClick={() => editProduct(p)}>
    Edit
  </button>

  <button onClick={() => deleteProduct(p.id)}>
    Delete
  </button>
</td></tr>)}</tbody>
        </table>{filtered.length===0 && <div className="empty">No products match your search.</div>}</div>
      </section>
      <footer>SmartRetail AI · Decision-support prototype · Sample data for demonstration</footer>
    </main>
  </div>;
}

function Stat({icon,label,value,sub,warning}) {
  return <div className="stat"><div className={`stat-icon ${warning?'warn':''}`}>{icon}</div><div><span>{label}</span><strong>{value}</strong><small>{sub}</small></div></div>;
}

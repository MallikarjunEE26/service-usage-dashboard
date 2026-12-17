import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, AlertTriangle, ArrowDownRight, Search, Coins, HeartPulse } from 'lucide-react';
import './style.css';

const API = 'http://localhost:8080/api/v1';

function App() {
    const [rows, setRows] = useState([]);
    const [summary, setSummary] = useState({});
    const [service, setService] = useState('');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [q, setQ] = useState('');

    useEffect(() => {
        fetch(`${API}/usage?service=${service}&from=${from}&to=${to}&q=${q}`)
            .then((r) => r.json())
            .then(setRows);

        fetch(`${API}/summary`)
            .then((r) => r.json())
            .then(setSummary);
    }, [service, from, to, q]);

    const d = summary.degradingService || {};

    return (
        <main>
            <header>
                <div className="brand">
          <span className="logo">
            <Activity />
          </span>
                    <div>
                        <b>Pulse</b>
                        <small>Operations overview</small>
                    </div>
                </div>
                <span className="live">
          <i /> LIVE · OCT 2026
        </span>
            </header>

            <section className="intro">
                <div>
                    <p className="eyebrow">SERVICE INTELLIGENCE / 01</p>
                    <h1>Usage overview</h1>
                    <p className="sub">A clear view of service health, traffic, and spend.</p>
                </div>
                <span className="date-chip">01 — 30 OCT 2026</span>
            </section>

            {d.service && (
                <section className="alert">
                    <AlertTriangle />
                    <div>
                        <b>{d.service} is degrading</b>
                        <p>Error rate and p95 latency are elevated against the prior period.</p>
                    </div>
                    <span>
            INVESTIGATE <ArrowDownRight size={16} />
          </span>
                </section>
            )}

            <section className="kpis">
                <article>
                    <label>OVERALL ERROR RATE</label>
                    <strong>
                        {(summary.errorRate * 100 || 0).toFixed(2)}
                        <small>%</small>
                    </strong>
                    <span>Across all tracked services</span>
                    <HeartPulse />
                </article>
                <article>
                    <label>TOTAL COST · USD</label>
                    <strong>
                        ${(summary.totalCostUsd || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </strong>
                    <span>Month to date</span>
                    <Coins />
                </article>
                <article className="worst">
                    <label>WORST / DEGRADING SERVICE</label>
                    <strong>{d.service || '—'}</strong>
                    <span>Highest recent health regression</span>
                    <AlertTriangle />
                </article>
            </section>

            <section className="panel">
                <div className="panel-head">
                    <div>
                        <h2>Daily usage</h2>
                        <p>Normalized service records · {rows.length} entries</p>
                    </div>
                    <div className="filters">
                        <select value={service} onChange={(e) => setService(e.target.value)}>
                            <option value="">All services</option>
                            {(summary.services || []).map((x) => (
                                <option key={x.service} value={x.service}>
                                    {x.service}
                                </option>
                            ))}
                        </select>
                        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
                        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
                        <label className="search">
                            <Search />
                            <input placeholder="Search service or region" value={q} onChange={(e) => setQ(e.target.value)} />
                        </label>
                    </div>
                </div>

                <div className="table-wrap">
                    <table>
                        <thead>
                        <tr>
                            <th>DATE</th>
                            <th>SERVICE</th>
                            <th>REGION</th>
                            <th>REQUESTS</th>
                            <th>ERRORS</th>
                            <th>ERROR RATE</th>
                            <th>P95 · MS</th>
                            <th>COST · USD</th>
                            <th>DATA QUALITY</th>
                        </tr>
                        </thead>
                        <tbody>
                        {rows.map((r, i) => (
                            <tr key={i}>
                                <td>{r.date}</td>
                                <td>
                                    <b>{r.service}</b>
                                </td>
                                <td>{r.region}</td>
                                <td>{r.requests.toLocaleString()}</td>
                                <td>{r.errors.toLocaleString()}</td>
                                <td>{((r.errors / r.requests) * 100).toFixed(2)}%</td>
                                <td>{r.p95_ms ?? '—'}</td>
                                <td>${r.cost_usd.toFixed(2)}</td>
                                <td>
                                    {r.qualityFlags?.map((f, idx) => (
                                        <span key={idx} className="badge">
                        {f}
                      </span>
                                    ))}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <footer>
                Pulse <span>Static usage snapshot · Source: service-usage.json</span>
            </footer>
        </main>
    );
}

createRoot(document.getElementById('root')).render(<App />);

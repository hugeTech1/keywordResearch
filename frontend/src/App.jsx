import React, { useState } from "react";

function parsePriceToSort(p) {
  if (p === null || p === undefined) return Infinity; // push unknown prices to end when sorting low->high
  return Number(p);
}

function App() {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("us");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sortOrder, setSortOrder] = useState("relevance"); // relevance, low, high
  const [error, setError] = useState(null);

  async function search() {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `http://localhost:5000/api/search?q=${encodeURIComponent(query)}&country=${encodeURIComponent(country)}&num=10`
      );
      const data = await res.json();
      if (!res.ok) {
        setError((data && data.error) || "Error");
        setResults([]);
      } else {
        setResults(data.results || []);
      }
    } catch (e) {
      setError(e.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  const sorted = React.useMemo(() => {
    if (!results) return [];
    const copy = [...results];
    if (sortOrder === "low") {
      copy.sort((a, b) => parsePriceToSort(a.price) - parsePriceToSort(b.price));
    } else if (sortOrder === "high") {
      copy.sort((a, b) => parsePriceToSort(b.price) - parsePriceToSort(a.price));
    }
    return copy;
  }, [results, sortOrder]);

  return (
    <div style={{ maxWidth: 900, margin: "20px auto", fontFamily: "system-ui, Arial" }}>
      <h1>Product Search (Google CSE)</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          style={{ flex: 1, padding: 8 }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter product keyword (e.g. baby watch)"
        />
        <select value={country} onChange={(e) => setCountry(e.target.value)} style={{ padding: 8 }}>
          <option value="us">USA</option>
          <option value="in">India</option>
          <option value="pk">Pakistan</option>
          <option value="ae">UAE</option>
          <option value="gb">United Kingdom</option>
        </select>
        <button onClick={search} style={{ padding: "8px 12px" }} disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <label>Sort:</label>
        <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} style={{ padding: 6 }}>
          <option value="relevance">Relevance</option>
          <option value="low">Price: Low → High</option>
          <option value="high">Price: High → Low</option>
        </select>
      </div>

      {error && <div style={{ color: "red", marginBottom: 12 }}>{String(error)}</div>}

      <div style={{ display: "grid", gap: 12 }}>
        {sorted.length === 0 && !loading && <div>No results yet — try a search.</div>}

        {sorted.map((item, idx) => (
          <div key={idx} style={{ border: "1px solid #ddd", padding: 12, borderRadius: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <a href={item.link} target="_blank" rel="noreferrer" style={{ fontWeight: 600 }}>
                {item.title}
              </a>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 700 }}>
                  {item.price !== null ? `${item.currency ? item.currency + " " : ""}${item.price}` : "—"}
                </div>
                <div style={{ fontSize: 12, color: "#666" }}>{item.displayLink}</div>
              </div>
            </div>
            <div style={{ marginTop: 6, color: "#333" }}>{item.snippet}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;

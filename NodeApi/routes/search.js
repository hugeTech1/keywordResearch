const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
// const Product = require('../models/Product');
const Resource = require('../models/Resource');

const router = express.Router();

function parseProducts(html, resource) {
  const $ = cheerio.load(html);
  const results = [];

  // basic placeholder parser (you can customize later per site)
  $('a, div, span').each((_, el) => {
    const text = $(el).text();
    if (text && text.length > 10 && text.match(/watch/i)) {
      results.push({
        title: text.slice(0, 100),
        price: null,
        currency: null,
        country: resource.country,
        source: resource.name,
        url: resource.baseUrl,
        image: null
      });
    }
  });

  return results.slice(0, 5); // top 5
}

// GET /api/search?q=baby+watch&country=pk
router.get('/', async (req, res) => {
  const { q, country, sort } = req.query;
  if (!q) return res.status(400).json({ error: "Missing 'q' parameter" });

  const resources = await Resource.find({ active: true, ...(country ? { country } : {}) });

  let allResults = [];

  for (const resource of resources) {
    const url = `${resource.baseUrl}${resource.searchPattern.replace('{query}', encodeURIComponent(q))}`;
    console.log(`🔍 Fetching from: ${url}`);

    try {
      const { data } = await axios.get(url, { timeout: 15000 });
      const parsed = parseProducts(data, resource);
      const products = parsed.map(p => ({ ...p, keyword: q }));
      allResults = allResults.concat(products);
    } catch (err) {
      console.log(`❌ Error fetching ${resource.name}:`, err.message);
    }
  }

  // Sort results
  if (sort === 'low') allResults.sort((a, b) => (a.price || 0) - (b.price || 0));
  if (sort === 'high') allResults.sort((a, b) => (b.price || 0) - (a.price || 0));

//   if (allResults.length) await Product.insertMany(allResults);

  res.json({ total: allResults.length, results: allResults });
});

module.exports = router;

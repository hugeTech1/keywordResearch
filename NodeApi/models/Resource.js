const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema({
  name: { type: String, required: true },         // e.g., Daraz
  baseUrl: { type: String, required: true },      // e.g., https://www.daraz.pk
  searchPattern: { type: String, required: true },// e.g., /catalog/?q={query}
  country: { type: String, default: "global" },
  active: { type: Boolean, default: true }
});

module.exports = mongoose.model('Resource', ResourceSchema);

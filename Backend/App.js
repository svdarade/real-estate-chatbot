// ------------------ IMPORTS ------------------
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

// ------------------ APP INIT ------------------
const app = express();
app.use(cors());
app.use(bodyParser.json());

// ------------------ SAMPLE DATA ------------------
const projects = [
  { ProjectID: 1, ProjectName: "Skyline Heights", Price: 85, Status: "Ready" },
  { ProjectID: 2, ProjectName: "Green Valley", Price: 65, Status: "Under Construction" },
  { ProjectID: 3, ProjectName: "City Life", Price: 120, Status: "Ready" },
  { ProjectID: 4, ProjectName: "Ocean View", Price: 95, Status: "Under Construction" },
];

const addresses = [
  { ProjectID: 1, City: "Pune", Locality: "Hinjewadi", AddressLine: "Phase 2, Pune" },
  { ProjectID: 2, City: "Mumbai", Locality: "Andheri", AddressLine: "West, Mumbai" },
  { ProjectID: 3, City: "Bangalore", Locality: "Whitefield", AddressLine: "Main Rd" },
  { ProjectID: 4, City: "Chennai", Locality: "Velachery", AddressLine: "Near Mall" },
];

const configurations = [
  { ProjectID: 1, ProjectConfigurationID: 101, BHK: "2BHK" },
  { ProjectID: 2, ProjectConfigurationID: 102, BHK: "3BHK" },
  { ProjectID: 3, ProjectConfigurationID: 103, BHK: "2BHK" },
  { ProjectID: 4, ProjectConfigurationID: 104, BHK: "4BHK" },
];

const configVariants = [
  { ProjectConfigurationID: 101, Amenity1: "Pool", Amenity2: "Gym", Amenity3: "Garden" },
  { ProjectConfigurationID: 102, Amenity1: "Gym", Amenity2: "Parking", Amenity3: "Play Area" },
  { ProjectConfigurationID: 103, Amenity1: "Clubhouse", Amenity2: "Garden" },
  { ProjectConfigurationID: 104, Amenity1: "Pool", Amenity2: "Gym" },
];

// ------------------ ROUTES ------------------
function startServer() {
  // ✅ CHAT ENDPOINT
  app.post("/chat", (req, res) => {
    const message = (req.body.message || "").toLowerCase();

    // ----------- Step 1: Extract filters -----------
    const filters = { city: null, bhk: null, budget: null, status: null };
    const cities = ["pune", "mumbai", "bangalore", "delhi", "hyderabad", "chennai"];

    for (const c of cities) {
      if (message.includes(c)) {
        filters.city = c;
        break;
      }
    }

    const bhkMatch = message.match(/(\d+)\s?bhk/);
    if (bhkMatch) filters.bhk = bhkMatch[1];

    const budgetMatch = message.match(/(\d+(\.\d+)?)\s?(cr|crore|lakh|lakhs)/);
    if (budgetMatch) filters.budget = budgetMatch[0];

    if (message.includes("ready")) filters.status = "ready";
    else if (message.includes("under")) filters.status = "under";

    // ----------- Step 2: Join and Filter Data -----------
    let results = projects.map((p) => {
      const addr = addresses.find((a) => a.ProjectID === p.ProjectID) || {};
      const conf = configurations.find((c) => c.ProjectID === p.ProjectID) || {};
      const variant =
        configVariants.find((v) => v.ProjectConfigurationID === conf.ProjectConfigurationID) || {};
      return { ...p, ...addr, ...conf, ...variant };
    });

    if (filters.city) {
      results = results.filter((p) => (p.City || "").toLowerCase().includes(filters.city));
    }

    if (filters.bhk) {
      results = results.filter((p) => (p.BHK || "").includes(filters.bhk));
    }

    if (filters.budget) {
      const value = parseFloat(filters.budget);
      if (filters.budget.includes("cr")) {
        results = results.filter((p) => parseFloat(p.Price || 0) <= value * 100);
      } else if (filters.budget.includes("lakh")) {
        results = results.filter((p) => parseFloat(p.Price || 0) <= value);
      }
    }

    if (filters.status) {
      results = results.filter((p) => (p.Status || "").toLowerCase().includes(filters.status));
    }

    // ----------- Step 3: Smart Summary -----------
    let reply = "";
    if (results.length > 0) {
      const avgPrice =
        results.reduce((sum, r) => sum + (parseFloat(r.Price) || 0), 0) / results.length;
      const localities = [...new Set(results.map((r) => r.Locality || r.AddressLine))].slice(0, 3);

      // 💬 More human-like summary
      reply = `🏠 I found ${results.length} ${filters.bhk ? filters.bhk + " " : ""}${
        filters.status ? filters.status + " " : ""
      }project(s) in ${filters.city || "your selected area"}.
💰 Average price is about ₹${avgPrice.toFixed(2)} Lakhs.
📍 Popular localities include ${localities.join(", ") || "various areas"}.
✨ Here are some top suggestions below!`;
    } else {
      reply = `😕 No matching projects found for ${
        filters.city || "your selected city"
      } ${filters.bhk ? filters.bhk + "BHK" : ""}. Try adjusting your filters or exploring other cities.`;
    }

    // ----------- Step 4: Prepare Cards -----------
    const cards = results.slice(0, 5).map((r) => ({
      ProjectName: r.ProjectName || "Unnamed Project",
      City: r.City || "N/A",
      Locality: r.Locality || r.AddressLine || "N/A",
      BHK: r.BHK || "N/A",
      Price: r.Price ? `₹${r.Price} Lakhs` : "Price on Request",
      Status: r.Status || "N/A",
      Amenities: [r.Amenity1, r.Amenity2, r.Amenity3].filter(Boolean),
      URL: `/project/${(r.ProjectName || "project").toLowerCase().replace(/\s+/g, "-")}`,
    }));

    res.json({ summary: reply, filters, results: cards });
  });

  // ✅ CHECK ROUTE
  app.get("/check", (req, res) => {
    res.json({
      message: "✅ Server is active",
      projects: projects.slice(0, 3),
      sampleEndpoint: "Use POST /chat with { message: '2BHK in Pune' }",
    });
  });

  // ✅ Default route
  app.get("/", (req, res) => {
    res.send("Server is running. Use /chat or /check endpoints.");
  });

  // ✅ Start server
  app.listen(5000, () => {
    console.log("✅ Server running on http://localhost:5000");
  });
}

// ------------------ START ------------------
startServer();
// ✅ CHAT ENDPOINT (Smart & Dynamic)
app.post("/chat", (req, res) => {
  const message = (req.body.message || "").toLowerCase();

  // ----------- Step 1: Extract filters -----------
  const filters = { city: null, bhk: null, budget: null, status: null };
  const cities = ["pune", "mumbai", "bangalore", "delhi", "hyderabad", "chennai"];

  for (const c of cities) {
    if (message.includes(c)) {
      filters.city = c;
      break;
    }
  }

  const bhkMatch = message.match(/(\d+)\s?bhk/);
  if (bhkMatch) filters.bhk = bhkMatch[1];

  const budgetMatch = message.match(/(\d+(\.\d+)?)\s?(cr|crore|lakh|lakhs)/);
  if (budgetMatch) filters.budget = budgetMatch[0];

  if (message.includes("ready")) filters.status = "ready";
  else if (message.includes("under")) filters.status = "under";

  // ----------- Step 2: Join and Filter Data -----------
  let results = projects.map((p) => {
    const addr = addresses.find((a) => a.ProjectID === p.ProjectID) || {};
    const conf = configurations.find((c) => c.ProjectID === p.ProjectID) || {};
    const variant =
      configVariants.find((v) => v.ProjectConfigurationID === conf.ProjectConfigurationID) || {};
    return { ...p, ...addr, ...conf, ...variant };
  });

  if (filters.city) {
    results = results.filter((p) => (p.City || "").toLowerCase().includes(filters.city));
  }

  if (filters.bhk) {
    results = results.filter((p) => (p.BHK || "").includes(filters.bhk));
  }

  if (filters.budget) {
    const value = parseFloat(filters.budget);
    if (filters.budget.includes("cr")) {
      results = results.filter((p) => parseFloat(p.Price || 0) <= value * 100);
    } else if (filters.budget.includes("lakh")) {
      results = results.filter((p) => parseFloat(p.Price || 0) <= value);
    }
  }

  if (filters.status) {
    results = results.filter((p) => (p.Status || "").toLowerCase().includes(filters.status));
  }

  // ----------- Step 3: Detect Intent -----------
  let intent = "general";
  if (message.includes("price") || message.includes("cost")) intent = "price";
  else if (message.includes("list") || message.includes("show") || message.includes("available"))
    intent = "list";
  else if (message.includes("amenity") || message.includes("facilities")) intent = "amenities";
  else if (message.includes("status") || message.includes("construction")) intent = "status";

  // ----------- Step 4: Generate Dynamic Response -----------
  let reply = "";
  if (results.length > 0) {
    const avgPrice =
      results.reduce((sum, r) => sum + (parseFloat(r.Price) || 0), 0) / results.length;
    const localities = [...new Set(results.map((r) => r.Locality || r.AddressLine))].slice(0, 3);

    switch (intent) {
      case "list":
        reply = `Here are some flats available in ${filters.city || "your area"}: ${results
          .map((r) => r.ProjectName)
          .join(", ")}. 🏘️ Average price: ₹${avgPrice.toFixed(2)} Lakhs.`;
        break;

      case "price":
        reply = `💰 The average price for properties in ${
          filters.city || "this city"
        } is around ₹${avgPrice.toFixed(2)} Lakhs.`;
        break;

      case "amenities":
        const amenities = [
          ...new Set(results.flatMap((r) => [r.Amenity1, r.Amenity2, r.Amenity3].filter(Boolean))),
        ];
        reply = `✨ Popular amenities in ${filters.city || "these projects"} include ${amenities.join(
          ", "
        )}.`;
        break;

      case "status":
        const statuses = [...new Set(results.map((r) => r.Status))];
        reply = `📊 Projects in ${filters.city || "your area"} are mostly ${
          statuses.join(", ") || "in different stages"
        }.`;
        break;

      default:
        reply = `🏠 I found ${results.length} ${
          filters.bhk ? filters.bhk + "BHK " : ""
        }project(s) in ${filters.city || "your area"}.
💰 Average price is ₹${avgPrice.toFixed(2)} Lakhs.
📍 Localities include ${localities.join(", ")}.`;
        break;
    }
  } else {
    reply = `😕 Sorry, I couldn’t find matching results for your query. Try a different city or BHK.`;
  }

  // ----------- Step 5: Prepare Cards -----------
  const cards = results.slice(0, 5).map((r) => ({
    ProjectName: r.ProjectName || "Unnamed Project",
    City: r.City || "N/A",
    Locality: r.Locality || r.AddressLine || "N/A",
    BHK: r.BHK || "N/A",
    Price: r.Price ? `₹${r.Price} Lakhs` : "Price on Request",
    Status: r.Status || "N/A",
    Amenities: [r.Amenity1, r.Amenity2, r.Amenity3].filter(Boolean),
  }));

  res.json({ summary: reply, filters, results: cards });
});

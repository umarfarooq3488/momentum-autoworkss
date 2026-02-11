require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const invoicesRouter = require("./routes/invoices");
const customersRouter = require("./routes/customers");
const productsRouter = require("./routes/products");
const servicesRouter = require("./routes/services");
const vendorsRouter = require("./routes/vendors");
const stockInRouter = require("./routes/stockIn");
const vendorPaymentsRouter = require("./routes/vendorPayments");

const app = express();
const PORT = process.env.PORT || 5000;

const corsOrigins = ["http://localhost:3000", "http://127.0.0.1:3000"];
if (process.env.FRONTEND_URL) corsOrigins.push(process.env.FRONTEND_URL);
app.use(cors({ origin: corsOrigins }));
app.use(express.json());

app.use("/api/invoices", invoicesRouter);
app.use("/api/customers", customersRouter);
app.use("/api/products", productsRouter);
app.use("/api/services", servicesRouter);
app.use("/api/vendors", vendorsRouter);
app.use("/api/stock-in", stockInRouter);
app.use("/api/vendor-payments", vendorPaymentsRouter);

// MongoDB Connection and persistence — server starts only after DB is ready
const db = require("./data/db");

// Root and /api — so hitting the domain or /api returns something (avoids 502 from empty response)
app.get("/", (req, res) => {
  res.json({ message: "Momentum Autoworks API", docs: "/api/health" });
});
app.get("/api", (req, res) => {
  res.json({ message: "Momentum Autoworks API", health: "/api/health" });
});

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    message: "Momentum Autoworks API",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log("✅ MongoDB connected successfully");
    await db.initialize();
    // Bind to 0.0.0.0 so Railway (and any proxy) can reach the app
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Backend running on port ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });

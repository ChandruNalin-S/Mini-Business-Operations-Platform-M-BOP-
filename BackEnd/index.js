import app from "./app.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`✅ Server is running on PORT: ${PORT} in ${process.env.NODE_ENV || "development"} mode`);
});

app.on("error", (err) => {
  console.error("❌ Server failed to start:", err);
});
import { Bivrotha } from "@bivrotha/node";
import express from "express";

const bivrotha = new Bivrotha({
  baseUrl: process.env.BIVROTHA_BASE_URL ?? "https://edge.bivrotha.net",
  propertyId: process.env.BIVROTHA_PROPERTY_ID,
  apiKey: process.env.BIVROTHA_API_KEY ?? "",
});

const app = express();
app.use(express.json());

// The Node SDK sends whatever you give it, so the server enforces consent itself.
// In a real app read the visitor's stored choice; here the client sends it.
app.post("/signup", async (req, res) => {
  const { accountId, email, consent } = req.body ?? {};
  if (!accountId) return res.status(400).json({ error: "accountId required" });
  if (consent !== "granted") return res.json({ sent: false, reason: "no consent" });
  try {
    await bivrotha.track("signed_up", { plan: "free" }, { accountId });
    await bivrotha.identify({ accountId, contact: { email } }); // the edge tokenises the email
    res.json({ sent: true });
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`listening on http://localhost:${port}`));

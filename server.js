import { Bivrotha } from "@bivrotha/node";
import express from "express";

const bivrotha = new Bivrotha({
  baseUrl: process.env.BIVROTHA_BASE_URL ?? "https://edge.bivrotha.net",
  propertyId: process.env.BIVROTHA_PROPERTY_ID,
  apiKey: process.env.BIVROTHA_API_KEY ?? "",
});

const app = express();
app.use(express.json());

// The SDK is fail-closed: a client with no consent sends nothing. Make one per visitor
// from their stored choice; here the request body carries it.
app.post("/signup", async (req, res) => {
  const { accountId, email, consent } = req.body ?? {};
  if (!accountId) return res.status(400).json({ error: "accountId required" });
  const visitor = bivrotha.withConsent(consent === "granted" ? ["analytics"] : []);
  try {
    const sent = await visitor.track("signed_up", { plan: "free" }, { accountId });
    if (sent) await visitor.identify({ accountId, contact: { email } }); // the edge tokenises the email
    res.json(sent ? { sent } : { sent, reason: "no consent" });
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`listening on http://localhost:${port}`));

// region: setup
import { Bivrotha, BivrothaError, verifyWebhook } from "@bivrotha/node";
import { fromContext } from "@bivrotha/node/context";
import { express as bivrotha } from "@bivrotha/node/middleware";
import express from "express";

// BIVROTHA_API_KEY, BIVROTHA_PROPERTY_ID and BIVROTHA_TEST come from the environment.
const bv = new Bivrotha();
const app = express();

// Per request: the purposes the visitor granted (the bvr_consent cookie the browser SDK writes),
// the anonymous id (bvr_aid), and the visitor's IP and user agent. request.bivrotha is the client bound to them.
app.use(bivrotha(bv));
// endregion: setup

// region: context
// Anywhere below a handler, with no client passed down: the request's subject, consent and IP.
// (expressContext does what `express()` above does, for code that cannot take `req`.)
// app.use(expressContext(bv)); // from "@bivrotha/node/context"
export const trackHere = (name, props) => fromContext()?.track(name, props);
// endregion: context

// region: signup
app.post("/signup", express.json(), async (req, res) => {
  const { accountId, email, eventId } = req.body ?? {};
  if (!accountId) return res.status(400).json({ error: "accountId required" });
  try {
    // false, and nothing sent, when the visitor has not agreed to analytics
    const sent = await req.bivrotha.track("signup", { plan: "free" }, { accountId }, { eventId });
    if (sent) await req.bivrotha.identify({ accountId, contact: { email } }); // the edge tokenises the email
    res.json(sent ? { sent } : { sent, reason: "no consent" });
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
});
// endregion: signup

// region: interests
// Profile read: the SDK sends the short purpose name the edge expects.
app.get("/me/interests", async (req, res) => {
  const subject = String(req.query.accountId);
  try {
    // [] = every feature (the edge's ?keys= takes exact keys only)
    const { features = [] } = await bv.features(subject, [], { purpose: "personalization" });
    res.json({ personalised: true, interests: features.filter((f) => f.key.startsWith("affinity:")) });
  } catch (e) {
    if (e instanceof BivrothaError && e.status === 403) return res.json({ personalised: false });
    throw e;
  }
});
// endregion: interests

// region: recs
// Recommendations: report recommendation_shown with the returned recId.
app.get("/me/recs", async (req, res) => {
  const { items, recId } = await bv.recommend({
    subject: String(req.query.accountId),
    slot: "home",
    limit: 8,
  });
  res.json({ items, recId });
});
// endregion: recs

// region: webhook
// Audience webhooks: verify the signature on the raw body.
app.post("/hooks/bivrotha", express.raw({ type: "application/json" }), async (req, res) => {
  const secret = process.env.BIVROTHA_WEBHOOK_SECRET ?? "";
  const ok = await verifyWebhook(secret, req.body.toString("utf8"), req.get("x-bivrotha-signature"));
  if (!ok) return res.sendStatus(401);
  res.sendStatus(204);
});
// endregion: webhook

// region: listen
const server = app.listen(Number(process.env.PORT ?? 3000), () => console.log("listening"));

// Send what is still queued before the process ends.
process.on("SIGTERM", () => {
  server.close();
  void bv.shutdown().then(() => process.exit(0));
});
// endregion: listen

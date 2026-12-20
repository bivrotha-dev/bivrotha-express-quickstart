# Bivrotha Express quickstart

An Express server that sends consented sign-up events and identities to Bivrotha with the Node SDK.

## What it shows

1. **Consent first.** `express(bv)` from `@bivrotha/node/middleware` binds a client to each request from the `bvr_consent` cookie the browser SDK writes. The Node SDK is fail-closed: with no consent nothing is sent.
2. **Track.** `signup` for the account, sent as `request.bivrotha.track`.
3. **Identify.** The account plus its email; the edge tokenises the email, it is never hashed client-side.
4. **Reads and webhooks.** A profile read, recommendations, and an audience webhook verified on the raw body. The queue is flushed on `SIGTERM`.

## Run

```sh
cp .env.example .env   # fill in your property id and secret
npm install
npm start
```

```sh
curl -X POST localhost:3000/signup -H 'content-type: application/json' \
  -H 'cookie: bvr_consent=analytics' -d '{"accountId":"user_123","email":"jane@example.com"}'
# {"sent":true}
curl -X POST localhost:3000/signup -H 'content-type: application/json' \
  -d '{"accountId":"user_123"}'
# {"sent":false,"reason":"no consent"}
```

## Environment

| Variable | Meaning |
| --- | --- |
| `BIVROTHA_PROPERTY_ID` | Property id |
| `BIVROTHA_API_KEY` | Property secret (keep private) |
| `BIVROTHA_WEBHOOK_SECRET` | Signing secret of the audience webhook |
| `BIVROTHA_TEST` | `1` marks every call as a test call (CI sets it) |
| `PORT` | Listen port, default 3000 |

Needs Node 22+.

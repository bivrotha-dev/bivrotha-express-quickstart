# Bivrotha Express quickstart

An Express server that sends consented sign-up events and identities to Bivrotha with the Node SDK.

## What it shows

1. **Consent first.** The Node SDK is fail-closed: `POST /signup` builds a per-visitor client with `withConsent`, so nothing is sent unless the request says `"consent": "granted"`.
2. **Track.** `signed_up` for the account.
3. **Identify.** The account plus its email; the edge tokenises the email, it is never hashed client-side.

## Run

```sh
cp .env.example .env   # fill in your property id and secret
npm install
npm start
```

```sh
curl -X POST localhost:3000/signup -H 'content-type: application/json' \
  -d '{"accountId":"user_123","email":"jane@example.com","consent":"granted"}'
# {"sent":true}
curl -X POST localhost:3000/signup -H 'content-type: application/json' \
  -d '{"accountId":"user_123"}'
# {"sent":false,"reason":"no consent"}
```

## Environment

| Variable | Meaning |
| --- | --- |
| `BIVROTHA_BASE_URL` | Edge URL, default `https://edge.bivrotha.net` |
| `BIVROTHA_PROPERTY_ID` | Property id |
| `BIVROTHA_API_KEY` | Property secret (keep private) |
| `PORT` | Listen port, default 3000 |

Needs Node 22+. The SDK is not on npm yet, so `package.json` installs it from GitHub (`github:bivrotha/bivrotha-node`). Switch to `"@bivrotha/node": "^0.1.0"` once published.

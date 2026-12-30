# Networking

This page shows how users reach your app, and how your app reaches a database, other apps and the internet. All other
traffic is blocked.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="diagrams/traffic-dark.svg">
  <img alt="A browser sends HTTPS to the gateway, where TLS ends. The gateway sends HTTP to your app, stable and canary. A calling app reaches your app when it is listed under calledBy. Your app reaches its PostgreSQL database on port 5432, an app that is listed under calls, and an internet host that is listed under internet on port 443. Secrets from OpenBao are mounted as files." src="diagrams/traffic-light.svg">
</picture>

## Addresses

A web service gets its addresses without any setting:

| Environment | Address |
|---|---|
| prod | `https://<app>.lab.localhost` |
| staging | `https://<app>-staging.lab.localhost` |
| preview | `https://<app>-pr-<number>.lab.localhost` |

HTTP is redirected to HTTPS. The certificate comes from the CA of the lab, so a browser warns until it trusts that CA.
A worker and a CronJob have no address.

## Call another app

Both sides have to agree. The app `storefront` calls `orders`:

```yaml
# storefront, deploy/values.yaml
calls: [shop/orders]
```

```yaml
# orders, deploy/values.yaml
calledBy: [shop/storefront]
```

`storefront` then finds the address in the variable `ORDERS_URL`. For an app with a dash in its name, `payments-api`,
the variable is `PAYMENTS_API_URL`.

| Your app in | Calls the other app in |
|---|---|
| prod | prod |
| staging | staging |
| preview | staging |

- This works the same way between teams: `calls: [delivery/shipping]`.
- A call always gets the stable version of the other app, also during a canary.
- With `calledBy`, your staging also admits previews of the calling app.
- No app can call a preview.
- The network decides who can connect. Your app does not learn who calls it.

## Reach the internet

List the exact host names. They open on port 443:

```yaml
internet: [api.github.com]
```

Wildcards, IP addresses and other ports are not possible. Hooks have no access to the internet or to other apps.

## Reach the database

`database: {postgres: {}}` is enough. The app reads the connection from the file that `DATABASE_URL_FILE` names. Only
the pods of this app and its hooks reach the database.

## When a connection fails

1. Is the app or the host in your values, and is the change released to this environment?
2. For another app: does its `calledBy` list yours, and is that released there too?
3. Does the other app run? Open it in Argo CD.

The dashboard **Platform** in Grafana shows platform admins how many packets the network refused, and why.

All rules: [Calls](https://github.com/bnidp/platform/blob/main/docs/contracts.md#calls) and
[Internet](https://github.com/bnidp/platform/blob/main/docs/contracts.md#internet).

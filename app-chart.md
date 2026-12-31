# The app chart

This page shows what you can set for an app. All apps use one Helm chart,
[`charts/app`](https://github.com/bnidp/platform/tree/main/charts/app). You write only its values, in the repository of
the app:

| File | For |
|---|---|
| `deploy/values.yaml` | all environments |
| `deploy/values-preview.yaml`, `values-staging.yaml`, `values-prod.yaml` | what is different in one of them |

The platform sets the name, the image, the address and the labels. It also makes the route, the Services and the
network policies.

## A complete example

The app `cart` of the team `shop`: a web service with a database, a secret, a config file and autoscaling.

```yaml
containers:
  app:
    env:
      PORT: {value: "8080"}
      METRICS_PORT: {value: "9090"}
      LOG_LEVEL: {value: info}
      SHUTDOWN_DELAY_SECS: {value: "5"}
      REQUEST_TIMEOUT_SECS: {value: "20"}
      API_KEY: {secretFile: {name: cart, key: api-key}}      # the path is in API_KEY_FILE
    mounts:
      - {path: /etc/cart, configMap: settings, readOnly: true}
    resources: {cpu: 50m, memory: 128Mi}
config:
  configMaps:
    settings: {data: {currency: EUR}}
  externalSecrets:
    cart: {data: [{secretKey: api-key, remoteRef: {key: cart, property: api-key}}]}
database: {postgres: {storage: 2Gi}}                         # DATABASE_URL_FILE
hooks:
  migrate:
    when: before
    containers:
      migrate: {args: [migrate], resources: {cpu: 50m, memory: 128Mi}}
calls: [shop/catalog]                                        # CATALOG_URL
calledBy: [shop/storefront]
internet: [api.github.com]
autoscaling:
  hpa: {enabled: true, minReplicas: 2, maxReplicas: 4}
```

In `deploy/values-prod.yaml`, only the difference:

```yaml
containers:
  app:
    env:
      LOG_LEVEL: {value: warn}
```

Check your values with the chart. CI runs the same script:

```sh
git clone --depth 1 https://github.com/bnidp/platform /tmp/platform
/tmp/platform/charts/app/check-values.sh cart deploy
```

## The values

| Value | What it does |
|---|---|
| `workloadType` | `Rollout` (default) is a web service. `Deployment` is a worker without HTTP. `CronJob` needs `workloads.cronJob.schedule` |
| `containers.app.env` | variables: a `value`, or a `secretFile` that the app reads from the path in `<NAME>_FILE` |
| `containers.app.resources` | `cpu` is a request without a limit. `memory` is the request and the limit |
| `containers.app.mounts` | puts a ConfigMap, a secret or a volume into a folder |
| `config.configMaps` | config files and values. A change restarts the pods |
| `config.externalSecrets` | which [secrets](access.md#secrets) the app gets |
| `database.postgres` | a PostgreSQL database for this app in each environment |
| `hooks` | a Job `before` or `after` each update, for example a migration. It must be safe to run twice |
| `calls`, `calledBy`, `internet` | [who may talk to whom](networking.md) |
| `workloads.rollout.replicaCount` | number of pods. The default is 2 in prod and 1 in staging |
| `autoscaling.hpa` | more pods when the CPU use goes above 80 % of the request. Previews do not scale |
| `persistence` | a volume. The platform does not back it up |
| `initContainers`, more `containers` | helpers next to the app. They run the image of the app unless you name another one |

The platform sets some variables itself: the address of your database, those of the apps you call, and `OTEL_*`, which
say where [traces](monitoring.md#traces-where-a-request-spent-its-time) go. The chart refuses them in your values.

The chart refuses keys it does not know. All keys are in its
[README](https://github.com/bnidp/platform/blob/main/charts/app/README.md) and
[schema](https://github.com/bnidp/platform/blob/main/charts/app/values.schema.json).

## What the app must do

The templates do all of this already, and `mise run conformance` tests it:

- Listen on port 8080, and answer `/healthz` and `/readyz`.
- Serve metrics on port 9090 under `/metrics`, with the counter `http_requests_total`.
- Run as a user without root rights. Only `/tmp` is writable.
- Finish open requests after SIGTERM, then exit.
- Write logs as JSON lines, without secrets.
- Hand the header `traceparent` on to the apps it calls, so that they are in one trace.

The full list: [Behaviour](https://github.com/bnidp/platform/blob/main/docs/contracts.md#behaviour).

## Working examples

[`demo-apps`](https://github.com/bnidp/demo-apps) has six apps that run on the platform: `orders` with a database and a
migration, `shipping` with a secret, `storefront` with autoscaling, `notifier` as a worker with a sidecar.

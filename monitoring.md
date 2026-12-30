# Monitoring

This page shows where to find the metrics, logs, alerts, vulnerabilities and cost of your app. You set up nothing: the
platform collects them from every app.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="diagrams/monitoring-dark.svg">
  <img alt="Logs and events of pods go to VictoriaLogs. Metrics of apps and the cluster, scans of Trivy, cost of OpenCost and alerts of vmalert go to VictoriaMetrics. Both keep 7 days. A filter, vmauth or kargo-bridge, passes only the data of your team to the dashboard Team in Grafana and to the tab Metrics and Logs in Argo CD." src="diagrams/monitoring-light.svg">
</picture>

## One app: Argo CD

Open the app in https://argocd.lab.localhost and choose the tab **Metrics & Logs**. It shows this app in this
environment, for the last hour up to 7 days:

- requests, errors, duration, CPU, memory and restarts
- logs and events
- vulnerabilities of the image that runs, each critical and high one by name
- cost

The tab loads when you open it and when you press **Reload**.

## The whole team: Grafana

Open https://grafana.lab.localhost, dashboard **Team**, and choose environment and app. It has more than the tab:

- alerts and the last promotions
- the canary next to the stable version
- memory and CPU next to what the app requests, and the use of the quota
- the cost of the team and of each app

For questions of your own, use **Explore** with the data source `Metrics` or `Logs`:

| Query | Finds |
|---|---|
| `sum by (status) (rate(http_requests_total{namespace="shop-prod",app="orders"}[5m]))` | requests per second, by status |
| `{kubernetes.pod_namespace="shop-prod"} kubernetes.app:="orders"` | logs of an app |
| `{source="events"} type:=Warning` | warnings of Kubernetes |

Dashboards come from Git. What you make in the browser is not kept.

## Metrics of your own

The platform collects all metrics that your app serves on its metrics port, every 5 seconds. Use labels with few
values: a pod with more than 5000 samples is not collected.

## Alerts

The dashboard **Team** lists the alerts of your team. Nobody gets a message: this lab has no mail and no chat. The
alerts that concern an app most often are:

| Alert | Means |
|---|---|
| [`AppErrors`](https://github.com/bnidp/platform/blob/main/docs/runbook.md#apperrors) | more than 5 % of the requests fail |
| [`AppDown`](https://github.com/bnidp/platform/blob/main/docs/runbook.md#appdown) | no pod is available |
| [`CanaryAborted`](https://github.com/bnidp/platform/blob/main/docs/runbook.md#canaryaborted) | a new version was stopped |
| [`PodCrashLooping`](https://github.com/bnidp/platform/blob/main/docs/runbook.md#podcrashlooping) | a container ends again and again |
| [`ContainerOOMKilled`](https://github.com/bnidp/platform/blob/main/docs/runbook.md#containeroomkilled) | the app needs more memory than its limit |
| [`FixableVulnerability`](https://github.com/bnidp/platform/blob/main/docs/runbook.md#fixablevulnerability) | prod has a critical vulnerability that has a fix |

Every alert has a section in the [runbook](https://github.com/bnidp/platform/blob/main/docs/runbook.md) that says what
to do.

## Vulnerabilities

Trivy scans each image that runs once a day, and a new image within some minutes. The tab **Metrics & Logs** lists the
critical and high findings with the package, the installed version and the version that fixes it. Of an image it shows
the 50 most urgent; the counts are complete.

A finding does not stop your app. To fix one, merge the open pull request of Renovate, or update the library or the base
image, and release. **No fix yet** means that no fixed version of the package exists: look again later.

## Cost

An app pays for the CPU and memory it requests, or for what it uses if that is more, and for its volumes. Its database
and its previews count too. The prices are an example, and nobody gets a bill. Prices and rules:
[Cost](https://github.com/bnidp/platform/blob/main/docs/contracts.md#cost).

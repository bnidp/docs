# Monitoring

This page shows where to find the metrics, logs, traces, alerts, vulnerabilities and cost of your app. You
set up nothing: the platform collects them from every app.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="diagrams/monitoring-dark.svg">
  <img alt="Logs and events of pods go to VictoriaLogs. Metrics of apps and the cluster, scans of Trivy, cost of OpenCost and alerts of vmalert go to VictoriaMetrics. Both keep 7 days. A filter, vmauth or kargo-bridge, passes only the data of your team to the dashboard Team in Grafana and to the tab Metrics and Logs in Argo CD." src="diagrams/monitoring-light.svg">
</picture>

## One app: Argo CD

Open the app in https://argocd.lab.localhost and choose the tab **Metrics & Logs**. It shows this app in this
environment, in five views:

| View | Shows |
|---|---|
| Overview | alerts of your team in all environments, with a link that says what to do, and how much of the quota is used |
| Metrics | requests, errors, duration, cost, and CPU, memory, restarts and network of each pod |
| Logs | the newest 200 lines. The search looks through all lines of the time range |
| Events | what Kubernetes says about the app, with the same search |
| Vulnerabilities | what is known about the image that runs, and secrets that were left in it |

Choose a time from the last hour up to 7 days. A view loads when you open it and when you press **Reload**.

To see only one pod, one version or the database, click on it in the tree of the app and choose the tab **Metrics &
Logs** there. Its tab **Summary** has links to the logs and the CPU of the same pods in Grafana.

## The whole team: Grafana

Open https://grafana.lab.localhost, dashboard **Team**, and choose environment and app. It has more than the tab:

- alerts and the last promotions
- the canary next to the stable version
- memory and CPU next to what the app requests, and the use of the quota
- the cost of the team and of each app

For questions of your own, use **Explore** with the data source `Metrics`, `Logs` or `Traces`:

| Query | Finds |
|---|---|
| `sum by (status) (rate(http_requests_total{namespace="shop-prod",app="orders"}[5m]))` | requests per second, by status |
| `{k8s.namespace.name="shop-prod"} service.name:="orders-prod"` | logs of an app: `<app>-<env>`, the same name as in a trace |
| `{source="events"} type:=Warning` | warnings of Kubernetes |

### Dashboards and alerts of your own

Your team has a place of its own in Grafana, which other teams cannot see. The dashboard **Team** and the data sources
are the same for everybody and come from Git. Admins of the team add what they like next to them:

- **Dashboards and folders.** Choose **New** under Dashboards, and the data source `Metrics` or `Logs`. To change
  **Team**, save a copy under another name.
- **Alert rules**, under Alerting. Choose the data source `Metrics for alerts`: a rule runs when nobody is there, and
  `Metrics` answers only to a person. A rule runs at most once a minute.

An alert of your own shows in Grafana and goes nowhere: this lab sends no messages.

All of it is backed up. When a team leaves the platform, its place is deleted, and stays in the backup for 14 days.

## Traces: where a request spent its time

A trace shows one request, call by call, through all apps of your team. An app from a template sends its traces without
any setting. Three ways to one:

- **Dashboard Team**, section **Traces**: the requests of the app that failed or took a second and longer.
- **From a log line.** Open the line in Grafana and choose **Traces**. In Argo CD, click on its `trace_id`.
- **Argo CD**, the app, **Details**, link **Traces of the app**: all of the last hour.

From a trace, **Related logs** shows the lines of all your apps about the same request.

A call to an app of another team shows as `→ team <team>`, with its duration and status. What happened there you do not
see, and they do not see your part. The trace ID is the same for both teams, so give it to them when you ask.

A trace is there about a minute after its request, and for 3 days. If your apps have a lot of traffic, the platform
keeps only some of them, failed and slow ones first. How it works:
[Traces](https://github.com/bnidp/platform/blob/main/docs/contracts.md#traces).

If your app does not come from a template, add the OpenTelemetry SDK of its language. The platform sets the variables
`OTEL_*` that it reads. Put no secrets and no personal data into a span.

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
critical and high findings with the package, the installed version and the version that fixes it. Tick **medium** to see
those too. Of an image it lists the 50 most urgent and 40 medium ones; the counts are complete.

A finding does not stop your app. To fix one, merge the open pull request of Renovate, or update the library or the base
image, and release. **No fix yet** means that no fixed version of the package exists: look again later.

**Secrets in the image** lists files that look like they contain a password, a token or a key. The value is not shown
anywhere. The image is public, so make a new secret first, then remove the old one from the image and release. How an
app gets a secret: [Secrets](access.md#secrets).

## Cost

An app pays for the CPU and memory it requests, or for what it uses if that is more, and for its volumes. Its database
and its previews count too. The prices are an example, and nobody gets a bill. Prices and rules:
[Cost](https://github.com/bnidp/platform/blob/main/docs/contracts.md#cost).

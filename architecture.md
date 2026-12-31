# Architecture

This page shows what runs on the platform and what each part does for you. The [overview](README.md) shows how the
parts work together.

Everything runs in one [kind](https://kind.sigs.k8s.io) cluster with one node. Only the storage for backups is a
container next to it.

## Two ways to deploy

| | Flux | Argo CD |
|---|---|---|
| Deploys | the platform and what each team gets | the apps of the teams |
| Reads | a signed artifact, made from `main` of [`platform`](https://github.com/bnidp/platform) | [`gitops`](https://github.com/bnidp/gitops), the app chart and the `deploy/` folder of the app |
| Changed by | the platform team, or a ticket | the product team |

The cluster fetches all of this itself. GitHub has no access to the cluster.

## What a team gets

- Three namespaces: `<team>-preview`, `<team>-staging` and `<team>-prod`, each with a quota.
- A project in Argo CD and one in Kargo.
- A group for sign-in, and a team on GitHub with access to its repositories.

One file per team describes this:
[`catalog/teams/`](https://github.com/bnidp/platform/tree/main/catalog/teams).

## Components

| For | Component | What it does for you |
|---|---|---|
| Network | Cilium | connects pods, and blocks what no app has declared |
| | Envoy Gateway | takes HTTPS requests and sends them to the right app |
| | cert-manager | makes and renews the certificates |
| Delivery | Argo CD | shows and deploys your apps |
| | Kargo | finds a new release and promotes it from staging to prod |
| | Argo Rollouts | moves traffic to a new version in steps |
| | kargo-bridge | puts pipelines, metrics and logs into Argo CD |
| Requests | jira-service | turns a ticket into a change of the catalog |
| | Crossplane | makes repositories, teams and access on GitHub |
| Access | Kanidm, Kaniop | one sign-in for Argo CD, Kargo and Grafana |
| | OpenBao | stores secrets |
| | External Secrets | brings the secrets of an app into its namespace |
| | Kyverno | refuses what breaks the [rules](security.md) |
| Data | CloudNativePG | runs a PostgreSQL database for each app that asks for one |
| | Barman Cloud plugin, keeper | back up the databases, and check the backups |
| Monitoring | VictoriaMetrics | stores metrics for 7 days |
| | VictoriaLogs | stores logs and events for up to 7 days |
| | VictoriaTraces | stores traces for 3 days |
| | OpenTelemetry Collector | collects logs, events and traces |
| | vmalert, Alertmanager | check the alert rules, and group and silence alerts |
| | Grafana, vmauth | show dashboards; each team sees only its own data |
| | Trivy | scans the images that run, every day |
| | OpenCost | measures what each app costs |
| | metrics-server | gives the autoscaler the CPU use of your pods |
| Platform | Flux | deploys all of the above |

kube-state-metrics and node-exporter supply more metrics. The exact versions are in
[`versions.yaml`](https://github.com/bnidp/platform/blob/main/clusters/lab/versions.yaml).

## Addresses

| Address | What |
|---|---|
| https://argocd.lab.localhost | your apps, their pipelines, metrics and logs |
| https://kargo.lab.localhost/project/<team> | promotions |
| https://grafana.lab.localhost | dashboards |
| https://idm.lab.localhost | your account |

Names, labels and interfaces of all parts:
[contracts.md](https://github.com/bnidp/platform/blob/main/docs/contracts.md).

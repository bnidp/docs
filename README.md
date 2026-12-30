# docs

bnidp is a small internal developer platform on a local Kubernetes cluster. A product team asks for what it needs in a
Jira ticket and gets a repository, a pipeline and three environments. The platform builds, scans, signs, deploys,
watches and backs up its apps.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="diagrams/overview-dark.svg">
  <img alt="Two paths. A Jira ticket changes the platform repository, and Flux deploys its signed content as platform services. A product team merges to its app repository, a release makes a scanned and signed image, Kargo opens a pull request in gitops, where the team approves production, and Argo CD deploys the app to staging and production." src="diagrams/overview-light.svg">
</picture>

## Pages

| Page | Read it to |
|---|---|
| [Architecture](architecture.md) | know what runs, and what each part does for you |
| [Getting started](getting-started.md) | get a team, sign in and make a first app |
| [From commit to production](delivery.md) | preview, release, promote and take back a version |
| [The app chart](app-chart.md) | set up an app in `deploy/values.yaml` |
| [Networking](networking.md) | open an app to users, other apps and the internet |
| [Sign-in and secrets](access.md) | know who sees what, and give an app a secret |
| [Monitoring](monitoring.md) | find metrics, logs, alerts, vulnerabilities and cost |
| [Security](security.md) | know what is signed, checked and refused |
| [Running the platform](operations.md) | start, update, extend, back up and restore it |

Addresses that end in `.lab.localhost` work only on the machine where the lab runs.

## Repositories

| Repository | What is in it |
|---|---|
| [`platform`](https://github.com/bnidp/platform) | components, policies, charts, the catalog of teams, and the reference in `docs/` |
| [`gitops`](https://github.com/bnidp/gitops) | which version of each app runs in staging and prod |
| [`.github`](https://github.com/bnidp/.github) | shared workflows for CI, previews and releases |
| [`demo-apps`](https://github.com/bnidp/demo-apps) | six running examples of two teams, `shop` and `delivery` |
| `<language>-app-template` | the start of a new app: [which languages](getting-started.md#3-a-new-app) |

The [diagrams](diagrams/README.md) are made from text files in this repository.

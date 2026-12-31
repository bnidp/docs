# Running the platform

This page is for the platform team. It shows how to start, check, update, extend, back up and restore the lab. All
commands run in a checkout of [`platform`](https://github.com/bnidp/platform).

## Start and stop

You need Docker with 12 GiB of memory, [mise](https://mise.jdx.dev), the CA of the lab and the key of the GitHub App.
Where the files belong: [README of `platform`](https://github.com/bnidp/platform#run-it).

```sh
mise trust && mise install
mise run lab:up      # create the cluster, or bring it up to date
mise run lab:status  # what is deployed, what is not ready, the last backups
mise run lab:down    # back up everything, then delete the cluster
```

After `lab:down`, `lab:up` brings back secrets, accounts and databases from the last backup. Metrics, logs and events
start empty.

For requests through Jira, set up the project first:
[jira.md](https://github.com/bnidp/platform/blob/main/docs/jira.md#set-it-up).

## Change something

Every change is a pull request in `platform`. After the merge, the release workflow signs the new content and Flux
applies it. Do not change the cluster by hand: Flux and Argo CD undo it.

```sh
kubectl --context kind-bnidp get kustomizations,helmreleases -A
```

To take a change back, revert the merge.

## Update a component

All versions are in
[`clusters/lab/versions.yaml`](https://github.com/bnidp/platform/blob/main/clusters/lab/versions.yaml). Renovate opens
the pull requests, and you merge them. If you edit a version by hand, change tag and digest together.

```sh
mise run versions    # what runs, next to what Git wants
```

A new version of Kubernetes needs `lab:down` and `lab:up`. PostgreSQL needs
[two steps](https://github.com/bnidp/platform/blob/main/docs/contracts.md#versions).

## Add a component

1. Make the folder `components/<name>/` with a `kustomization.yaml`, a namespace `<name>-system`, and either plain YAML
   or a `HelmRelease` with its `values.yaml`. Copy the shape of a small one, such as
   [`metrics-server`](https://github.com/bnidp/platform/tree/main/components/metrics-server).
2. Add its version to `versions.yaml`, and use it as `${versions.<name>.<entry>}`.
3. Add an entry to
   [`components.yaml`](https://github.com/bnidp/platform/blob/main/clusters/lab/components/components.yaml), with
   `dependsOn` for what must run before it.
4. Check that it renders, then open the pull request:

```sh
stage=$(mktemp -d) && mise run platform:pack "$stage"
mise x -- kubectl kustomize "$stage/components/<name>"
```

## Backups

Databases in prod are backed up all the time, and you can restore any point of the last 14 days. Staging has this only
with `database: {postgres: {backup: true}}`. The database of Grafana, with the dashboards of the teams, has the same as
prod. OpenBao and Kanidm are copied once a day. Volumes of apps, previews,
metrics and logs have no backup.

```sh
mise run backup:now  # OpenBao and Kanidm are away for some seconds
```

The backups are on the same machine, in a container next to the cluster. Copy them and their key
[elsewhere](https://github.com/bnidp/platform/blob/main/docs/backup.md#the-storage) to survive the loss of the machine.

## Restore a database

Times are in UTC. Look first, in a copy next to the running database:

```sh
mise run db:copy shop-prod/orders 2026-12-30T14:05:00Z
```

Then set the database itself back. The app is down for about a minute:

```sh
mise run db:restore shop-prod/orders 2026-12-30T14:05:00Z
```

The database of Grafana is `grafana-system/grafana`.

Each command prints the next steps, and `db:restore` also prints the time that undoes it. Details:
[backup.md](https://github.com/bnidp/platform/blob/main/docs/backup.md).

## When something is wrong

Start with `mise run lab:status` and the dashboard **Platform** in Grafana. Each alert has a section in the
[runbook](https://github.com/bnidp/platform/blob/main/docs/runbook.md). If **Alerting last heard**
at the top is red, alerting itself has stopped, and no alert means nothing.

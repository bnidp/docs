# From commit to production

This page shows how to try a change, release it, bring it to production and take it back.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="diagrams/delivery-dark.svg">
  <img alt="A pull request can get a preview by a label. Merging it updates a release pull request, and merging that one builds, scans and signs the image. Kargo deploys it to staging. You decide to promote, the owning team approves the pull request, and a canary in production gets 20, 50 and 100 percent of the traffic. If it is healthy it becomes production; with errors the version before gets all traffic again." src="diagrams/delivery-light.svg">
</picture>

## Preview

Push a branch and open a pull request with the label `preview`:

```sh
git switch -c hello && git commit --all -m "feat: say hello" && git push -u origin hello
gh pr create --fill --label preview
```

The preview is at `https://<app>-pr-<number>.lab.localhost`. It takes a few minutes, because Argo CD looks for pull
requests every five minutes. Each push updates it, and it goes away when you close the pull request. A preview has one
pod and, if the app has a database, an empty one of its own.

Where apps share a repository, the label is `preview-<app>`.

## Release

1. Write commits as [Conventional Commits](https://www.conventionalcommits.org/). `feat` and `fix` make a release.
2. Merge your pull request. release-please opens a release pull request with the version and the changelog, or updates
   it.
3. Merge the release pull request. The release workflow builds the image for amd64 and arm64, scans it, signs it and
   gives it the version. A critical vulnerability that has a fix stops the release.

## Staging

Nothing to do. Kargo finds the new version, opens a pull request in [`gitops`](https://github.com/bnidp/gitops) and
merges it when the check passes. The app is at `https://<app>-staging.lab.localhost`.

## Production

1. Open the app in Argo CD, tab **Pipeline**, and promote the version from staging to prod. You can do the same in
   Kargo.
2. Kargo opens a pull request in `gitops`. An admin of the owning team approves it, and you merge it.
3. Argo CD deploys it to `https://<app>.lab.localhost`.

## Canary

In staging and prod, a new version gets the traffic in steps: 20 % for a minute, 50 % for a minute, then all. The
platform measures the new pods every 10 seconds.

| What happens | Result |
|---|---|
| Less than 5 % of the requests end with a 5xx status | the rollout goes on |
| 5 % or more end with a 5xx status | all traffic goes back to the version before |
| The app does not expose `http_requests_total` | the same |
| The new pods do not start within 10 minutes | the same |
| Nobody sends a request | the rollout goes on, but no request has tested the version |

The first version in an environment, a worker and a CronJob have no canary. After a stop, the app shows as `Degraded` in
Argo CD until the next version. Fix the problem and release again.

## Take a version back

Promote the older version to prod again, in Argo CD or Kargo. It was in staging before, so nothing is built or tested
again; prod needs the same approval as always. Nobody has done this in the lab yet.

A database does not go back with the app. So let a migration only add things, and remove old columns in a later
release. If data is lost, [restore the database](operations.md#restore-a-database).

## When it stops

| Where | Look at |
|---|---|
| Pull request or release | the workflow run in the repository of the app |
| Promotion | tab **Pipeline** in Argo CD: the failed step has a message |
| Rollout | the app in Argo CD: the AnalysisRun has the reason |
| App | tab **Metrics & Logs** in Argo CD |

More cases: [runbook.md](https://github.com/bnidp/platform/blob/main/docs/runbook.md).

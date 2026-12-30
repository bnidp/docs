# Security

This page shows what the platform signs, checks and refuses, so you know why a change does not pass.

## From code to cluster

| Step | Check |
|---|---|
| Pull request of an app | lint, tests, known vulnerabilities, licences, a render of `deploy/`, and a test of the image |
| Release | the tag must be on `main`. A critical vulnerability that has a fix stops the release. Then the image is signed |
| Change of `gitops` | only Kargo can change a version. The image must have the signature for exactly this app, version and commit |
| Prod | the version was in staging, and a member of the owning team approves |
| Start of a pod | the cluster checks the signature again, in staging and prod |
| Running image | scanned every day |

Signing uses [cosign](https://github.com/sigstore/cosign) with the identity of the release workflow. There is no key
that somebody could lose. An image that another workflow signed does not start in staging or prod. The platform itself
is one signed artifact, and Flux applies only what the release workflow of `platform` signed on `main`.

## What the cluster refuses

Kyverno checks everything in the namespaces of teams:

| Refused | Do this instead |
|---|---|
| An image that is not from `ghcr.io/bnidp` | build it with the release workflow |
| An image without digest or signature, in staging and prod | release it; Kargo writes the digest |
| A host name of another app | use the addresses the platform gives you |
| A Service of type `NodePort` or `LoadBalancer` | use the address of the app |
| A network policy that opens more than the chart does | use `calls`, `calledBy` and `internet` |
| A Secret with a permanent token of a ServiceAccount | no app needs one |
| A database with other images, plugins or superuser access | use `database.postgres` |

Kubernetes also refuses containers that run as root or ask for more rights. The app chart avoids all of this by itself.
You meet these rules mostly when you change `securityContext` or name an image of your own.

The message says what is wrong. You find it in Argo CD, in the events of the app.

## What separates the teams

- **Namespaces:** Argo CD deploys the apps of a team with an account that has rights only in the namespaces of that
  team.
- **Network:** closed, except for what [both sides declare](networking.md#call-another-app).
- **Secrets:** each namespace reads [its own part](access.md#secrets) only.
- **Data:** each app has a database of its own. Metrics and logs are filtered by team.
- **Resources:** each namespace has a quota. When the node is full, previews stop first, then staging, then prod.

Teams that share a repository can run code in each other's previews. Share one only if you accept that:
[Shared repositories](https://github.com/bnidp/platform/blob/main/docs/contracts.md#shared-repositories).

## Updates

Renovate opens pull requests for new versions of libraries, base images, tools and components. It merges patches by
itself, except in `platform`, where a person decides. GitHub Actions are pinned by commit, and images by digest.

## Report a problem

Do not open a public issue for a vulnerability. Follow
[SECURITY.md](https://github.com/bnidp/.github/blob/main/SECURITY.md).

What is met and what is missing, point by point:
[production-readiness.md](https://github.com/bnidp/platform/blob/main/docs/production-readiness.md).

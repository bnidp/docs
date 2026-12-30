# Sign-in and secrets

This page shows who can see and do what, and how an app gets a secret.

## Sign in

Argo CD, Kargo and Grafana all use Kanidm, at https://idm.lab.localhost. You have one account for the three.

- Your first link comes in a [Jira ticket](getting-started.md#2-sign-in) that only you can see.
- You lost your password? Write `/reset-login` on a ticket of your team. The new link is in your own sign-in ticket.
- Without Jira, a platform admin makes a password with `mise run idm:reset-password <name>` and gives it to you in
  private.

What you see depends on your team. A person is in one team, as an admin or a viewer.

## Who can do what

| | Viewer of the team | Admin of the team | Platform admin |
|---|---|---|---|
| Argo CD: see apps and logs | own team | own team | all |
| Argo CD: sync by hand | no | staging and previews of the team | all |
| Pipeline: see it | own team | own team | all |
| Pipeline: promote, retry, abort | no | own team | all |
| Push to the repositories of the team, approve prod in `gitops` | no | own team | no, unless also in the team |
| Grafana: metrics, logs, cost | own team | own team | all |
| Grafana: save dashboards and alert rules | no | own team | all |
| Alerts | own team, in the dashboard **Team** and in Argo CD | the same | all, and can silence them |
| Add and remove apps in Jira | after an approval | own team | all, by approving |
| Write a secret | no | no | yes |

A viewer is for somebody who has to know but not to change: a product owner, support, a new colleague. To change a role,
write `/set-role <name> <admin or viewer>` on a ticket of the team; the platform team approves it. A team keeps at
least one admin.

A new role counts when you sign in again: after a quarter of an hour at most in Argo CD and Kargo, after an hour in
Grafana. Somebody who leaves a team is signed out of Grafana as soon as the change is released.

## Secrets

OpenBao stores the secrets. Each namespace has its own part, `kv/<team>-<environment>/`, and can read no other one.

**1. A platform admin writes the value**, once for each environment. The command reads it from standard input:

```sh
mise run secret:set shop-staging cart api-key < api-key.txt
mise run secret:set shop-prod cart api-key < api-key.txt
```

Run it in a checkout of [`platform`](https://github.com/bnidp/platform), on the machine where the lab runs.

**2. The team uses it** in `deploy/values.yaml`:

```yaml
containers:
  app:
    env:
      API_KEY: {secretFile: {name: cart, key: api-key}}
config:
  externalSecrets:
    cart: {data: [{secretKey: api-key, remoteRef: {key: cart, property: api-key}}]}
```

**3. The app reads the file** whose path is in `API_KEY_FILE`. The templates do this for each of their settings.

Good to know:

- A changed secret arrives in the cluster within an hour. The app reads it when its pods start again, for example with
  the next release.
- A preview uses `kv/<team>-preview/`. Write a value there too if previews need it.
- The password of a database is not your task: the platform makes it and puts the connection into
  `DATABASE_URL_FILE`.
- Never put a secret into Git, a ticket or a log. The repositories are public.

## See also

- [How sign-in through Jira works](https://github.com/bnidp/platform/blob/main/docs/jira.md)
- [Who may do what in the pipeline](https://github.com/bnidp/platform/blob/main/docs/kargo-ui.md#who-may-do-what)

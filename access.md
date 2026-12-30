# Sign-in and secrets

This page shows who can see and do what, and how an app gets a secret.

## Sign in

Argo CD, Kargo and Grafana all use Kanidm, at https://idm.lab.localhost. You have one account for the three.

- Your first link comes in a [Jira ticket](getting-started.md#2-sign-in) that only you can see.
- You lost your password? Write `/reset-login` on a ticket of your team. The new link is in your own sign-in ticket.
- Without Jira, a platform admin makes a password with `mise run idm:reset-password <name>` and gives it to you in
  private.

What you see depends on your team. A person is in one team.

## Who can do what

| | Member of the team | Platform admin |
|---|---|---|
| Argo CD: see apps and logs | own team | all |
| Argo CD: sync by hand | staging and previews of the team | all |
| Pipeline: promote, retry, abort | own team | all |
| Approve a change of prod in `gitops` | own team | no, unless also in the team |
| Grafana: metrics, logs, cost | own team | all |
| Alerts | own team, in the dashboard **Team** and in Argo CD | all, and can silence them |
| Write a secret | no | yes |

Somebody who leaves a team loses its data in Grafana within an hour.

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

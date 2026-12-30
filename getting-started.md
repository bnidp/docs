# Getting started

This page takes you from nothing to a team with a first app in staging.

## 1. Ask for a team

In Jira, choose **Create**, the project of the platform and the type `Platform: new team`. The summary is free text. The
form asks for the name of the team, a description and its members, one person per line:

```text
carol, Carol Example, admin, carol-gh, @Carol
vic, Vic Example, viewer, -, @Vic
```

That is the name for sign-in, the display name, the role, the GitHub login (or `-`), and a mention of the Jira
account. An admin changes what the team has, a viewer only [sees it](access.md#who-can-do-what). A team needs at least
one admin. For a first app in the same ticket, open the whole form with the icon at the top right of the dialog.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="diagrams/request-dark.svg">
  <img alt="The jira-service reads and checks a Jira ticket. The platform team approves if that is needed. The service sends a signed order to a workflow on GitHub, which checks it again, runs CI and merges the change of the catalog. Flux applies the signed artifact. When the team is ready, the ticket is closed with the links, and each new person gets a sign-in ticket." src="diagrams/request-light.svg">
</picture>

The service answers on the ticket. If a field is wrong, correct it, and the service reads the ticket again. A new team
needs the approval of the platform team. When all is ready, the ticket has the links and is closed.

## 2. Sign in

1. You get a Jira ticket that only you can see. Its link opens Kanidm. Add a passkey, or set a
   password and add a code from an authenticator app (TOTP), then save. A password alone is not accepted. The link
   works once, for one hour. For a new one, write `/reset-login` on the ticket.
2. If you are new in the GitHub organization, accept the invitation that GitHub mails to you.
3. Open https://argocd.lab.localhost and sign in with Kanidm. Kargo and Grafana use the same account.

## 3. A new app

Write a comment on any ticket of your team:

```text
/add-app cart go-app-template
```

An admin of the team needs no approval for this. You get the repository `bnidp/cart`, the label `preview` and a
pipeline. Take the template of the language your team knows:

| Template | Language and framework |
|---|---|
| [`dotnet-app-template`](https://github.com/bnidp/dotnet-app-template) | C#, ASP.NET Core |
| [`go-app-template`](https://github.com/bnidp/go-app-template) | Go, standard library |
| [`java-app-template`](https://github.com/bnidp/java-app-template) | Java, Spring Boot |
| [`node-app-template`](https://github.com/bnidp/node-app-template) | TypeScript, Fastify |
| [`python-app-template`](https://github.com/bnidp/python-app-template) | Python, FastAPI |
| [`rust-app-template`](https://github.com/bnidp/rust-app-template) | Rust, axum |

An app that exists already has to
[bring a few things](https://github.com/bnidp/platform/blob/main/docs/onboarding.md#what-an-existing-app-must-bring).

## 4. Run it on your machine

You need [mise](https://mise.jdx.dev), which installs all other tools. The last command also needs Docker.

```sh
git clone https://github.com/bnidp/cart && cd cart
mise trust && mise install
mise run dev          # http://localhost:8080
mise run test
mise run conformance  # does the image behave as the platform expects?
```

Then [release it](delivery.md). After the first release, an owner of the organization makes the package of the image
public once. Until then the cluster cannot fetch the image.

## Other requests

Each of these is a comment of its own on a ticket of the team. There is also a ticket type for each change.

| Command | Approval |
|---|---|
| `/add-person dave, Dave Example, admin, dave-gh, @Dave` | platform team |
| `/set-role dave viewer` | platform team |
| `/remove-person dave` | platform team |
| `/add-app <name> <template>` | none for admins of the team, up to 20 apps |
| `/add-app <name> existing` | platform team |
| `/remove-app <name>` | none for admins of the team, unless apps share the repository |
| `/remove-team`, when its apps are gone | platform team |
| `/help`, `/retry` | none |

The platform team answers with `/approve` or `/reject <reason>`. All details:
[jira.md](https://github.com/bnidp/platform/blob/main/docs/jira.md).

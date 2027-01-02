# Repomix website infrastructure

**Run Terraform only on a maintainer's machine, never in CI. Never run it on
a branch from a fork.** Even `terraform plan` can execute code with your credentials.

- [GCP](gcp/) manages the website's APIs, runtime service account, secret
  containers, deployment and secret access grants, Artifact Registry repository,
  Cloud Build trigger, `api.repomix.com` mapping, [metrics and dashboard](../server/monitoring/),
  uptime checks and alert policies for Cloud Run and the public API.
- [Cloudflare](cloudflare/) manages the `api.repomix.com` CNAME, Google verification
  TXT record, Full (strict) SSL, a TLS 1.2 minimum, HTTPS redirects and rewrites,
  IPv6, and [Bot Management settings](cloudflare/bots.tf) for AI crawlers and
  agents on `repomix.com`. A proxied AAAA record and [301 redirect](cloudflare/redirects.tf)
  send `www.repomix.com` to `repomix.com`, preserving the path and query string.
  A [response header rule](cloudflare/response_headers.tf) lets browsers cache
  hashed files under `repomix.com/assets/` for one year. It applies only to
  200 and 304 responses.

Only the `api` CNAME and Google verification TXT record have `prevent_destroy`.
Removing a resource block also removes that protection. The Cloudflare provider
has no separate deletion policy, so applying the resulting plan deletes the record.

Terraform owns all Single Redirects and response header rules of the zone. The next
apply removes any that were added in the dashboard.

## Review and apply a change

Use Terraform 1.17.3+ and sign in to gcloud with access to `repomix`. Both modules
use `GOOGLE_OAUTH_ACCESS_TOKEN` for state in `repomix-tfstate`, under separate
`gcp` and `cloudflare` prefixes. The bucket must be created by hand before
`terraform init`.

For Cloudflare, also set `CLOUDFLARE_API_TOKEN` in the environment from a
password manager. Limit it to `repomix.com` and grant the [zone permissions](https://developers.cloudflare.com/fundamentals/api/reference/permissions/#zone-permissions)
`Zone Read`, `DNS Read`, `Single Redirect Read`, `Transform Rules Read`,
`Zone Settings Read`, and `Bot Management Read`. For changes, grant Edit only
for the features being changed.

To change the response header rule, grant `Transform Rules Edit`. Even
`Transform Rules Read` grants access to the `http_request_late_transform`
ruleset, which contains a secret. Protect any token with either permission
as you would the secret itself and never give it to automation.

```sh
cd website/terraform/gcp  # or website/terraform/cloudflare
export GOOGLE_OAUTH_ACCESS_TOKEN="$(gcloud auth print-access-token --project repomix)"
workdir="$(mktemp -d)"
export TF_DATA_DIR="$workdir/data"
terraform init
terraform plan -out="$workdir/changes.tfplan"
terraform show "$workdir/changes.tfplan"
```

Review every change. Terraform applies the saved plan without another prompt.
The exported gcloud token lasts at most about an hour. Terraform cannot renew
it, so export it again just before applying to avoid expiry while saving state.

```sh
export GOOGLE_OAUTH_ACCESS_TOKEN="$(gcloud auth print-access-token --project repomix)"
terraform apply "$workdir/changes.tfplan"
```

Keep the plan private. When finished, remove the temporary directory and run
`unset GOOGLE_OAUTH_ACCESS_TOKEN CLOUDFLARE_API_TOKEN TF_DATA_DIR`.

## Outside these modules

- Create the `repomix alerts` notification channel by hand to keep its address out of Git.
- [Cloud Build](../server/cloudbuild.yaml) deploys the Cloud Run service. Its
  GitHub connection, repository link and token secret are separate build prerequisites.
- Secret versions stay outside Terraform to keep values out of state.
- Roles of the default Compute Engine account and of Google's service agents
  on the project are not managed here.
- The site and Git-connected build use the Workers deployment workflow.
  The [Workers custom domain](../client/wrangler.jsonc) manages the apex AAAA record.
- The `http_request_late_transform` ruleset and Turnstile widget would put
  secrets in state. Other bot settings and zone defaults stay with Cloudflare.

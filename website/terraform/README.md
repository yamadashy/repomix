# Repomix website infrastructure

**Run Terraform only on a maintainer's machine, never in CI. Never run it on a
branch from a fork.** Even `terraform plan` can execute code with your credentials.

The [GCP root module](gcp/) adopts existing resources in project `repomix`
and region `us-central1`. It manages seven APIs, the runtime service account,
four secret containers, individual IAM grants for deployment and secret access,
the Artifact Registry repository, the Cloud Build trigger and the
`api.repomix.com` mapping. It also manages 12 log-based metrics, the dashboard,
the uptime check and its alert policy. The dashboard and two Turnstile metrics
use the [existing monitoring files](../server/monitoring/).

## Outside this module

- [Cloud Build](../server/cloudbuild.yaml) deploys the Cloud Run service.
  The existing GitHub connection, repository link, token secret and
  `repomix_cloudbuild` bucket are separate build prerequisites.
- Secret versions and values stay out of state. Google manages its service
  agents. The default Compute Engine account's Editor and secret access
  grants are outside the scope of the deployment grants managed here.
- Resources in `asia-northeast1` are outside this deployment. The state bucket
  must exist before the GCS backend can use it.

## Preview the import

Use Terraform 1.7 or newer and sign in to gcloud with access to `repomix`.
From the repository root, use a temporary local backend while the state bucket
is unavailable. Start in a clean checkout with no backend override.

```sh
cd website/terraform/gcp
export GOOGLE_OAUTH_ACCESS_TOKEN="$(gcloud auth print-access-token --project repomix)"
workdir="$(mktemp -d)"
export TF_DATA_DIR="$workdir/data"
printf 'terraform {\n  backend "local" {\n    path = "%s/terraform.tfstate"\n  }\n}\n' "$workdir" > backend_override.tf
terraform init
terraform fmt -check
terraform validate
terraform plan -out="$workdir/import.tfplan"
mv backend_override.tf "$workdir/"
unset TF_DATA_DIR GOOGLE_OAUTH_ACCESS_TOKEN
```

Expect 37 imports and zero adds, changes or destroys against empty state.
Keep plans and state private and outside the repository. Never apply the
local preview. If interrupted, move the override out before using GCS.

Once `repomix-tfstate` exists, use Application Default Credentials with bucket
access for the [GCS backend](https://developer.hashicorp.com/terraform/language/backend/gcs).
Export the provider token again, then run `terraform init -reconfigure` and
`terraform plan` in `gcp/` without the override. The state prefix is `gcp`.

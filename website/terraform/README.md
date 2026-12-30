# Repomix website infrastructure

**Run Terraform only on a maintainer's machine, never in CI. Never run it on
a branch from a fork.** Even `terraform plan` can execute code with your credentials.

The [GCP module](gcp/) manages the website's APIs, runtime service account,
secret containers, deployment and secret access grants, Artifact Registry
repository, Cloud Build trigger, `api.repomix.com` mapping, [metrics and
dashboard](../server/monitoring/), uptime check and alert policy.

## Review and apply a change

Use Terraform 1.7+ and sign in to gcloud with access to `repomix`. The state
bucket `repomix-tfstate` is created by hand because it must exist before
`terraform init`. State lives under the `gcp` prefix.

```sh
cd website/terraform/gcp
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

Keep the plan private.
When finished, run `unset GOOGLE_OAUTH_ACCESS_TOKEN TF_DATA_DIR` and remove
the temporary directory.

## Outside this module

- [Cloud Build](../server/cloudbuild.yaml) deploys the Cloud Run service. Its
  GitHub connection, repository link and token secret are separate build prerequisites.
- Secret versions stay outside Terraform to keep values out of state.
- Roles of the default Compute Engine account and of Google's service agents
  on the project are not managed here.

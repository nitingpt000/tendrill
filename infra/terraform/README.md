# Terraform

GCP infrastructure for Tendril. The root module enables the required APIs and
wires together five focused sub-modules:

| Module              | What it provisions                                                                            |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `network`           | VPC + regional subnet, Cloud Router + Cloud NAT, Serverless VPC Access connector, private services peering for Cloud SQL |
| `database`          | Cloud SQL Postgres 16 (private IP), DB user, password generated and stored in Secret Manager  |
| `cache`             | Memorystore Redis 7 (private), connection string stored in Secret Manager                     |
| `artifact-registry` | Docker repository for the `api` and `web` images                                              |
| `cloud-run`         | Cloud Run v2 service for the API with VPC egress, Cloud SQL connection, and Secret Manager bindings |

The web app is expected to run on Vercel or a similar managed host. Its image
slot exists in Artifact Registry for parity, but no Cloud Run service is
created for it by default — flip that on when the web app needs a managed
runtime.

## Prerequisites

1. A Google Cloud project with billing enabled.
2. `gcloud auth application-default login` (or a service-account key set via
   `GOOGLE_APPLICATION_CREDENTIALS`) so Terraform has Application Default
   Credentials.
3. The caller principal needs at minimum:
   `roles/owner` *or* the bundle of `roles/serviceusage.serviceUsageAdmin`,
   `roles/compute.networkAdmin`, `roles/cloudsql.admin`,
   `roles/redis.admin`, `roles/artifactregistry.admin`, `roles/run.admin`,
   `roles/iam.serviceAccountAdmin`, `roles/secretmanager.admin`, and
   `roles/servicenetworking.networksAdmin`.

The first apply enables the required APIs (`compute`, `servicenetworking`,
`vpcaccess`, `sqladmin`, `redis`, `artifactregistry`, `run`, `secretmanager`,
`iam`) before any module runs, so a fresh project works end-to-end.

## Bootstrap state (one-time, per project)

```bash
gcloud storage buckets create gs://tendrill-terraform-state \
  --project=$PROJECT_ID \
  --location=us-central1 \
  --uniform-bucket-level-access
gcloud storage buckets update gs://tendrill-terraform-state \
  --versioning
```

Then uncomment the `backend "gcs"` block in `backend.tf` and run
`make tf-init`. GCS handles locking natively, so no DynamoDB-equivalent is
needed.

## Day-to-day

From the repo root, the Makefile wraps the common operations:

```bash
make tf-init                                       # init providers + modules
make tf-plan ENV=dev TF_VAR_project_id=$PROJECT    # plan
make tf-apply ENV=dev                              # apply the latest plan
make tf-output                                     # api_url, image bases, etc.
make tf-destroy ENV=dev TF_VAR_project_id=$PROJECT # tear it all down
```

`ENV` defaults to `dev`. The `environment` variable gates resource names so
`dev`, `staging`, and `prod` can coexist in the same project without
collisions — though prod usually warrants its own project.

## Pushing images

After the first apply, Artifact Registry will be ready to receive images.
Authenticate Docker once per machine:

```bash
gcloud auth configure-docker $REGION-docker.pkg.dev
```

Then build + push (the image base comes from `terraform output`):

```bash
make stack-build
docker tag tendrill/api:local "$(terraform -chdir=infra/terraform output -raw api_image_base):$TAG"
docker push "$(terraform -chdir=infra/terraform output -raw api_image_base):$TAG"
```

Set `api_image_tag = $TAG` in your tfvars (or `-var`) and re-apply to roll
the Cloud Run service onto the new image.

## Sensitive variables

`api_jwt_secret` and `goldsky_webhook_secret` are flagged
`sensitive = true`. They land in Secret Manager and are surfaced to Cloud
Run as runtime-resolved env vars rather than written into the task
definition. The example tfvars only contains placeholder values; supply real
values via `TF_VAR_*` env vars, an out-of-tree tfvars file, or rotate the
Secret Manager versions directly after the first apply.

## What's intentionally not here

- Cloud DNS / managed certificate — add once the production domain is settled.
- Cloud Armor — wire when the API needs WAF rules.
- Workload Identity Federation for GitHub Actions — add when CI/CD is set up.
- Cloud Run autoscaling policies — start with `min/max_instances` and tune
  from real traffic.
- Per-environment GCP projects — recommended for prod; the variable
  validation already accepts any of `dev | staging | prod`.

# Terraform

AWS infrastructure for Tendril. The root module wires together five focused
sub-modules:

| Module     | What it provisions                                                              |
| ---------- | ------------------------------------------------------------------------------- |
| `network`  | VPC, public + private subnets across two AZs, IGW, single NAT, route tables     |
| `database` | RDS Postgres 16 in private subnets, password in Secrets Manager                 |
| `cache`    | ElastiCache Redis 7 replication group in private subnets                        |
| `ecr`      | ECR repositories for the `api` and `web` images                                 |
| `ecs`      | ECS Fargate cluster + service for the API, public-facing ALB, CloudWatch logs   |

The web app is expected to run on Vercel or a similar managed host (its image
is still built into ECR for parity, but no service is deployed by default).

## Bootstrap state (one-time, per AWS account)

```bash
aws s3 mb s3://tendrill-terraform-state --region us-east-1
aws s3api put-bucket-versioning \
  --bucket tendrill-terraform-state \
  --versioning-configuration Status=Enabled
aws dynamodb create-table \
  --table-name tendrill-terraform-locks \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1
```

Then uncomment the `backend "s3"` block in `backend.tf` and run
`make tf-init`.

## Day-to-day

From the repo root, the Makefile wraps the common operations:

```bash
make tf-init                  # init providers + modules
make tf-plan ENV=dev          # plan against the dev environment
make tf-apply ENV=dev         # apply the most recent plan
make tf-output                # show ALB DNS, ECR URLs, RDS/Redis endpoints
make tf-destroy ENV=dev       # tear it all down
```

`ENV` defaults to `dev`. The `environment` variable also gates resource names
and tags, so `dev`, `staging`, and `prod` can coexist in the same account
without collisions.

## Sensitive variables

Everything sensitive (`api_jwt_secret`, `goldsky_webhook_secret`) is declared
`sensitive = true` and should be supplied at apply time via `TF_VAR_*` env
vars, an out-of-tree tfvars file, or — preferably — pulled from AWS Secrets
Manager / SSM Parameter Store after the first apply. The example tfvars in
`terraform.tfvars.example` carries placeholder values only.

## What's intentionally not here

- Route 53 / ACM — add once the production domain is settled.
- WAF — add once endpoints are externally exposed.
- GitHub Actions OIDC role — wire when CI/CD is set up.
- Auto-scaling policies — start with `desired_count` and tune from real
  traffic.

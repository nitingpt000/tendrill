# Remote state. Uncomment and fill in once a GCS bucket exists (see
# infra/terraform/README.md for the one-shot bootstrap script). GCS handles
# locking natively, so no separate lock table is needed.
#
# terraform {
#   backend "gcs" {
#     bucket = "tendrill-terraform-state"
#     prefix = "tendrill/${terraform.workspace}"
#   }
# }

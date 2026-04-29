# Remote state. Uncomment and fill in once an S3 bucket + DynamoDB lock table
# exist (see infra/terraform/README.md for the bootstrap script).
#
# terraform {
#   backend "s3" {
#     bucket         = "tendrill-terraform-state"
#     key            = "tendrill/${terraform.workspace}/terraform.tfstate"
#     region         = "us-east-1"
#     dynamodb_table = "tendrill-terraform-locks"
#     encrypt        = true
#   }
# }

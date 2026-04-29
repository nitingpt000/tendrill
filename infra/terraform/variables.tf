variable "environment" {
  description = "Deployment environment (dev | staging | prod)."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be one of: dev, staging, prod."
  }
}

variable "project_id" {
  description = "Google Cloud project id (must already exist with billing enabled)."
  type        = string
}

variable "region" {
  description = "Primary GCP region for regional resources."
  type        = string
  default     = "us-central1"
}

variable "subnet_cidr" {
  description = "Primary CIDR block for the regional subnet."
  type        = string
  default     = "10.42.0.0/20"
}

variable "vpc_connector_cidr" {
  description = "CIDR block (/28) reserved for the Serverless VPC Access connector."
  type        = string
  default     = "10.42.16.0/28"
}

variable "private_services_cidr" {
  description = "CIDR block (/16 recommended) reserved for Cloud SQL private services peering."
  type        = string
  default     = "10.43.0.0/16"
}

variable "db_username" {
  description = "Application user for the Cloud SQL instance."
  type        = string
  default     = "tendril"
}

variable "db_name" {
  description = "Initial database name on the Cloud SQL instance."
  type        = string
  default     = "tendril"
}

variable "db_tier" {
  description = "Cloud SQL machine tier."
  type        = string
  default     = "db-f1-micro"
}

variable "db_disk_size_gb" {
  description = "Cloud SQL disk size in GB."
  type        = number
  default     = 20
}

variable "redis_tier" {
  description = "Memorystore Redis tier (BASIC | STANDARD_HA)."
  type        = string
  default     = "BASIC"

  validation {
    condition     = contains(["BASIC", "STANDARD_HA"], var.redis_tier)
    error_message = "redis_tier must be BASIC or STANDARD_HA."
  }
}

variable "redis_memory_size_gb" {
  description = "Memorystore Redis capacity in GB."
  type        = number
  default     = 1
}

variable "api_image_tag" {
  description = "Tag of the API image in Artifact Registry."
  type        = string
  default     = "latest"
}

variable "api_min_instances" {
  description = "Cloud Run minimum instance count for the API service."
  type        = number
  default     = 0
}

variable "api_max_instances" {
  description = "Cloud Run maximum instance count for the API service."
  type        = number
  default     = 4
}

variable "api_cpu" {
  description = "Cloud Run vCPU per instance (e.g. \"1\", \"2\")."
  type        = string
  default     = "1"
}

variable "api_memory" {
  description = "Cloud Run memory per instance (e.g. \"512Mi\", \"1Gi\")."
  type        = string
  default     = "1Gi"
}

variable "api_allow_public" {
  description = "Whether to grant roles/run.invoker to allUsers (public API)."
  type        = bool
  default     = true
}

variable "api_jwt_secret" {
  description = "JWT signing secret. Override per-environment via tfvars or env."
  type        = string
  default     = "change-me-in-tfvars"
  sensitive   = true
}

variable "goldsky_webhook_secret" {
  description = "HMAC secret used to verify Goldsky webhooks."
  type        = string
  default     = "change-me-in-tfvars"
  sensitive   = true
}

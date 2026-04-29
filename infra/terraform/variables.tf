variable "environment" {
  description = "Deployment environment (dev | staging | prod)."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be one of: dev, staging, prod."
  }
}

variable "aws_region" {
  description = "AWS region for all resources."
  type        = string
  default     = "us-east-1"
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC."
  type        = string
  default     = "10.42.0.0/16"
}

variable "azs" {
  description = "Availability zones to place subnets into."
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b"]
}

variable "db_username" {
  description = "Master username for the RDS instance."
  type        = string
  default     = "tendril"
}

variable "db_name" {
  description = "Initial database name on the RDS instance."
  type        = string
  default     = "tendril"
}

variable "db_instance_class" {
  description = "Instance class for the RDS Postgres instance."
  type        = string
  default     = "db.t4g.micro"
}

variable "db_allocated_storage_gb" {
  description = "Allocated storage in GB for the RDS instance."
  type        = number
  default     = 20
}

variable "redis_node_type" {
  description = "Node type for ElastiCache Redis."
  type        = string
  default     = "cache.t4g.micro"
}

variable "api_image_tag" {
  description = "Image tag for the API service in ECR."
  type        = string
  default     = "latest"
}

variable "api_desired_count" {
  description = "Desired number of API tasks."
  type        = number
  default     = 1
}

variable "api_cpu" {
  description = "Fargate CPU units for the API task (256 = 0.25 vCPU)."
  type        = number
  default     = 512
}

variable "api_memory" {
  description = "Fargate memory in MiB for the API task."
  type        = number
  default     = 1024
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

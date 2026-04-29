variable "name_prefix" {
  type = string
}

variable "aws_region" {
  type = string
}

variable "environment" {
  type = string
}

variable "vpc_id" {
  type = string
}

variable "public_subnet_ids" {
  type = list(string)
}

variable "private_subnet_ids" {
  type = list(string)
}

variable "db_security_group_id" {
  description = "Database security group to grant app-tier ingress to."
  type        = string
}

variable "cache_security_group_id" {
  description = "Cache security group to grant app-tier ingress to."
  type        = string
}

variable "api_image" {
  description = "Fully qualified ECR image (repository:tag)."
  type        = string
}

variable "api_desired_count" {
  type = number
}

variable "api_cpu" {
  type = number
}

variable "api_memory" {
  type = number
}

variable "database_url_secret" {
  description = "Secrets Manager ARN holding DATABASE_URL."
  type        = string
}

variable "redis_url_secret" {
  description = "Secrets Manager ARN holding REDIS_URL."
  type        = string
}

variable "jwt_secret" {
  type      = string
  sensitive = true
}

variable "goldsky_secret" {
  type      = string
  sensitive = true
}

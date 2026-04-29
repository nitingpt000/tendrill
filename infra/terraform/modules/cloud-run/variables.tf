variable "project_id" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "region" {
  type = string
}

variable "vpc_connector_id" {
  description = "Serverless VPC Access connector id."
  type        = string
}

variable "api_image" {
  description = "Fully qualified Artifact Registry image (base:tag)."
  type        = string
}

variable "api_min_instances" {
  type = number
}

variable "api_max_instances" {
  type = number
}

variable "api_cpu" {
  type = string
}

variable "api_memory" {
  type = string
}

variable "api_allow_public" {
  description = "Whether to bind allUsers to roles/run.invoker."
  type        = bool
}

variable "database_url_secret" {
  description = "Secret Manager secret id holding DATABASE_URL."
  type        = string
}

variable "redis_url_secret" {
  description = "Secret Manager secret id holding REDIS_URL."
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

variable "cloudsql_instance" {
  description = "Cloud SQL instance connection name (project:region:instance)."
  type        = string
}

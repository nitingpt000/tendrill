variable "project_id" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "region" {
  type = string
}

variable "network_id" {
  description = "VPC network self-link the Redis instance attaches to."
  type        = string
}

variable "tier" {
  description = "BASIC | STANDARD_HA"
  type        = string
}

variable "memory_size_gb" {
  type = number
}

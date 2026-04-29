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
  description = "VPC network self-link the Cloud SQL instance attaches to."
  type        = string
}

variable "private_vpc_connection" {
  description = "Pass-through dependency on the service-networking connection."
  type        = string
}

variable "db_username" {
  type = string
}

variable "db_password" {
  type      = string
  sensitive = true
}

variable "db_name" {
  type = string
}

variable "tier" {
  type = string
}

variable "disk_size_gb" {
  type = number
}

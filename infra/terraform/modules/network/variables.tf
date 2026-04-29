variable "project_id" {
  type = string
}

variable "name_prefix" {
  type = string
}

variable "region" {
  type = string
}

variable "subnet_cidr" {
  description = "CIDR block for the primary subnet."
  type        = string
}

variable "vpc_connector_cidr" {
  description = "CIDR block (/28) for the Serverless VPC Access connector."
  type        = string
}

variable "private_services_cidr" {
  description = "CIDR block reserved for Cloud SQL via service networking."
  type        = string
}

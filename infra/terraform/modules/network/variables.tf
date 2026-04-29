variable "name_prefix" {
  description = "Prefix applied to every resource name (e.g. tendrill-dev)."
  type        = string
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC."
  type        = string
}

variable "azs" {
  description = "Availability zones to place subnets in."
  type        = list(string)
}

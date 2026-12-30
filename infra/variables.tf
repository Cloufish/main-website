variable "location" {
  description = "Azure region. Only five offer Static Web Apps, and West Europe takes no new customers. Pages are served worldwide either way."
  type        = string
  default     = "eastus2"
}

variable "domain" {
  description = "Address of the site."
  type        = string
  default     = "www.cloufish.xyz"
}

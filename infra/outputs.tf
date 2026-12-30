output "default_host_name" {
  description = "Azure's own address for the site. The DNS record points here."
  value       = azurerm_static_web_app.website.default_host_name
}

output "domain_validation_token" {
  description = "Value of the TXT record that proves the domain is yours. Azure clears it once the domain is validated."
  value       = azurerm_static_web_app_custom_domain.root.validation_token
  sensitive   = true
}

output "deployment_token" {
  description = "Lets GitHub Actions deploy. Goes straight into a GitHub secret."
  value       = azurerm_static_web_app.website.api_key
  sensitive   = true
}

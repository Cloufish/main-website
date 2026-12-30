resource "azurerm_resource_group" "website" {
  name     = "rg-main-website"
  location = var.location
}

resource "azurerm_static_web_app" "website" {
  name                = "swa-main-website"
  resource_group_name = azurerm_resource_group.website.name
  location            = azurerm_resource_group.website.location

  sku_tier = "Free"
  sku_size = "Free"

  preview_environments_enabled = false

  lifecycle {
    # GitHub Actions deploys set these in Azure.
    ignore_changes = [repository_branch, repository_url]
  }
}

# Azure checks the DNS record while Terraform runs, so the record has to exist first.
resource "azurerm_static_web_app_custom_domain" "www" {
  static_web_app_id = azurerm_static_web_app.website.id
  domain_name       = var.domain
  validation_type   = "cname-delegation"
}

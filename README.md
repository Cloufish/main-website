# cloufish.xyz

My website. It shows the projects in [my profile README](https://github.com/Cloufish/Cloufish), in the same order and with the same words, plus more pictures of them.

## Change something

| What | Where |
|---|---|
| The projects, their descriptions, the introduction and the tools | `data/config.json` in [Cloufish/Cloufish](https://github.com/Cloufish/Cloufish). The site follows every morning, or right away with **Actions ▸ Site ▸ Run workflow** |
| Which pictures an app has, and the lines under them | `content.ts` |
| The pictures | `static/images`, as WebP |
| What the server rack lists | `content.ts` |
| Colours and layout | `static/style.css` |

GitHub pauses the morning run after 60 days without a commit. Its **Actions** page then has a button to turn it back on.

A project that is new in the README shows up here by itself, with its text and logo. To give it pictures, add them to `phones` (phone screens, in rows of five) or `walls` (everything else) in `content.ts`.

The drawings in `art` are copies from the profile README's `scripts`. If you change them there, copy them over.

## See it on your computer

You need [Deno](https://deno.com). In PowerShell:

```powershell
deno task build
deno task serve
```

`deno task update` gets the current projects, stars and releases first. `deno task test` runs the tests.

## Hosting

Azure Static Web Apps, set up like [the blog](https://github.com/Cloufish/blog/tree/main/infra). Terraform creates the site. GitHub Actions builds and uploads it on every push to `main`.

Never commit `backend.hcl` or anything from Terraform's state. This repo is public.

### 1. Create the site

The state goes into the same storage account as the blog's, in its own file. In PowerShell, from the root of this repo, with your copy of the blog next to it:

```powershell
az login
(Get-Content ..\blog\infra\backend.hcl) -replace 'blog\.tfstate', 'main-website.tfstate' | Set-Content -Encoding ascii infra\backend.hcl
Get-Content infra\backend.hcl
```

Check that `key` says `main-website.tfstate`. With the blog's key, Terraform would try to replace the blog. Then:

```powershell
cd infra
terraform init "-backend-config=backend.hcl"
terraform plan
terraform apply
```

`plan` should say `3 to add, 0 to change, 0 to destroy`. If it wants to change or destroy anything, stop.

### 2. Give GitHub the deployment token

In **Git Bash**, from the root of this repo:

```bash
terraform -chdir=infra output -raw deployment_token | gh secret set AZURE_STATIC_WEB_APPS_API_TOKEN -R Cloufish/main-website
```

Run the **Site** workflow, then check the site at the address from `terraform output -raw default_host_name`.

### 3. Prove the domain is yours

`cloufish.xyz` keeps sending people to the blog during this step.

1. Run `terraform output -raw domain_validation_token`.
2. In Cloudflare, add a `TXT` record with the name `@` and that value.
3. Wait until this shows `Ready`:

   ```powershell
   az staticwebapp hostname list -n swa-main-website -g rg-main-website -o table
   ```

### 4. Switch the domain over

In Cloudflare:

1. **DNS:** replace the `A`, `AAAA` or `CNAME` record named `@` with this one. Note down the old one first, and leave every other record alone.

   | Field | Value |
   |---|---|
   | Type | `CNAME` |
   | Name | `@` |
   | Target | the value of `terraform output -raw default_host_name` |
   | Proxy status | **DNS only** |

2. **Redirect rule:** it now sends both `cloufish.xyz` and `www.cloufish.xyz` to the blog. Take `cloufish.xyz` out, and send `www.cloufish.xyz` to `https://cloufish.xyz`.

Check it in a private window: browsers remember the old redirect to the blog.

To go back, restore the old `@` record and the old rule.

## Credits

Typefaces: IM Fell Great Primer, digitised by [Igino Marini](https://iginomarini.com/fell/), and [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans) by Huerta Tipográfica. Both are under the SIL Open Font License (`static/fonts`).

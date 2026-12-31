# www.cloufish.xyz

My website. It shows the projects in [my profile README](https://github.com/Cloufish/Cloufish), in the same order and with the same words, plus more pictures of them.

## Change something

| What | Where |
|---|---|
| The projects, their descriptions, the introduction and the tools | `data/config.json` in [Cloufish/Cloufish](https://github.com/Cloufish/Cloufish). The site follows every morning, or right away with **Actions ▸ Site ▸ Run workflow** |
| Which pictures an app has, and the lines under them | `content.ts` |
| The pictures | `static/images`, as WebP |
| What the server racks list | `content.ts` |
| Colours and layout | `static/style.css` |

GitHub pauses the morning run after 60 days without a commit. Its **Actions** page then has a button to turn it back on.

A project that is new in the README shows up here by itself, with its text and logo. If its repository is private, set `"private": true` there: it then gets no link and no stars. To give it pictures, add them to `phones` (phone screens, in rows of five) or `walls` (everything else) in `content.ts`.

The drawings in `art` are copies from the profile README's `scripts`. If you change them there, copy them over.

The clownfish at the end of the page and in the browser tab follows the README by itself. The icon for phones, `static/apple-touch-icon.png`, is a copy of the avatar, and `static/favicon-96x96.png` is the fish for older browsers. Replace those two by hand when the avatar changes.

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
terraform apply "-target=azurerm_static_web_app.website"
```

It should say `2 to add, 0 to change, 0 to destroy`. If it wants to change or destroy anything, stop. The domain comes in step 3.

### 2. Give GitHub the deployment token

Still in PowerShell, in the `infra` folder:

```powershell
gh secret set AZURE_STATIC_WEB_APPS_API_TOKEN -R Cloufish/main-website --body (terraform output -raw deployment_token)
```

Don't send the token through a `|` in PowerShell: that can add hidden characters. And check for a Terraform error above the green tick, because `gh` also saves an empty token without complaining.

Run the **Site** workflow, then check the site at the address from `terraform output -raw default_host_name`.

### 3. Connect the domain

The site lives at `www.cloufish.xyz`, and `cloufish.xyz` sends people there.

1. In Cloudflare, under **DNS**, change the record named `www` to this, or add it. Leave all the others alone.

   | Field | Value |
   |---|---|
   | Type | `CNAME` |
   | Name | `www` |
   | Target | the value of `terraform output -raw default_host_name` |
   | Proxy status | **DNS only** |

2. Under **Rules ▸ Redirect Rules**, remove `www.cloufish.xyz` from every rule, and send the bare domain to `www`:

   | Field | Value |
   |---|---|
   | Request URL (wildcard pattern) | `http*://cloufish.xyz/*` |
   | Target URL | `https://www.cloufish.xyz/${2}` |
   | Status code | `301` |
   | Preserve query string | on |

   The rule only works while the record named `@` is **Proxied**. Never use a wildcard for the hostname: it would also catch every other service on the domain.

3. Run `terraform plan` (`1 to add`), then `terraform apply`. It waits until Azure has checked the record.
4. Open <https://www.cloufish.xyz> in a private window, because browsers remember old redirects. The certificate can take a few minutes.

Don't detach a domain that is still `Validating`. Azure can take very long to let go of it. That is why the site isn't at the bare `cloufish.xyz`: it got stuck on the blog's site that way.

## Credits

Typefaces: IM Fell Great Primer, digitised by [Igino Marini](https://iginomarini.com/fell/), and [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans) and [Alegreya](https://github.com/huertatipografica/Alegreya) (only its digits) by Huerta Tipográfica. All are under the SIL Open Font License (`static/fonts`).

The exercise drawings in the Record to Fit pictures come from [Everkinetic](https://github.com/everkinetic/data) and [Workout Guide](https://github.com/bryllim/workout-guide) by Bryl Lim, both under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and [changed for the app](https://github.com/Cloufish/record-to-fit/blob/main/assets/exercises/drawings/LICENSE.md).

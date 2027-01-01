# Moving the site to GitHub Pages

The site runs on Render's free plan, and [three of its limits](https://render.com/docs/free) hold the site back:

- **It sleeps** after 15 minutes without a visit. The next visitor waits about a minute.
- **While it sleeps, Render answers `/robots.txt` itself, with "disallow all".** That tells Google and the others to stay away from every page.
- **It includes 5 GB of traffic a month.** Past that, Render charges the card on the account, or stops the site until the next month if there's none. A first visit to the home page is about 0.8 MB, and more when films play.

GitHub Pages is free for this repository, never sleeps, and allows about 100 GB a month. But it only serves files, so `bun run export` writes the whole site as files, and a workflow puts them on GitHub Pages.

Nothing below has been done yet. Until step 5, visitors notice nothing.

## Move

### 1. Look at the files on your own computer

```sh
bun run export
bun run files
```

Open http://localhost:44200. This is what GitHub Pages will serve. Press Ctrl+C to stop it.

### 2. Turn on GitHub Pages

1. On GitHub, open this repository's **Settings**, then **Pages** in the sidebar.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Under **Custom domain**, type `mockingbirdvoice.org` and press **Save**.

Do this before you touch the DNS, so nobody else can claim the domain on GitHub in between. The DNS check fails for now, and that's fine.

The domain has to be typed here. GitHub ignores the `CNAME` file when a workflow publishes the site.

### 3. Publish

The workflow has to be on `main` first. GitHub only shows the button for workflows that are there.

1. Open **Actions**, then **Publish to GitHub Pages**, then **Run workflow**, on `main`.
2. Wait for both jobs to turn green. It opens every page in Chrome before it publishes, and stops if one has a problem.

### 4. Look at it on GitHub, before visitors do

Don't judge it by the `github.io` address. The site is made for its own domain, so its styles and pictures don't load there.

This opens a separate Chrome on a Mac that gets the domain from GitHub, and changes nothing else:

```sh
open -na "Google Chrome" --args --user-data-dir=/tmp/pages-look \
  --host-resolver-rules="MAP mockingbirdvoice.org 185.199.108.153" http://mockingbirdvoice.org
```

No Chrome? Ask from the terminal. This should print `200` and the home page's title:

```sh
curl -s -w '\n%{http_code}\n' --resolve mockingbirdvoice.org:80:185.199.108.153 http://mockingbirdvoice.org/ | grep -oE '<title>[^<]+|^200$'
```

Chrome says "Not secure", because GitHub can only get a certificate after step 5. Everything else should look and work as it did in step 1.

### 5. Change the DNS records

Do this where the domain's DNS is managed (its name servers are GoDaddy's). Pick a quiet hour: until GitHub has its certificate, people may see a security warning.

If you can, set the TTL of the two old records to 10 minutes a few hours earlier. Then the change, and going back, reach people faster.

Take away:

| Type | Name | Value |
|---|---|---|
| A | `@` | `216.24.57.1` |
| CNAME | `www` | `mockingbird-website.onrender.com` |

Add:

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `nirjharbhattacharjee.github.io` |

Leave every other record alone. These values are from [GitHub's own page](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), so check there if it's been a while.

See whether the change has arrived:

```sh
dig +short mockingbirdvoice.org
dig +short www.mockingbirdvoice.org
```

### 6. Turn on HTTPS

Go back to **Settings**, then **Pages**. When the DNS check is green, tick **Enforce HTTPS**. GitHub says it can take up to 24 hours before you can. If it's stuck, press **Remove** next to the domain, type it again and press **Save**.

Then check the real thing:

```sh
bun run check --url https://mockingbirdvoice.org
```

### 7. Keep Render for a week

Leave the Render service as it is, so you can go back. When you're happy, delete it there.

## After the move

- Merging to `main` doesn't publish by itself. Run the workflow again each time the site should change.
- Browsers keep a file for 10 minutes, so a change can take that long to show.
- GitHub Pages allows a site of 1 GB and about 100 GB of visits a month. `bun run export` prints the site's size, and stops over 1 GB.

## Go back

1. Put the two old DNS records from step 5 back, and take away the nine new ones.
2. In **Settings**, then **Pages**, press **Remove** next to the custom domain.

Render gets the visitors back as soon as the DNS change reaches them. The server version is still in this repository and still works.

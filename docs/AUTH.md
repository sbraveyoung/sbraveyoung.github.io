# Auth: PAT → GitHub App migration

The deploy pipeline currently authenticates via `GH_PAT` — a fine-grained
Personal Access Token tied to one user account, used in two places:

1. In `sbraveyoung/blog`: dispatching `blog-update` events to `sbraveyoung/sbraveyoung.github.io` (`Contents: Write` on `sbraveyoung.github.io`).
2. In `sbraveyoung/sbraveyoung.github.io`: `deploy.yml` and `linkcheck.yml` checking out the private `sbraveyoung/blog` repository (`Contents: Read` on `sbraveyoung/blog`).

Simple, but three problems lurk:

1. **Single point of failure.** PAT expires, gets revoked, or owner's
   account is suspended — every deploy and link check stops silently.
2. **No per-repo audit trail.** Every Action run authenticates as the
   token owner; there's no "this run was the deploy bot" distinction.
3. **Token permissions are a union.** A fine-grained PAT with
   `Contents: Write` on N repos can write to any of those N. GitHub App
   installation tokens can be minted per-repo with minimal scope.

When the PAT starts pulling its weight, switch to a **GitHub App** with
installation tokens. Steps below.

## Steps

1. **Create the App** at https://github.com/settings/apps/new.
   - Name: `gobog-deploy` (or anything unique).
   - Homepage URL: anything (e.g. https://sbrave.cn).
   - Webhook: uncheck "Active".
   - Repository permissions:
     - **Contents: Read and write** (needed to dispatch to `sbraveyoung.github.io`; when minting tokens on `sbraveyoung.github.io` to read `sbraveyoung/blog`, request `permission-contents: read` and scope `repositories: blog`).
     - **Metadata: Read** (mandatory)
   - Where can this App be installed: "Only on this account".

2. **Install** the App on both repositories involved in the pipeline:
   - `sbraveyoung/sbraveyoung.github.io` (target of the `blog-update` dispatch from `sbraveyoung/blog`)
   - `sbraveyoung/blog` (private Markdown source checked out by `deploy.yml` and `linkcheck.yml` in `sbraveyoung.github.io`)
   - `gobog` continues to be fetched anonymously (public).

3. **Generate a private key** on the App's settings page; download the
   `.pem`.

4. **Add two repository secrets** (`GOBOG_APP_ID`, `GOBOG_APP_PEM`) to both
   `sbraveyoung/blog` and `sbraveyoung/sbraveyoung.github.io` (or as account/org
   secrets if applicable):

   | Name             | Value                                        |
   | ---------------- | -------------------------------------------- |
   | `GOBOG_APP_ID`   | numeric App ID                               |
   | `GOBOG_APP_PEM`  | entire `.pem` file contents (newlines intact)|

5. **Update `sbraveyoung/blog/.github/workflows/deploy.yml`** to mint
   an installation token scoped to `sbraveyoung.github.io`:

   ```yaml
   - name: Mint installation token
     id: app-token
     uses: actions/create-github-app-token@v1
     with:
       app-id: ${{ secrets.GOBOG_APP_ID }}
       private-key: ${{ secrets.GOBOG_APP_PEM }}
       owner: sbraveyoung
       repositories: sbraveyoung.github.io

   - name: Dispatch deploy event
     env:
       TOKEN: ${{ steps.app-token.outputs.token }}
     run: |
       curl -sSf -X POST \
         -H "Accept: application/vnd.github+json" \
         -H "Authorization: Bearer $TOKEN" \
         -H "X-GitHub-Api-Version: 2022-11-28" \
         https://api.github.com/repos/sbraveyoung/sbraveyoung.github.io/dispatches \
         -d '{"event_type":"blog-update","client_payload":{"sha":"${{ github.sha }}","ref":"${{ github.ref }}"}}'
   ```

6. **Update `sbraveyoung/sbraveyoung.github.io/.github/workflows/{deploy,linkcheck}.yml`**
   to mint a read-only installation token scoped only to `blog`:

   ```yaml
   - name: Mint private source read token
     id: blog-token
     uses: actions/create-github-app-token@v1
     with:
       app-id: ${{ secrets.GOBOG_APP_ID }}
       private-key: ${{ secrets.GOBOG_APP_PEM }}
       owner: sbraveyoung
       repositories: blog
       permission-contents: read

   - name: Checkout private Markdown source
     uses: actions/checkout@v4
     with:
       repository: sbraveyoung/blog
       ref: master
       path: _blog
       token: ${{ steps.blog-token.outputs.token }}
       persist-credentials: false
   ```

7. **Revoke the old PAT** at https://github.com/settings/tokens once
   both workflows are verified working through a full end-to-end deploy.

## Why we haven't done this yet

PATs are simpler and there's one author. The migration is worth doing
when any of these become true:

- You start having AI-coding agents commit on your behalf (bot identity
  becomes worth distinguishing).
- You want per-repo audit logs for compliance reasons.
- You don't want deploys to break the day you take a sabbatical from
  GitHub.

# Google Drive backup setup

The `google-drive-backup.yml` workflow creates a dated ZIP containing:
- A source snapshot of the exact commit that triggered the run.
- A Git bundle containing the repository's fetched refs and commit history.
- A small text file identifying the repository, ref, commit, and backup time.

It uploads the ZIP to `GEB Study Hub Backups` in Google Drive. Backups are additive; the workflow does not overwrite or delete older archives.

## One-time setup

### 1. Install and authorize rclone

On a trusted computer, install rclone from https://rclone.org/install/ and run:

```bash
rclone config
```

Create a new remote:
- Name: `gdrive`
- Storage: `Google Drive`
- Use your own Google OAuth client ID/secret if you have one; otherwise follow rclone's default-client flow.
- Choose the narrow `drive.file` access scope when offered.
- Complete the browser authorization using the Google account that should own the backups.
- Leave the root folder ID blank. The workflow creates its own dedicated backup folder.

Test the connection:

```bash
rclone lsd gdrive:
```

### 2. Add the GitHub Actions secret

Print the rclone remote configuration locally:

```bash
rclone config show
```

Copy the complete `[gdrive]` section, including its token, and add it as a repository Actions secret:

1. Open the GitHub repository.
2. Go to **Settings → Secrets and variables → Actions**.
3. Select **New repository secret**.
4. Name it exactly `RCLONE_CONFIG`.
5. Paste the complete `[gdrive]` section as the value and save.

Treat this configuration as a password. Do not commit it, paste it into issues, or share it in chat.

### 3. Run the first backup

Open **Actions → Google Drive repository backup → Run workflow**. After a successful run, check Google Drive for the `GEB Study Hub Backups` folder.

## Automation schedule

- Every push to a branch creates a dated backup.
- A daily backup of the default branch runs at 00:30 Bangladesh time (UTC+6).
- A manual **Run workflow** option is available in GitHub Actions.

## Security and recovery notes

- The workflow has read-only repository permissions and uses the Google Drive OAuth token only for the upload step.
- The workflow does not back up GitHub Actions secrets, Vercel/Netlify environment variables, or files excluded from Git.
- Browser-based study progress stored in localStorage is not part of the repository; keep using the app's JSON export/import for that data.
- To restore source files, extract `source.tar.gz` from a backup ZIP. To restore Git history, use the included `repository-history.bundle` with `git clone repository-history.bundle`.
- Keep the Google OAuth token private. If it is revoked or expires, reauthorize the `gdrive` rclone remote and replace the `RCLONE_CONFIG` secret.

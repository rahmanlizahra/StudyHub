# Temporary local account recovery

`recover-local-test-account.js` is a temporary interactive utility for recovering a local test account. It is not an API endpoint.

From the `server/` directory, run:

```powershell
node scripts/recover-local-test-account.js
```

Enter the account email when prompted. Enter and confirm the new password at the hidden prompts. Before connecting, the script restricts `DB_SERVER` to exactly `localhost`, `127.0.0.1`, or `::1`; it then verifies inside the transaction that the connected database is `StudyHub`. It locks and checks for exactly one matching account, hashes the new password with bcryptjs (12 rounds), and updates only `Users.PasswordHash` for that `UserID` in a transaction. Any error rolls the transaction back. It does not print passwords or hashes.

After recovery, test login through the normal StudyHub login form. Once login succeeds, remove `server/scripts/recover-local-test-account.js`; this procedure is intentionally temporary and is not a general password-reset feature.

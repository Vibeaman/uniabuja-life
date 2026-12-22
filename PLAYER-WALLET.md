# Player transfers — online beta

Only virtual naira moves between verified Supabase accounts. Solo cash, savings, NPC names and temporary chat nicknames have no authority here. This first version gives each account ₦5,000 once and allows transfers up to ₦1,000,000. There is no cash-out, solo import, or automatic conversion into the local gameplay balance. Review starter credit and anti-abuse limits before public rollout. Use an invite-only test project with pre-created verified test accounts to prevent signup farming.

## Enable a preview

1. Apply `supabase/migrations/202612220001_player_wallet.sql` to a dedicated development Supabase project. Keep campus_wallet private. Expose only the public RPC through the Data API.
2. Enable email sign-in and set Site URL to the game origin. The default email link uses PKCE. Open it in the same browser within an hour. Custom SMTP is needed for non-team addresses. If template editing is available, include `{{ .Token }}` for manual code entry. Use test accounts you control. The app keeps the access token in memory. Reopening the page requires a new sign-in.
3. Run `supabase/tests/player_wallet.sql` before registering usernames, using two verified test users without wallets. This transaction rolls back. Check access with signed-in clients as well.
4. The production build uses the Uniabujalife public URL and publishable key. For a separate test project set both Vercel preview variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (sb_publishable_ prefix). Never expose a secret key or service role. Redeploy. Local dev keeps these entries hidden unless configured. No user access tokens are persisted in the game save.
5. For a dedicated preview, set the test project Site URL to the preview origin. In two browser profiles, open Phone → OPay → Send game money. Claim separate usernames. Verify a ₦700 transfer leaves ₦4,300 and ₦5,700 after refreshing. Check both histories. Confirm a rejected or cancelled transfer leaves balances unchanged. Try two concurrent sends of ₦3,000 from the same ₦4,300 account. Only one should succeed.

A pending transfer request ID is kept in session storage for retries in the same tab. After closing the tab check recent activity before initiating a new transfer. Wallet history shows the last 20 transfers. Usernames are permanent and searchable by exact handle. Account deletion requires a ledger retention workflow because transfers reference both accounts.

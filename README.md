# Dawnmark setup
1. Create a project at supabase.com and run `schema.sql` in the SQL editor.
2. Put the project URL and anon key into `URL_` and `KEY` in `index.html`. Never put the AI key there.
3. `supabase link --project-ref YOUR_REF`
4. `supabase secrets set ANTHROPIC_API_KEY=your-key`
5. `supabase functions deploy coach`
6. Host `index.html` on Netlify, Vercel or similar, and set that address as the Site URL under Supabase Authentication.

## Test before relying on it (not yet run)
- Sign up, save a day, sign out and back in.
- With a second account, confirm none of the first account's data or photos appear.
- Skip a rest day and a gym day; only the gym day should reset the gym streak.
- Ask the coach a question.

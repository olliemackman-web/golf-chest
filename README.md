# Golf Chest

An idle golf game. Hit balls on the driving range, earn coins and keys for distance,
open chests for gear, and upgrade your chest, persona and caddy.

No build step: open `index.html` in a browser (or serve the folder with any static host).
Progress saves to the browser's local storage.

- `index.html` – page layout
- `style.css` – styling
- `sprites.js` – pixel-art sprites, drawn in code
- `game.js` – all game data, balance numbers and logic
- `cloud.js` – accounts and cloud saves
- `config.js` – where the Supabase URL and key go

## Accounts (optional)

With `config.js` blank the game has no login and saves on the device only.
To turn on accounts, create a free project at https://supabase.com and then:

1. **SQL Editor** → run:

   ```sql
   create table public.saves (
     user_id uuid primary key references auth.users on delete cascade,
     name text,
     data jsonb not null,
     updated_at timestamptz default now()
   );
   alter table public.saves enable row level security;
   create policy "own save" on public.saves for all
     using (auth.uid() = user_id) with check (auth.uid() = user_id);
   ```

2. **Authentication → Sign In / Providers → Email** → turn **Confirm email** off.
3. **Project Settings → API** → copy the Project URL and the `anon` public key into `config.js`.

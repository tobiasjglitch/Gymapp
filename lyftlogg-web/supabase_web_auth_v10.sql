begin;

alter table public.profiles
  add column if not exists auth_user_id uuid references auth.users(id) on delete restrict;

create unique index if not exists profiles_auth_user_id_idx
  on public.profiles(auth_user_id)
  where auth_user_id is not null;

-- The browser is only allowed to authenticate. All training data remains
-- private and is read by the server after it verifies the access token and
-- resolves the matching profile.
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.exercises from anon, authenticated;
revoke all on table public.program_exercises from anon, authenticated;
revoke all on table public.workouts from anon, authenticated;
revoke all on table public.workout_sets from anon, authenticated;
revoke all on table public.workout_drafts from anon, authenticated;

commit;

-- Link each existing profile only after its Auth user has been created:
-- update public.profiles
-- set auth_user_id = (select id from auth.users where email = 'person@example.com')
-- where name = 'Tobias';

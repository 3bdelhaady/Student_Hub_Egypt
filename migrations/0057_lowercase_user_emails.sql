-- Sign-in looks an address up in its lowercased form and then refuses any row whose stored
-- address differs only by case, so an account saved as StudentAffairs@studenthub.test can
-- never sign in. Store every address the way the sign-in path compares it. Rows whose
-- lowercased form is already taken are left alone so the unique index cannot trip the build.
UPDATE "user" AS u
SET email = lower(u.email), updated_at = now()
WHERE u.email <> lower(u.email)
  AND NOT EXISTS (SELECT 1 FROM "user" AS other WHERE other.email = lower(u.email));

-- Even-semester courses include half credits. Numeric preserves all existing integer values.
alter table public.subject_grade_config alter column credits type numeric using credits::numeric;

-- Keep the existing owner, bucket and two-folder restrictions for both course lists.
alter policy "Study images: upload own files"
on storage.objects
with check (
  bucket_id = 'study-planner-images'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and owner_id = (select auth.uid())::text
  and array_length(storage.foldername(name), 1) = 2
  and (storage.foldername(name))[2] in (
    'EC-201', 'EC-202', 'EC-203', 'EO-201', 'MA-201', 'MO-201', 'EO-103', 'HLM',
    'EC-204', 'EC-211', 'EC-241', 'EC-271', 'EC-272', 'EC-273', 'EC-291', 'ME-101', 'ME-105'
  )
);

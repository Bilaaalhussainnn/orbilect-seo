-- Apply before deploying the staffing form/server update. Additive, nullable for existing and non-staffing enquiries.
-- An enquiry acknowledgement is NOT a signed staffing agreement or marketing consent.
alter table public.orbilect_leads
  add column if not exists policy_acknowledgement jsonb;
comment on column public.orbilect_leads.policy_acknowledgement is
  'Server-validated staffing enquiry acknowledgement: exact statement and policy versions. Receipt time is orbilect_leads.created_at. Not contract acceptance or blanket consent.';
-- Existing service_role-only access and RLS remain unchanged. No public write policy or new grants.

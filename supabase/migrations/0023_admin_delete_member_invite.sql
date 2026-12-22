-- Let an administrator remove an invitation that has not been used.
-- Apply after 0022_admin_update_member_invite.sql.

create or replace function public.admin_delete_member_invite(
	p_invite_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
	existing public.member_invites;
begin
	if auth.uid() is null then
		raise exception 'Not authenticated';
	end if;

	if not public.is_admin() then
		raise exception 'Only an administrator can delete an invitation';
	end if;

	select *
	into existing
	from public.member_invites
	where id = p_invite_id
	for update;

	-- A used invitation is part of that member's history and stays.
	if not found or existing.accepted_at is not null then
		raise exception 'That invitation has already been used or no longer exists';
	end if;

	delete from public.member_invites
	where id = p_invite_id;

	insert into public.audit_logs (
		actor_id,
		action,
		entity_type,
		entity_id,
		old_data,
		new_data
	)
	values (
		auth.uid(),
		'member.invite.delete',
		'member_invites',
		existing.id,
		jsonb_build_object('email_domain', split_part(existing.email, '@', 2)),
		null
	);

	return existing.id;
end;
$$;

revoke all on function public.admin_delete_member_invite(uuid) from public, anon;
grant execute on function public.admin_delete_member_invite(uuid) to authenticated;

notify pgrst, 'reload schema';

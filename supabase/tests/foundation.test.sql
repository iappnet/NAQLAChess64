begin;
create extension if not exists pgtap with schema extensions;
select plan(9);
insert into auth.users(id, aud, role, email, is_anonymous) values
('11111111-1111-4111-8111-111111111111','authenticated','authenticated','p0-test-a@example.invalid',false),
('22222222-2222-4222-8222-222222222222','authenticated','authenticated','p0-test-b@example.invalid',true);
select is((select count(*) from public.profiles where id in ('11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222')),2::bigint,'trigger creates profiles');
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',true);
select is((select count(*) from public.profiles),1::bigint,'owner sees only own row');
select lives_ok($$update public.profiles set display_name='Test player',locale='en' where id='11111111-1111-4111-8111-111111111111'$$,'owner can edit');
select is((select display_name from public.profiles),'Test player','update persisted');
select is_empty($$update public.profiles set display_name='bad' where id='22222222-2222-4222-8222-222222222222' returning id$$,'cross-user update blocked');
select throws_ok($$update public.profiles set locale='xx'$$,'23514',null,'locale constraint');
select throws_ok($$update public.profiles set id='33333333-3333-4333-8333-333333333333'$$,'42501',null,'id immutable');
reset role;
set local role anon;
select throws_ok($$select * from public.profiles$$,'42501',null,'unauthenticated read denied');
reset role;
delete from auth.users where id='11111111-1111-4111-8111-111111111111';
select is((select count(*) from public.profiles where id='11111111-1111-4111-8111-111111111111'),0::bigint,'cascade on account deletion');
select * from finish();
rollback;

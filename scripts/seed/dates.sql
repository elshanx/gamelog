select setseed(0.42);

create temp table seeded on commit drop as
  select id, username from users where email::text like '%@seed.example.test';

update users u set created_at = now() - (20 + random() * 400) * interval '1 day'
from seeded s where s.id = u.id;

with bounds as (
  select l.id, case when g.release_date <= current_date then greatest(u.created_at, g.release_date::timestamptz) else u.created_at end as earliest
  from logs l join seeded s on s.id = l.user_id join users u on u.id = l.user_id join games g on g.id = l.game_id
), picked as (
  select id, earliest + (1 - random() ^ 2) * (now() - earliest) as at from bounds
)
update logs l set created_at = p.at, updated_at = p.at, played_at = case when l.status = 'played' then p.at end
from picked p where p.id = l.id;

update logs set updated_at = now() - random() * interval '30 hours'
where id in (
  select distinct on (l.user_id) l.id from logs l join seeded s on s.id = l.user_id
  where l.review <> '' and s.username in (
    'html_injector', 'rtl_player', 'bartholomew_featherstonehaugh', 'wwwwwwwwwwwwwwwwwwwwwwwwwwwwww', 'emoji_party'
  )
  order by l.user_id, l.id
);

update follows f set created_at = greatest(a.created_at, b.created_at) + random() * (now() - greatest(a.created_at, b.created_at))
from users a, users b
where a.id = f.follower_id and b.id = f.followee_id
  and (a.id in (select id from seeded) or b.id in (select id from seeded));

update log_likes ll set created_at = greatest(l.updated_at, u.created_at) + random() * (now() - greatest(l.updated_at, u.created_at))
from logs l, users u
where l.id = ll.log_id and u.id = ll.user_id and u.id in (select id from seeded);

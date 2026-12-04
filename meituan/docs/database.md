# 数据库文档（学号 24002120626 · 孙溢周）

<!--
姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
-->

数据库：自建后端使用本地 JSON 文件 `db/store.json`（路径 A），包含 `users`、`merchants`、`dishes`、`orders` 四个集合。
下方 SQL 为原 Supabase 数据模型，保留作建表结构、字段类型、约束与统计视图的参考。

## 实体关系

```
auth.users 1 ─── 1 syz_user_profile
syz_merchant 1 ─── n syz_dish
syz_merchant 1 ─── n syz_order
syz_dish     1 ─── n syz_order
auth.users   1 ─── n syz_order
```

## 数据量

| 集合 | 测试数据条数 |
|---|---|
| users | 2（管理员 1 条、普通用户 1 条） |
| merchants | 8 |
| dishes | 16 |
| orders | 6 |

## 完整 SQL（按执行顺序）

```sql
-- ============================================================
-- 姓名：孙溢周 | 学号：24002120626 | 时间：2026-12-01 | 大模型：DeepSeek-V4.1-Flash
-- 功能：美团外卖三级项目数据库建表、权限策略、统计视图与测试数据
-- 说明：在 Supabase SQL Editor 中按顺序整段执行即可重建
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- 1. 用户资料（与 auth.users 一对一） ----------
create table if not exists public.syz_user_profile (
  id         uuid primary key references auth.users (id) on delete cascade,
  nickname   text not null default '新用户',
  phone      text,
  avatar     text default 'images/avatar/default.png',
  role       text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

-- ---------- 2. 商家 ----------
create table if not exists public.syz_merchant (
  id            bigserial primary key,
  name          text not null,
  category      text not null,
  city          text not null default '大连',
  rating        numeric(2, 1) not null default 4.8,
  monthly_sales integer not null default 0,
  delivery_fee  numeric(4, 2) not null default 0,
  min_order     numeric(6, 2) not null default 0,
  delivery_time integer not null default 30,
  banner        text default 'images/shops/shop-01.jpg',
  intro         text,
  status        text not null default 'open' check (status in ('open', 'closed')),
  created_at    timestamptz not null default now()
);

-- ---------- 3. 菜品 ----------
create table if not exists public.syz_dish (
  id          bigserial primary key,
  merchant_id bigint not null references public.syz_merchant (id) on delete cascade,
  name        text not null,
  category    text not null,
  price       numeric(6, 2) not null,
  origin_price numeric(6, 2),
  image       text default 'images/dishes/dish-01.jpg',
  intro       text,
  sales       integer not null default 0,
  status      text not null default 'on' check (status in ('on', 'off')),
  created_at  timestamptz not null default now()
);

-- ---------- 4. 订单 ----------
create table if not exists public.syz_order (
  id          bigserial primary key,
  user_id     uuid references auth.users (id) on delete set null,
  merchant_id bigint not null references public.syz_merchant (id) on delete cascade,
  dish_id     bigint not null references public.syz_dish (id) on delete cascade,
  qty         integer not null default 1 check (qty > 0),
  amount      numeric(8, 2) not null,
  address     text not null default '大连东软信息学院',
  status      text not null default 'pending' check (status in ('pending', 'paid', 'delivering', 'done', 'cancel')),
  created_at  timestamptz not null default now()
);

-- ---------- 5. 索引 ----------
create index if not exists syz_idx_dish_merchant on public.syz_dish (merchant_id);
create index if not exists syz_idx_order_user on public.syz_order (user_id);
create index if not exists syz_idx_order_created on public.syz_order (created_at desc);

-- ---------- 6. 注册后自动建资料 ----------
create or replace function public.syz_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.syz_user_profile (id, nickname)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nickname', '新用户'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists syz_on_auth_user_created on auth.users;
create trigger syz_on_auth_user_created
after insert on auth.users
for each row execute function public.syz_handle_new_user();

-- ---------- 7. 行级安全（RLS） ----------
alter table public.syz_user_profile enable row level security;
alter table public.syz_merchant     enable row level security;
alter table public.syz_dish         enable row level security;
alter table public.syz_order        enable row level security;

-- 用户只能读写自己的资料
drop policy if exists syz_profile_self on public.syz_user_profile;
create policy syz_profile_self on public.syz_user_profile
  for all to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- 商家 / 菜品：匿名可读
drop policy if exists syz_merchant_read on public.syz_merchant;
create policy syz_merchant_read on public.syz_merchant
  for select to anon, authenticated using (true);

drop policy if exists syz_dish_read on public.syz_dish;
create policy syz_dish_read on public.syz_dish
  for select to anon, authenticated using (true);

-- 管理员可增删改（依赖 syz_user_profile.role = 'admin'）
drop policy if exists syz_merchant_admin on public.syz_merchant;
create policy syz_merchant_admin on public.syz_merchant
  for all to authenticated
  using (exists (select 1 from public.syz_user_profile p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.syz_user_profile p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists syz_dish_admin on public.syz_dish;
create policy syz_dish_admin on public.syz_dish
  for all to authenticated
  using (exists (select 1 from public.syz_user_profile p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.syz_user_profile p where p.id = auth.uid() and p.role = 'admin'));

-- 订单：登录用户看自己的，管理员看全部
drop policy if exists syz_order_read on public.syz_order;
create policy syz_order_read on public.syz_order
  for select to authenticated
  using (user_id = auth.uid()
         or exists (select 1 from public.syz_user_profile p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists syz_order_insert on public.syz_order;
create policy syz_order_insert on public.syz_order
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists syz_order_admin on public.syz_order;
create policy syz_order_admin on public.syz_order
  for all to authenticated
  using (exists (select 1 from public.syz_user_profile p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.syz_user_profile p where p.id = auth.uid() and p.role = 'admin'));

-- ---------- 8. 统计视图（仪表盘数据来源） ----------
create or replace view public.syz_stat_category as
select category as name, count(*)::int as total
from public.syz_dish
group by category
order by total desc;

create or replace view public.syz_stat_daily as
select to_char(d.day, 'MM-DD') as day,
       coalesce(count(o.id), 0)::int as orders,
       coalesce(sum(o.amount), 0)::numeric(10, 2) as amount
from generate_series(current_date - interval '6 day', current_date, interval '1 day') as d(day)
left join public.syz_order o on date_trunc('day', o.created_at) = d.day
group by d.day
order by d.day;

grant select on public.syz_stat_category to anon, authenticated;
grant select on public.syz_stat_daily to anon, authenticated;

-- ---------- 9. 测试数据 ----------
insert into public.syz_merchant (name, category, city, rating, monthly_sales, delivery_fee, min_order, delivery_time, banner, intro)
values
  ('老碗面·手擀面', '面食', '大连', 4.9, 2380, 2.00, 15.00, 28, 'images/shops/shop-01.jpg', '手工擀面，现煮现做，招牌牛肉面汤底熬足六小时。'),
  ('川味小厨', '川菜', '大连', 4.7, 1960, 3.00, 20.00, 32, 'images/shops/shop-02.jpg', '地道川味，麻辣鲜香，水煮鱼与回锅肉是回头客必点。'),
  ('轻食日记', '轻食', '大连', 4.8, 880, 0.00, 18.00, 25, 'images/shops/shop-03.jpg', '低卡轻食，糙米鸡胸配时蔬，热量与营养都标在菜单上。'),
  ('炭火烤肉饭', '快餐', '大连', 4.6, 3120, 2.50, 12.00, 22, 'images/shops/shop-04.jpg', '炭火现烤，酱汁微甜，一份烤肉饭配溏心蛋。'),
  ('鲜果茶铺', '饮品', '大连', 4.9, 4260, 0.00, 10.00, 18, 'images/shops/shop-05.jpg', '当季鲜果现切现打，少糖去冰可选，出杯快。'),
  ('深夜食堂·粥铺', '夜宵', '大连', 4.5, 760, 1.50, 15.00, 35, 'images/shops/shop-06.jpg', '营业到凌晨两点，皮蛋瘦肉粥配小菜，暖胃。'),
  ('东北饺子馆', '面食', '大连', 4.8, 1540, 2.00, 15.00, 26, 'images/shops/shop-07.jpg', '现包现煮，酸菜猪肉馅料足，蘸料免费。'),
  ('沙拉研究所', '轻食', '大连', 4.7, 640, 2.00, 20.00, 28, 'images/shops/shop-08.jpg', '八种基底自由搭配，酱汁单独包装。')
on conflict do nothing;

insert into public.syz_dish (merchant_id, name, category, price, origin_price, image, intro, sales)
values
  (1, '招牌红烧牛肉面', '面食', 26.00, 32.00, 'images/dishes/dish-01.jpg', '牛腱肉慢炖三小时，汤浓面弹，配青菜与卤蛋。', 1280),
  (1, '番茄鸡蛋面', '面食', 18.00, 22.00, 'images/dishes/dish-02.jpg', '番茄熬成沙，酸甜开胃，少油不腻。', 860),
  (2, '水煮鱼片', '川菜', 48.00, 58.00, 'images/dishes/dish-03.jpg', '黑鱼现片，麻辣汤底，附豆芽与宽粉。', 720),
  (2, '回锅肉盖饭', '川菜', 32.00, 38.00, 'images/dishes/dish-04.jpg', '二刀肉配蒜苗，豆瓣酱香浓，下饭。', 940),
  (3, '糙米鸡胸沙拉', '轻食', 28.00, 32.00, 'images/dishes/dish-05.jpg', '糙米、鸡胸、玉米、紫甘蓝，附油醋汁。', 460),
  (3, '牛油果三明治', '轻食', 22.00, 26.00, 'images/dishes/dish-06.jpg', '全麦吐司夹牛油果与鸡蛋，饱腹感强。', 380),
  (4, '炭火烤肉饭', '快餐', 24.00, 28.00, 'images/dishes/dish-07.jpg', '烤肉刷酱现烤，配溏心蛋与海苔碎。', 2120),
  (4, '照烧鸡腿饭', '快餐', 22.00, 26.00, 'images/dishes/dish-08.jpg', '整只去骨鸡腿，照烧汁收得浓。', 1780),
  (5, '满杯百香果', '饮品', 15.00, 18.00, 'images/dishes/dish-09.jpg', '百香果加青柠，酸甜解腻，可去冰。', 3260),
  (5, '杨枝甘露', '饮品', 19.00, 23.00, 'images/dishes/dish-10.jpg', '芒果、西柚、西米，椰浆打底。', 2680),
  (6, '皮蛋瘦肉粥', '夜宵', 16.00, 20.00, 'images/dishes/dish-11.jpg', '米粒熬开花，皮蛋与瘦肉给的量足。', 620),
  (6, '锅贴小份', '夜宵', 14.00, 18.00, 'images/dishes/dish-12.jpg', '底部焦脆，一份六只，配醋碟。', 540),
  (7, '酸菜猪肉水饺', '面食', 24.00, 28.00, 'images/dishes/dish-13.jpg', '现包现煮，一份十五只，皮薄馅大。', 1080),
  (7, '三鲜蒸饺', '面食', 22.00, 26.00, 'images/dishes/dish-14.jpg', '虾仁、韭黄、鸡蛋三鲜馅，蒸制不油。', 760),
  (8, '凯撒鸡肉沙拉', '轻食', 30.00, 36.00, 'images/dishes/dish-15.jpg', '罗马生菜配帕玛森与烤鸡胸，酱汁单独装。', 420),
  (8, '南瓜浓汤', '轻食', 16.00, 20.00, 'images/dishes/dish-16.jpg', '南瓜与淡奶油慢煮，口感绵密。', 300)
on conflict do nothing;

insert into public.syz_order (merchant_id, dish_id, qty, amount, address, status)
values
  (1, 1, 1, 26.00, '大连东软信息学院 A3 宿舍', 'done'),
  (1, 2, 2, 36.00, '大连东软信息学院 A3 宿舍', 'done'),
  (2, 3, 1, 48.00, '大连东软信息学院 B2 宿舍', 'paid'),
  (3, 5, 1, 28.00, '大连东软信息学院 C1 宿舍', 'delivering'),
  (4, 7, 2, 48.00, '大连东软信息学院 A1 宿舍', 'done'),
  (5, 9, 3, 45.00, '大连东软信息学院 图书馆', 'done'),
  (6, 11, 1, 16.00, '大连东软信息学院 A3 宿舍', 'pending'),
  (7, 13, 1, 24.00, '大连东软信息学院 B1 宿舍', 'cancel')
on conflict do nothing;


```

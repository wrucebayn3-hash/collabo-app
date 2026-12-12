import json
import os

with open("data/seed.json", "r", encoding="utf-8") as f:
    seed = json.load(f)


def sql_str(v):
    if v is None:
        return "NULL"
    return "'" + str(v).replace("'", "''") + "'"


def sql_arr(items):
    return "ARRAY[" + ",".join(sql_str(x) for x in items) + "]::text[]"


lines = [
    "-- Generated from data/seed.json via scripts/gen_supabase_seed.py",
    "begin;",
]

for b in seed["brands"]:
    lines.append(
        f"insert into public.users (id, role, name, avatar_url, location, languages) values "
        f"({sql_str(b['id'])}, 'brand', {sql_str(b['company_name'])}, "
        f"{sql_str('https://api.dicebear.com/9.x/initials/svg?seed=' + b['company_name'])}, "
        f"{sql_str(b['city'])}, ARRAY['en','ar']) on conflict (id) do nothing;"
    )
    lines.append(
        f"insert into public.brand_profiles (user_id, company_name, industry, website) values "
        f"({sql_str(b['id'])}, {sql_str(b['company_name'])}, {sql_str(b['industry'])}, {sql_str(b['website'])}) "
        f"on conflict (user_id) do nothing;"
    )

for c in seed["creators"]:
    lines.append(
        f"insert into public.users (id, role, name, avatar_url, location, languages) values "
        f"({sql_str(c['id'])}, 'creator', {sql_str(c['name'])}, {sql_str(c['avatar'])}, "
        f"{sql_str(c['location']['city'])}, {sql_arr(c['languages'])}) on conflict (id) do nothing;"
    )
    platforms = json.dumps([
        {
            "platform": c["platform"],
            "handle": c["handle"],
            "followers": c["followers"],
            "engagement_rate": c["engagement_rate"],
        }
    ])
    aud = json.dumps(c["audience_locations"])
    lines.append(
        f"insert into public.creator_profiles (user_id, bio, niches, platforms, followers, engagement_rate, audience_locations, verified_stats, permit_number, permit_verified, starting_price) values "
        f"({sql_str(c['id'])}, {sql_str(c['niches'][0] + ' creator in ' + c['location']['city'])}, "
        f"{sql_arr(c['niches'])}, {sql_str(platforms)}::jsonb, {c['followers']}, {c['engagement_rate']}, "
        f"{sql_str(aud)}::jsonb, {str(c['verified_stats']).lower()}, {sql_str(c['permit_number'])}, "
        f"{str(c['permit_verified']).lower()}, {c['starting_price_aed']}) on conflict (user_id) do nothing;"
    )
    for idx, pkg in enumerate(c["packages"], 1):
        lines.append(
            f"insert into public.packages (id, creator_id, title, deliverables, price, turnaround_days) values "
            f"({sql_str(c['id'] + '_pkg' + str(idx))}, {sql_str(c['id'])}, {sql_str(pkg['title'])}, "
            f"{sql_str(pkg['title'])}, {pkg['price_aed']}, {pkg['turnaround_days']}) on conflict (id) do nothing;"
        )

for j in seed["jobs"]:
    lines.append(
        f"insert into public.jobs (id, brand_id, title, description, niche, deliverables, budget_min, budget_max, location, language, status) values "
        f"({sql_str(j['id'])}, {sql_str(j['brand_id'])}, {sql_str(j['title'])}, "
        f"{sql_str('Campaign for ' + j['title'])}, {sql_str(j['niche'])}, {sql_str(j['deliverables'])}, "
        f"{j['budget_min']}, {j['budget_max']}, {sql_str(j['location'])}, {sql_str(j['language'])}, 'open') "
        f"on conflict (id) do nothing;"
    )

for d in seed["deals"]:
    lines.append(
        f"insert into public.deals (id, brand_id, creator_id, amount, status, escrow_state) values "
        f"({sql_str(d['id'])}, {sql_str(d['brand_id'])}, {sql_str(d['creator_id'])}, {d['amount_aed']}, "
        f"{sql_str(d['status'])}, {sql_str(d['escrow'])}) on conflict (id) do nothing;"
    )

lines.append("commit;")

os.makedirs("supabase", exist_ok=True)
with open("supabase/seed.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(lines) + "\n")

print(f"Wrote supabase/seed.sql with {len(lines)} lines.")

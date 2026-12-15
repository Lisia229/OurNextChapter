import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const db = new PGlite();
const [a, b, c] = [1, 2, 3].map(
    (n) => "00000000-0000-4000-a000-00000000000" + n,
);
await db.exec(`
    create role authenticated;
    create role anon;
    create schema auth;
    create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);
    insert into auth.users values ('${a}','a@example.org',now()), ('${b}','b@example.org',null), ('${c}','c@example.org',now());
    create function auth.uid() returns uuid language sql as
        $$ select current_setting('test.uid')::uuid $$;
    grant usage on schema auth to authenticated;
`);
await db.exec(await readFile("supabase/schema.sql", "utf8"));
await db.exec(
    `insert into chapter_private.partners values (1,'a@example.org'),(2,'b@example.org'); set role anon;`,
);
const read = "select revision,payload from chapter_plan where id=1";
const write = `update chapter_plan set payload='{"version":2}' where id=1 and revision=0 returning revision`;
await assert.rejects(db.query(read), /permission denied/);
await assert.rejects(db.query(write), /permission denied/);
await db.exec(`set role authenticated; set test.uid='${c}'`);
assert.equal((await db.query(read)).rows.length, 0);
assert.equal((await db.query(write)).rows.length, 0);
await db.exec(`set test.uid='${a}'`);
assert.equal((await db.query(write)).rows[0].revision, 1);
await assert.rejects(
    db.query(`update chapter_private.partners set email='c@example.org'`),
    /permission denied/,
);
await assert.rejects(db.query("delete from chapter_plan"), /permission denied/);
await db.exec(`set test.uid='${b}'`);
assert.equal((await db.query(read)).rows.length, 0);
await db.exec(
    `reset role; update auth.users set email_confirmed_at=now() where id='${b}'; set role authenticated;`,
);
assert.equal((await db.query(read)).rows[0].payload.version, 2);
assert.equal((await db.query(write)).rows.length, 0);
assert.equal(
    (await db.query(write.replace("revision=0", "revision=1"))).rows[0]
        .revision,
    2,
);
await db.close();
console.log(
    "PASS: anonymous, third party, partners, immutable access list and stale updates",
);

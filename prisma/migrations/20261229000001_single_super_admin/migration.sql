-- Keep one Super Admin: the oldest active one. Others become Admin.
INSERT INTO "UserRole" ("userId", "roleId")
SELECT ur."userId", a."id" FROM "UserRole" ur
JOIN "Role" s ON s."id" = ur."roleId" AND s."key" = 'super_admin'
JOIN "Role" a ON a."key" = 'admin'
WHERE ur."userId" <> (SELECT u."id" FROM "UserRole" x JOIN "Role" r ON r."id" = x."roleId" JOIN "User" u ON u."id" = x."userId"
    WHERE r."key" = 'super_admin'
    ORDER BY (u."accountRole" = 'ADMIN' AND u."status" = 'ACTIVE') DESC, u."createdAt", u."id" LIMIT 1)
ON CONFLICT DO NOTHING;

DELETE FROM "UserRole"
WHERE "roleId" IN (SELECT "id" FROM "Role" WHERE "key" = 'super_admin')
    AND "userId" <> (SELECT u."id" FROM "UserRole" x JOIN "Role" r ON r."id" = x."roleId" JOIN "User" u ON u."id" = x."userId"
    WHERE r."key" = 'super_admin'
    ORDER BY (u."accountRole" = 'ADMIN' AND u."status" = 'ACTIVE') DESC, u."createdAt", u."id" LIMIT 1);

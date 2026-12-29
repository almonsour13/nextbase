-- System permissions and protected roles. Existing administrators keep full access.
INSERT INTO "Permission" ("id","key","category","name","updatedAt") VALUES ('sys_users.view','users.view','Users','View users',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Permission" ("id","key","category","name","updatedAt") VALUES ('sys_users.manage','users.manage','Users','Manage users',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Permission" ("id","key","category","name","updatedAt") VALUES ('sys_users.export','users.export','Users','Export accounts',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Permission" ("id","key","category","name","updatedAt") VALUES ('sys_admins.view','admins.view','Administrators','View administrators',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Permission" ("id","key","category","name","updatedAt") VALUES ('sys_admins.manage','admins.manage','Administrators','Manage administrators',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Permission" ("id","key","category","name","updatedAt") VALUES ('sys_roles.view','roles.view','Roles','View roles',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Permission" ("id","key","category","name","updatedAt") VALUES ('sys_roles.manage','roles.manage','Roles','Create, edit and delete roles',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Permission" ("id","key","category","name","updatedAt") VALUES ('sys_roles.assign','roles.assign','Roles','Assign roles',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Permission" ("id","key","category","name","updatedAt") VALUES ('sys_permissions.view','permissions.view','Permissions','View permissions',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Permission" ("id","key","category","name","updatedAt") VALUES ('sys_permissions.manage','permissions.manage','Permissions','Create, edit and delete permissions',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Permission" ("id","key","category","name","updatedAt") VALUES ('sys_activity.view','activity.view','Activity','View activity',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Role" ("id","key","name","description","updatedAt") VALUES ('sys_super_admin','super_admin','Super Admin','Unrestricted access, including permissions added later. Cannot be changed.',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "Role" ("id","key","name","description","updatedAt") VALUES ('sys_admin','admin','Admin','Everyday administration: users and read-only access to settings.',now()) ON CONFLICT ("key") DO NOTHING;
INSERT INTO "RolePermission" ("roleId","permissionId") SELECT r."id",p."id" FROM "Role" r, "Permission" p WHERE r."key"='admin' AND p."key" IN ('users.view','users.manage','users.export','admins.view','roles.view','permissions.view','activity.view') ON CONFLICT DO NOTHING;
INSERT INTO "UserRole" ("userId","roleId") SELECT u."id",r."id" FROM "User" u, "Role" r WHERE u."accountRole"='ADMIN' AND r."key"='super_admin' ON CONFLICT DO NOTHING;

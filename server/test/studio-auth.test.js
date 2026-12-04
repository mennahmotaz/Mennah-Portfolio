import test from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
process.env.JWT_SECRET ||= "x".repeat(64);
process.env.MONGODB_URI ||= "mongodb://localhost/testing";
const {default:Admin}=await import("../src/models/admin.js");
const {changePassword}=await import("../src/controllers/auth.controller.js");
const {requireAdmin}=await import("../src/middleware/auth.middleware.js");
const {env}=await import("../src/config/env.js");
test("verify current password, rotate session and reject old token",async t=>{
  const admin=new Admin({email:"admin@example.org",passwordHash:await bcrypt.hash("old-password",4)});
  t.mock.method(Admin,"findById",()=>({select:async()=>admin}));
  const res={code:200,status(n){this.code=n;return this;},set(){return this;},json(x){return x;},cookie(name,value){this.token=value;},clearCookie(){}};
  const req={admin:{id:admin.id},body:{currentPassword:"wrong",newPassword:"correct-new-password"}};
  t.mock.method(Admin,"findOneAndUpdate",async(filter,update)=>{
    assert.equal(filter.passwordHash,admin.passwordHash);admin.passwordHash=update.$set.passwordHash;
    admin.sessionVersion+=update.$inc.sessionVersion;return admin;
  });
  await changePassword(req,res);assert.equal(res.code,403);
  const old=jwt.sign({role:"admin"},env.JWT_SECRET,{subject:admin.id,issuer:"mennah-portfolio",audience:"mennah-portfolio-admin"});
  req.body.currentPassword="old-password";
  await changePassword(req,res);assert.ok(await bcrypt.compare(req.body.newPassword,admin.passwordHash));
  await requireAdmin({cookies:{[env.COOKIE_NAME]:old}},res,()=>assert.fail("Old session accepted"));
  assert.equal(res.code,401);
  let ok=false;
  await requireAdmin({cookies:{[env.COOKIE_NAME]:res.token}},res,()=>{ok=true;});
  assert.ok(ok);
});

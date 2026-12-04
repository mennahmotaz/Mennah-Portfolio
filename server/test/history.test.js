import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Portfolio from "../src/models/portfolio.js";
import Revision from "../src/models/portfolioRevision.js";
import { saveDraft, restoreRevision, publishPortfolio } from "../src/controllers/portfolio.controller.js";
import { defaultPortfolioContent } from "../src/config/portfolioDefaults.js";

test("prune legacy and new history, restore complete published snapshot to draft, reject stale or expired choices", async t => {
  const adminId = new mongoose.Types.ObjectId();
  const doc = new Portfolio({draft: defaultPortfolioContent, published: defaultPortfolioContent, draftVersion: 8, publishedVersion: 8});
  const rows = ["draft", "published"].flatMap(type => Array.from({length: 7}, (_, i) => ({
    _id: new mongoose.Types.ObjectId(), type, version: i+1, content: doc[type].toObject()
  })));
  const response = {statusCode:200, set(){ return this; }, status(n){ this.statusCode=n; return this; }, json(body){return body;}};
  t.mock.method(mongoose.connection, "transaction", fn => fn({}));
  t.mock.method(Portfolio, "findOne", () => ({ session: async () => doc }));
  t.mock.method(doc, "save", async () => doc);
  t.mock.method(Revision, "updateOne", async (filter, update) => {
    if (!rows.some(r => r.type === filter.type && r.version === filter.version)) rows.push({_id:new mongoose.Types.ObjectId(), ...update.$setOnInsert});
  });
  t.mock.method(Revision, "create", async ([data]) => rows.push({_id:new mongoose.Types.ObjectId(), ...data}));
  t.mock.method(Revision, "findOne", filter => ({
    sort(){return this;}, skip(n){this.index=n;return this;}, select(){return this;}, session(){return this;},
    lean(){return filter._id ? rows.find(r => String(r._id) === filter._id) : rows.filter(r => r.type===filter.type).sort((a,b)=>b.version-a.version)[this.index];}
  }));
  t.mock.method(Revision, "deleteMany", async filter => {
    for(let i=rows.length-1;i>=0;i--) if(rows[i].type===filter.type && rows[i].version<filter.version.$lt) rows.splice(i,1);
  });
  const invoke = (fn, body, id) => fn({body, params:{id},admin:{id:adminId}},response);
  for(let i=0;i<6;i++){
    const content=structuredClone(defaultPortfolioContent);
    content.profile.name="Artist "+i;
    assert.ok((await invoke(saveDraft,{expectedVersion:doc.draftVersion,content})).success);
    assert.ok((await invoke(publishPortfolio,{expectedDraftVersion:doc.draftVersion})).success);
    for(const type of ["draft","published"]) assert.equal(rows.filter(r=>r.type===type).length,5);
  }
  const chosen=rows.find(r=>r.type==="published");
  const live=doc.published.toObject();
  const restored=await invoke(restoreRevision,{expectedVersion:14},String(chosen._id));
  assert.equal(restored.draftVersion,15);
  assert.deepEqual(doc.draft.toObject(),chosen.content);
  assert.deepEqual(doc.published.toObject(),live);
  assert.equal(rows.length,10);
  await invoke(restoreRevision,{expectedVersion:14},String(chosen._id));
  assert.equal(response.statusCode,409);
  await invoke(restoreRevision,{expectedVersion:15},String(new mongoose.Types.ObjectId()));
  assert.equal(response.statusCode,404);
});

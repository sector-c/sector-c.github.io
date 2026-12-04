const assert=require('node:assert/strict'), c=require('./codec');
const {bitOrder,vectors}=require('./cross-implementation-fixtures.json');
for(const v of vectors){
  const n=c.parseName(v.name);
  assert.deepEqual([...n],v.bytes);
  for(let i=0;i<bitOrder.length;i++){
    assert.equal(c.encode(n,bitOrder[i]),v.passwords[i]);
    assert.deepEqual(c.decode(v.passwords[i],n),{mask:bitOrder[i],key:0,version:0});
  }
  assert.deepEqual(c.parseName(c.displayName(n)),n);
}
for(const [ch,byte] of Object.entries(c.nativeTable)){
  assert.equal(c.parseName(ch)[0],byte);
  assert.equal(c.displayName(c.parseName(ch)),ch);
}
assert.deepEqual([...c.parseName('FGB')],[65,66,61,0,0,0,0,0,0]);
const old=c.parseName('43 4F 42 52 41 00 00 00 00','hex');
assert.equal(c.encode(old,255),'ZBEXCKAOI');
assert.throws(()=>c.decode('ZBEXCKAOW',old),/checksum/);
assert.throws(()=>c.decode('ZBEXCKAOI',c.parseName('COBRA')),/nameMismatch/);
assert.throws(()=>c.parseName('ABCDEFGHIJ'),/nameLength/);
assert.throws(()=>c.parseName(''),/nameLength/);
assert.throws(()=>c.parseName('漢'),/nameCharacter/);
assert.throws(()=>c.parseName('COBRA','ascii'),/nameMode/);
assert.throws(()=>c.parseName('0011','hex'),/nameHex/);
assert.throws(()=>c.displayName(new Uint8Array(9).fill(255)),/nameCharacter/);
assert.throws(()=>c.generateSelected(old,[]),/selectOne/);
assert.throws(()=>c.generateSelected(old,[3]),/selectOne/);
assert.equal(c.generateSelected(old,bitOrder).length,8);
assert.equal(c.generateSelected(old,[1,2],{combined:true})[0].mask,3);
for(const n of [c.parseName('COBRA'),new Uint8Array(9),new Uint8Array(9).fill(255),Uint8Array.from([0,1,2,3,4,5,6,7,8])])for(let mask=0;mask<256;mask++){const key=mask*17&255,version=mask%4;assert.deepEqual(c.decode(c.encode(n,mask,key,version),n),{mask,key,version})}
console.log('PASS: '+vectors.length*bitOrder.length+' cross-implementation vectors, '+Object.keys(c.nativeTable).length+' characters, 1024 round trips, selection and rejection tests.');

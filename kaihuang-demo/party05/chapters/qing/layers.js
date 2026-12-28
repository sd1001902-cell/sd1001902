// Keep the 16 surface regions intact. Water geometry uses the same world units.
for (const [key,arity] of Object.entries({free:2,snap:2,move:4,clear:4,path:4})){
  const surface=QGeo[key];
  QGeo[key]=(...a)=>a[arity]?QDeep[key](...a):surface(...a);
}

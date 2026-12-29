// 在 05 初始化之前隔离所有角色、设置与备份。刷新会丢弃整局。
function xiongStorage(){
 const db=new Map();
 return {
   get length(){return db.size},
   key:i=>[...db.keys()][i]??null,
   getItem:k=>db.get(String(k))??null,
   setItem:(k,v)=>{db.set(String(k),String(v))},
   removeItem:k=>db.delete(String(k)),
   clear:()=>db.clear()
 }
}
const localStorage=xiongStorage(),sessionStorage=xiongStorage(),indexedDB=undefined;
const fetch=async()=>{throw Error('独立试玩不访问网络')};

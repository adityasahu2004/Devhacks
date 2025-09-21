const { PrismaClient } = require('./node_modules/@prisma/client');
async function main(){
  const p = new PrismaClient();
  try{
    const rows = await p.syllabusItem.findMany({ orderBy: { createdAt: 'desc' }, take: 20 });
    console.log('rows:', rows.length);
    console.log(rows);
  }catch(e){
    console.error(e);
    process.exitCode = 1;
  }finally{
    await p.$disconnect();
  }
}
main();

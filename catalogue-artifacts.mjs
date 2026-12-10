import fs from 'node:fs';
export function writeCatalogueArtifacts(data){
 const docs=JSON.parse(fs.readFileSync('sources/documents.json','utf8'));
 const byFile=new Map(docs.map(d=>[d.file,d]));
 const report=JSON.parse(fs.readFileSync('import-report.json','utf8'));
 const keys=['id','name','model','brand','series','category','equipment','description','summary','imageFile','variants','datasheet','verification','issues','sourceUrl'];
 const products=data.products.map(p=>({...Object.fromEntries(keys.map(k=>[k,p[k]])),documents:p.documents.filter(d=>d.status==='family-matched').map(d=>({...d,pagesText:byFile.get(d.file).pages.map(({page,text,method})=>({page,text,method}))}))}));
 const docsMap={};
 for(const d of docs)docsMap[d.file]=d.pages.map(({page,text,method})=>({page,text,method}));
 const liteProducts=data.products.map(p=>({...Object.fromEntries(keys.map(k=>[k,p[k]])),documents:p.documents.filter(d=>d.status==='family-matched').map(d=>({...d,pagesText:[]}))}));
 fs.writeFileSync('dist/assets/catalogue-index.json',JSON.stringify({updatedAt:report.checkedAt,products}));
 fs.writeFileSync('dist/assets/catalogue-lite.json',JSON.stringify({updatedAt:report.checkedAt,products:liteProducts}));
 fs.writeFileSync('dist/assets/catalogue-docs.json',JSON.stringify(docsMap));
 fs.writeFileSync('dist/assets/import-report.json',JSON.stringify(report,null,2)+'\n');
}

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
export async function GET(){
 const archive=await readFile(join(process.cwd(),'src/app/sample-edgeos-trading-landing-page/atlas/download/atlas.zip'));
 return new Response(new Uint8Array(archive),{headers:{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="edgeos-atlas.zip"'}});
}

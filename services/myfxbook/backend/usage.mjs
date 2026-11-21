import {AuthError} from './auth.mjs';
const NATIVE=Symbol('native-statement');
// Domain-facing D1 adapter. Missing platform counters remain null, never estimated.
export function track(database,maxQueries=40) {
  let queries=0,reads=0,writes=0,unknownReads=false,unknownWrites=false;
  function count(n=1){if(queries+n>maxQueries)throw new AuthError('query-budget',429);queries+=n;}
  function collect(result){const m=result?.meta;if(Number.isSafeInteger(m?.rows_read)&&m.rows_read>=0)reads+=m.rows_read;else unknownReads=true;if(Number.isSafeInteger(m?.rows_written)&&m.rows_written>=0)writes+=m.rows_written;else unknownWrites=true;return result;}
  async function execute(n,operation){
    count(n); // Rejection before execution does not invalidate previously measured totals.
    try{return await operation();}catch(error){unknownReads=true;unknownWrites=true;throw error;}
  }
  const db={prepare(sql){let native=database.prepare(sql);const statement={
    get [NATIVE](){return native;},
    bind(...params){native=native.bind(...params);return statement;},
    async first(column){return execute(1,async()=>{const result=collect(await native.all());const row=result.results?.[0];return row?(column?row[column]:row):null;});},
    async all(){return execute(1,async()=>collect(await native.all()));},
    async run(){return execute(1,async()=>collect(await native.run()));}
  };return statement;},async batch(statements){return execute(statements.length,async()=>{const results=await database.batch(statements.map(s=>s[NATIVE]));if(!Array.isArray(results)||results.length!==statements.length)throw new Error('incomplete-database-batch');results.forEach(collect);return results;});}};
  return {db,snapshot(){return {queries,rowsRead:unknownReads?null:reads,rowsWritten:unknownWrites?null:writes};}};
}

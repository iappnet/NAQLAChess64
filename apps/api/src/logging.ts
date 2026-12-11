// SPDX-License-Identifier: AGPL-3.0-or-later
// Fixed schema: no request headers, query strings, exception messages or user data.
export type LogLevel='info'|'warn'|'error';
export type LogEvent='expected_qa_rejection'|'upstream_timeout'|'upstream_failure'|'unexpected_api_failure'|'security_denied'|'upstream_unavailable';
export type LogStage='routing'|'diagnostics'|'auth'|'database'|'validation';
export type LogRecord={level:LogLevel;event:LogEvent;requestId:string;route:string;stage:LogStage;status:number;kind?:'TypeError'|'TimeoutError'|'AbortError'|'Error'|'Unknown'};
export type LogSink=(record:LogRecord)=>void;
export const writeLog:LogSink=record=>console[record.level](JSON.stringify(record));
export function errorKind(error:unknown):NonNullable<LogRecord['kind']>{
 const name=error instanceof Error?error.name:'';
 return name==='TypeError'||name==='TimeoutError'||name==='AbortError'||name==='Error'?name:'Unknown';
}
export function classifyFailure(error:unknown,stage:LogStage,expectedFixture:boolean):Pick<LogRecord,'level'|'event'|'kind'>{
 const kind=errorKind(error);
 if(expectedFixture&&stage==='auth'&&kind==='TypeError')return {level:'info',event:'expected_qa_rejection',kind};
 if((stage==='auth'||stage==='database'||stage==='diagnostics')&&(kind==='TimeoutError'||kind==='AbortError'))return {level:'warn',event:'upstream_timeout',kind};
 if(stage==='auth'||stage==='database'||stage==='diagnostics')return {level:'error',event:'upstream_failure',kind};
 return {level:'error',event:'unexpected_api_failure',kind};
}

// A valid empty audit, not absence of output, is required. No advisory ignores.
export function evaluateAudit(report) {
  if (!report || typeof report !== 'object' || report.error || !report.metadata || !report.metadata.vulnerabilities || !report.advisories || typeof report.advisories !== 'object' || Array.isArray(report.advisories)) return {pass:false,reason:'Missing or malformed audit result'};
  const counts = report.metadata.vulnerabilities;
  for (const severity of ['low','moderate','high','critical']) {
    if (!Number.isInteger(counts[severity]) || counts[severity] < 0) return {pass:false,reason:'Invalid severity count'};
  }
  const entries = Object.values(report.advisories);
  const count = Object.values(counts).reduce((sum,n)=>sum+(Number.isInteger(n)&&n>=0?n:0),0);
  if (count || entries.length) return {pass:false,reason:`${count} findings; ${entries.length} distinct advisories`,counts};
  if (!Number.isInteger(report.metadata.totalDependencies) || report.metadata.totalDependencies <= 0) return {pass:false,reason:'Audit did not cover a nonempty dependency graph'};
  return {pass:true,reason:'No reported advisories',counts};
}

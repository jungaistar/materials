export const meta = {
  name: 'review-team',
  description: '바뀐 코드를 관점별로 검토하고 지적마다 반박 검증한다',
  phases: [{ title: '검토' }, { title: '검증' }],
}
const FINDINGS = { type: 'object', required: ['findings'], properties: {
  findings: { type: 'array', items: { type: 'object',
    required: ['title', 'file', 'line', 'severity', 'evidence'], properties: {
      title: { type: 'string' }, file: { type: 'string' }, line: { type: 'integer' },
      severity: { type: 'string', enum: ['높음', '중간', '낮음'] },
      evidence: { type: 'string' } } } } } }
const VERDICT = { type: 'object', required: ['status', 'reason'], properties: {
  status: { type: 'string', enum: ['confirmed', 'refuted', 'uncertain'] },
  reason: { type: 'string' } } }

const results = await pipeline(args.tasks,
  t => agent(`${args.diffPath} 의 변경 가운데 다음 파일만 검토하라: ${t.files.join(', ')}`,
    { agentType: t.agentType, label: `검토:${t.key}`, phase: '검토', schema: FINDINGS })
    .then(r => r ? r.findings.map(f => ({ ...f, perspective: t.key })) : null),
  list => list === null ? null : parallel(list.map(f => () =>
    agent(`다음 지적을 반박해 보고 판정하라: ${JSON.stringify(f)}`,
      { agentType: 'review-verifier', label: `검증:${f.file}:${f.line}`, phase: '검증', schema: VERDICT })
      .then(v => ({ ...f, verdict: v })))))

const failed = args.tasks.filter((_, i) => !results[i]).map(t => t.key)
const all = results.filter(Boolean).flat().filter(Boolean)
const pick = s => all.filter(f => f.verdict?.status === s)
const ORDER = { '높음': 0, '중간': 1, '낮음': 2 }
const merged = new Map()
for (const f of pick('confirmed')) {
  const k = `${f.file}:${f.line}`
  const prev = merged.get(k)
  if (!prev) { merged.set(k, { ...f, notes: [`${f.perspective}: ${f.title}`] }); continue }
  prev.notes.push(`${f.perspective}: ${f.title}`)
  if (ORDER[f.severity] < ORDER[prev.severity]) prev.severity = f.severity
}
const confirmed = [...merged.values()].sort((a, b) => ORDER[a.severity] - ORDER[b.severity])
const unchecked = all.filter(f => !f.verdict)
log(`지적 ${all.length}건: 통과 ${pick('confirmed').length} · 반박 ${pick('refuted').length} · 판단 보류 ${pick('uncertain').length} · 미검증 ${unchecked.length} · 실패한 관점 ${failed.length}`)
return { confirmed, uncertain: pick('uncertain'), unchecked, refuted: pick('refuted'), failed }

export const meta = {
  name: 'content-research',
  description: '자료 묶음마다 주장을 뽑고 주장마다 반박 검증한다',
  phases: [{ title: '조사' }, { title: '검증' }],
}
const CLAIMS = { type: 'object', required: ['claims'], properties: {
  claims: { type: 'array', items: { type: 'object',
    required: ['text', 'source', 'quote'], properties: {
      text: { type: 'string' }, source: { type: 'string' }, quote: { type: 'string' } } } } } }
const VERDICT = { type: 'object', required: ['status', 'reason'], properties: {
  status: { type: 'string', enum: ['confirmed', 'refuted', 'uncertain'] },
  reason: { type: 'string' } } }

const results = await pipeline(args.axes,
  a => agent(`${args.topic} 글에 쓸 주장을 ${a.files.join(', ')} 에서만 뽑아라`,
    { agentType: 'researcher', label: `조사:${a.key}`, phase: '조사', schema: CLAIMS }),
  (r, a) => parallel((r?.claims ?? []).map(c => () =>
    agent(`다음 주장을 출처 원문과 대조해 반박부터 시도하고 판정하라: ${JSON.stringify(c)}`,
      { agentType: 'fact-checker', label: `검증:${a.key}`, phase: '검증', schema: VERDICT })
      .then(v => ({ ...c, axis: a.key, verdict: v })))))

const all = results.filter(Boolean).flat().filter(Boolean)
const confirmed = all.filter(c => c.verdict?.status === 'confirmed')
log(`묶음 ${args.axes.length}개 · 주장 ${all.length}건 중 confirmed ${confirmed.length}건 · 미검증 ${all.filter(c => !c.verdict).length}건`)
return { all }

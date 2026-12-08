export const meta = {
  name: 'lesson-intro-panel',
  description: '단원 도입 시안 여러 개를 심사해 최종안을 쓴다',
  phases: [{ title: '시안' }, { title: '심사' }, { title: '종합' }],
}
const angles = args.angles?.length ? args.angles
  : ['질문으로 여는', '생활 사례로 여는', '짧은 활동으로 여는']

phase('시안')
const drafts = (await parallel(angles.map(a => () =>
  agent(`${a} 단원 도입 활동 시안을 독립적으로 써라: ${args.brief}`,
    { label: `시안:${a}`, phase: '시안' })))).filter(Boolean)
log(`시안 ${angles.length}개 중 ${drafts.length}개를 만들었습니다.`)
if (!drafts.length) return { error: '완성된 시안이 없습니다.' }

phase('심사')   // 모든 시안을 서로 견주므로 parallel 로 기다린다
const SCORE = { type: 'object', required: ['scores'], properties: {
  scores: { type: 'array', items: { type: 'object',
    required: ['index', 'score', 'evidence'], properties: {
      index: { type: 'integer' }, score: { type: 'number' },
      evidence: { type: 'string' } } } } } }
const judged = (await parallel(Array.from({ length: args.judgeCount ?? 3 }, (_, j) => () =>
  agent(`학습목표와 맞는가 · 정해진 시간 안에 끝나는가 · 준비물이 현실적인가를 기준으로 시안마다 10점 만점 점수를 주고 시안의 문장을 근거로 들어라.\n수업 조건: ${args.brief}\n${drafts.map((d, i) => `[${i}] ${d}`).join('\n---\n')}`,
    { label: `심사:${j}`, phase: '심사', schema: SCORE })))).filter(Boolean)
if (!judged.length) return { error: '완료된 심사 결과가 없습니다.', drafts }

phase('종합')
const ranked = drafts.map((_, i) => {
  const s = judged.flatMap(r => r.scores.filter(x => x.index === i).map(x => x.score))
  return { index: i, average: s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0 }
})
const winner = ranked.reduce((best, x) => x.average > best.average ? x : best).index
const final = await agent(`최고점 시안을 바탕으로 최종안을 써라. 다른 시안의 장점도 필요한 곳에 더하라.\n수업 조건: ${args.brief}\n최고점 시안:\n${drafts[winner]}\n심사평:\n${JSON.stringify(judged)}`,
  { phase: '종합' })
return { angles, drafts, judged, ranked, winner, final }

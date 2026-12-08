export const meta = {
  name: 'mail-reply-run',
  description: '유형별 답장 초안을 쓰고 검토한다',
  phases: [{ title: '초안' }, { title: '검토' }],
}

const REVIEW = { type: 'object', required: ['status', 'issues'], properties: {
  status: { type: 'string', enum: ['pass', 'fix'] },
  issues: { type: 'array', items: { type: 'string' } } } }

const results = await pipeline(args.items,
  g => agent(`${g.label} 유형 메일 ${g.files.join(', ')} 의 답장 초안을 _workspace/02_drafter_${g.label}.md 에 써줘`,
    { label: `초안:${g.label}`, phase: '초안', agentType: 'drafter' }).then(r => r && g),
  g => g && agent(`_workspace/02_drafter_${g.label}.md 를 원본 메일과 대조해 검토해줘`,
    { label: `검토:${g.label}`, phase: '검토', agentType: 'reviewer', schema: REVIEW })
    .then(v => v && { label: g.label, review: v }))

const done = results.filter(Boolean)
log(`유형 ${args.items.length}개 중 ${done.length}개 검토 완료`)
return { done }

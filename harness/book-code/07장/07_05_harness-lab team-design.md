# 팀 설계표 — [주간 고객 문의 답장]

검토일: [YYYY-MM-DD]

| 역할 | 받는 것 | 남기는 것 | tools | 재사용 |
|---|---|---|---|---|
| classifier | inbox/*.txt | _workspace/01_classifier_labels.md | Read, Write, Edit, Glob | 새로 만듦 |
| drafter | 01_classifier_labels.md + inbox/*.txt | _workspace/02_drafter_replies.md | Read, Write, Edit, Glob | 새로 만듦 |
| reviewer | 02_drafter_replies.md | 반환 메시지(파일 안 씀) | Read, Grep, Glob | 3장 reviewer 를 넓힘 |

스킬: reply-style(문체 · 금지 약속) · [mail-reply-orchestrator](순서)
사람이 맡는 일: 보내기 전 마지막 확인

## 다섯 원칙 점검
| 원칙 | 결과 | 고친 것 |
|---|---|---|
| 1 나누고 합치기 | [통과] | [유형 확인 역할을 classifier 에 합침] |
| 2 작게 | [3명] | [맞춤법 담당 대신 reviewer 확인 항목에 추가] |
| 3 입출력 약속 | [경로 일치] | [형식 줄 추가] |
| 4 생성 · 검토 분리 | [reviewer 읽기 전용] | [되돌리는 횟수 최대 2회] |
| 5 재사용 | [reviewer 넓힘] | [description 에 답장 검토 조건 추가] |

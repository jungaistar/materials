# API 계약 — 문의하기

## 공통
- 필드 이름은 camelCase 로 쓴다(createdAt).
- 오류 응답은 { "error": { "field": "[필드 이름]", "message": "[안내 문장]" } } 하나로 쓴다.

## POST /api/inquiries — 문의 보내기
- 요청: { "name": string, "email": string, "message": string }
- 성공 201: { "id": string, "createdAt": string }
- 입력 오류 400: 공통 오류 모양. 검사 규칙은 requirements.md 3절과 같다.

## GET /api/inquiries — 문의 목록(관리자)
- 성공 200: { "items": [ { "id", "name", "email", "message", "createdAt" } ] }
  - 배열을 바로 돌려주지 않는다. 화면은 items 를 꺼내 쓴다.
- 관리자가 아니면 403

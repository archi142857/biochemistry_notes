// 배포(server.yml)가 부른다: GitHub Secrets 중 있는 로그인 열쇠만 골라 wrangler secret bulk 파일로 쓴다.
// 값은 화면에 찍지 않고 이름만 알린다.
import { writeFileSync } from "node:fs";

const NAMES = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "KAKAO_REST_KEY", "KAKAO_CLIENT_SECRET", "KAKAO_ADMIN_KEY", "KAKAO_APP_ID"];
const out = {};
for (const k of NAMES) if (process.env[k]) out[k] = process.env[k];
const file = process.argv[2];
if (!file) throw new Error("파일 경로가 필요합니다");
writeFileSync(file, JSON.stringify(out), { mode: 0o600 });
console.log(Object.keys(out).length ? `넣을 열쇠: ${Object.keys(out).join(", ")}` : "넣을 열쇠 없음");

import { lang } from './i18n.js';
import KO from './relations.json';

// 챔피언 사이의 관계 설명 { Garen: { Lux: { label: '여동생', desc: '...' }, ... }, ... }
// 영어일 때만 영어 파일을 더 받는다. (en/relations.json 은 relations.json 과 모양이 같다)
export const RELATIONS = lang === 'en' ? (await import('./en/relations.json')).default : KO;

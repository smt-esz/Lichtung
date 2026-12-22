/* Datum, bewusst ohne Uhrzeit */
import {logischerTag} from '../growth/tag.js';
export function datumText(d=new Date()){return d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}
/* Der Tag, der gerade gilt (Tagesgrenze 4 Uhr): um 0:30 noch der Vortag, wie beim Eintragen. */
export function logischesDatumText(){const [j,m,t]=logischerTag().split('-').map(Number);return datumText(new Date(j,m-1,t,12))}

/* Für den Rückblick: Tagesschlüssel 'JJJJ-MM-TT' als Text */
const MONATE=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const WOCHENTAGE=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const teile=k=>{const [j,m,t]=k.split('-').map(Number);return {j,m,t,wt:new Date(j,m-1,t,12).getDay()}};
export const wochentagLang=k=>WOCHENTAGE[teile(k).wt];
export const wochentagKurz=k=>WOCHENTAGE[teile(k).wt].slice(0,2);
export const tagZahl=k=>`${teile(k).t}.`;
/* "8. Dezember", mit Jahr, wenn es nicht das Jahr von `bezug` ist */
export function tagText(k,bezug){const {j,m,t}=teile(k);return `${t}. ${MONATE[m-1]}`+(bezug&&teile(bezug).j!==j?` ${j}`:'')}
/* "Do. 17. Dezember": mit kurzem Wochentag, überall wo ein eigener Gedanke von früher steht (Nutzer, 2026-12-22) */
export const tagMitWochentag=(k,bezug)=>`${wochentagKurz(k)}. ${tagText(k,bezug)}`;
/* "Do. 17.12.", für die Sprechblase auf der Karte, damit der Satz in eine Zeile passt */
export const tagKnapp=(k,bezug)=>{const {j,m,t}=teile(k);return `${wochentagKurz(k)}. ${t}.${m}.${bezug&&teile(bezug).j!==j?j:''}`};
/* "30. November bis 6. Dezember" */
export function spanneText(von,bis){const a=teile(von),b=teile(bis);return a.m===b.m&&a.j===b.j?`${a.t}. bis ${b.t}. ${MONATE[b.m-1]}`:`${tagText(von)} bis ${tagText(bis)}`}

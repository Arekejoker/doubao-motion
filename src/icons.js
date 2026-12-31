export const icon=(d,fill='none',size=24)=>'<svg viewBox="0 0 '+size+' '+size+'" fill="'+fill+'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'
export const lines=d=>icon('<path d="'+d+'"/>')
export const playback=playing=>icon('<path d="'+(playing?'M6.5 5H10V19H6.5ZM14 5H17.5V19H14Z':'M7 4.6 19 12 7 19.4Z')+'"/>','currentColor')
// Miniature pose studies drawn with the same shoulder, hip and head anchors.
const figures={
 wave:'16 5|M15 10L8 14 5 8M15 10L22 16M15 10L16 19 12 28M16 19L20 28M2 9Q1 6 3 4',
 walk:'17 5|M16 10L14 19 8 27M14 19L21 22 23 28M16 10L21 15 25 13M16 10L10 12 7 18',
 run:'21 5|M18 10L12 18 6 23 3 19M12 18L22 18 18 27M18 10L21 15 27 10M18 10L12 9 8 13M3 11H5',
 turn:'14 5|M13 10L17 19 14 28M17 19L20 28M13 10L9 17 14 19M13 10L20 14 22 19M21 6Q29 7 25 14M24 11L25 14 28 12',
 reach:'16 8|M16 13L16 21 12 29M16 21L20 29M16 13L9 9 8 2M16 13L23 9 24 2',
 stretch:'11 8|M12 13L17 20 10 28M17 20L23 28M12 13L5 20M12 13L18 9 11 2',
 balance:'16 5|M3 10L16 11 29 10M16 11L16 19 16 29M16 19L23 15 20 23',
 squat:'17 9|M17 14L10 20 21 20 19 27H24M17 14H28M4 7V16L1 13M4 16L7 13',
 tip:'16 4|M16 9V18L13 26 16 29M16 18L18 26 21 29M7 16L16 9 25 16M5 27V20L2 23M5 20L8 23',
 jump:'16 6|M5 3L16 11 27 3M16 11V18L8 24 5 21M16 18L23 23 26 20M11 29H21',
 rope:'16 8|M16 12V19L12 25M16 19L20 25M8 16L16 12 24 16M8 16C-1 -3 33 -3 24 16M6 21Q16 36 26 21',
 curl:'16 5|M16 10V19L12 28M16 19L20 28M16 10L9 17 6 11M16 10L23 17 26 11M3 12L9 9M23 9L29 12',
 single:'16 5|M16 10V19L12 28M16 19L20 28M16 10L9 17 6 11M16 10L23 16 25 21M3 12L9 9M22 22L28 20',
 step:'17 6|M17 11L14 20 4 27M14 20L24 19 26 27M17 11L25 14M17 11L10 16',
 walkUp:'16 7|M16 12L14 19 7 28M14 19L22 21 24 28M16 12L9 8 8 2M16 12L23 8 24 2',
 idle:'16 5|M16 10V19L13 28M16 19L19 28M16 10L10 12 8 20M16 10L22 12 24 20'
}
export function figure(key){
 const [center,shape]=figures[key].split('|'),[x,y]=center.split(' ')
 return icon('<circle cx="'+x+'" cy="'+y+'" r="2.7" stroke-width="0" fill="currentColor"/><path d="'+shape+'"/>','none',32)
}

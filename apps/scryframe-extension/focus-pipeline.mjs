import {createHash} from 'node:crypto';
// Adapt the audited Apache-2.0 pipeline at build time; never edit the upstream checkout.
export function focusPipeline(source,helper){
 if(createHash('sha256').update(source).digest('hex')!=='4777d8109b6cbf8df3c6f00f4d4b733be1b1cc8afff39b61cfcf92524785a7d1')throw new Error('Unaudited CardVision pipeline');
 return `// Modified by Scryframe: optional pointer focus; raw detections stay intact.\nimport {focusedFaces} from ${JSON.stringify(helper)};\n`+source
 .replace('async analyze(frame: Frame, videoTimeSec?: number)', 'async analyze(frame: Frame, videoTimeSec?: number, focus?: {x:number;y:number})')
 .replace('const { faces } = splitByClass(valid, this.faceClass);','const { faces: allFaces } = splitByClass(valid, this.faceClass);\n    const faces = focusedFaces(allFaces, focus);');
}

const referenceMeshes = 'https://cdn.jsdelivr.net/gh/hubmapconsortium/ccf-releases@b036a91aaf7234f462b1249d4a5f4fb0e982f412/v1.2/models/';
const anatomyText = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/';
export const anatomyModels = {
  heart: {
    name: 'Human heart',
    geometry: referenceMeshes + 'VH_M_Heart.glb',
    source: 'https://apps.humanatlas.io/kg-explorer/ref-organ/heart-male/v1.2',
    notes: anatomyText + '19-1-heart-anatomy',
    description: 'The four chambers pump blood through the pulmonary and systemic circuits. Explore chambers, valves, papillary muscles and the ventricular septum.',
    parts: {
      left_cardiac_atrium: ['Left atrium', 'Receives oxygenated blood from the pulmonary veins and sends it through the mitral valve.'],
      right_cardiac_atrium: ['Right atrium', 'Receives blood returning from the body and sends it through the tricuspid valve.'],
      heart_left_ventricle: ['Left ventricle', 'Pumps blood through the aortic valve into the aorta. Its wall is thicker than the right ventricular wall.'],
      heart_right_ventricle: ['Right ventricle', 'Pumps blood through the pulmonary valve toward the lungs.'],
      interventricular_septum: ['Interventricular septum', 'The partition separating the left and right ventricles.'],
      mitral_valve: ['Mitral valve', 'Between the left atrium and left ventricle. It prevents backflow into the atrium during ventricular contraction.'],
      tricuspid_valve: ['Tricuspid valve', 'Between the right atrium and right ventricle. It prevents backflow into the atrium during ventricular contraction.'],
      aortic_valve: ['Aortic valve', 'At the outlet of the left ventricle. It prevents blood in the aorta from returning to the ventricle.'],
      pulmonary_valve: ['Pulmonary valve', 'At the outlet of the right ventricle. It prevents backflow from the pulmonary trunk.']
    }
  },
  kidney: {
    name: 'Human left kidney',
    geometry: referenceMeshes + 'VH_M_Kidney_L.glb',
    source: 'https://apps.humanatlas.io/kg-explorer/ref-organ/kidney-male-left/v1.2',
    notes: anatomyText + '25-3-gross-anatomy-of-the-kidney',
    description: 'The kidney filters blood and regulates water and dissolved substances. Explore the capsule, cortex, hilum, and individual medullary pyramids and papillae.',
    parts: {
      kidney_capsule_L: ['Renal capsule', 'A fibrous outer covering that protects the kidney. Isolate an internal part to see through the covering.'],
      hilum_of_kidney_L: ['Renal hilum', 'The medial opening through which renal vessels, nerves and the ureter pass.'],
      renal_column_L: ['Renal column', 'Cortical tissue that extends inward between neighboring medullary pyramids.'],
      outer_cortex_of_kidney_L: ['Outer renal cortex', 'The outer region containing renal corpuscles, where filtration begins, and portions of the renal tubules.']
    }
  }
};

export function describeAnatomy(model, nodeName) {
  const key = nodeName.replace(/^VH_M_/, '');
  if (model.parts[key]) return model.parts[key];
  const papillary = /^papillary_muscle_of_heart_(\w+)$/.exec(key);
  if (papillary) {
    const position = papillary[1];
    return [position[0].toUpperCase() + position.slice(1) + ' papillary muscle',
      'A ventricular muscle that pulls on the chordae tendineae during contraction, helping keep the atrioventricular valve from prolapsing.'];
  }
  const renal = /^renal_(papilla|pyramid)_L_([a-i])$/.exec(key);
  if (renal) {
    const [ , part, segment ] = renal;
    return part === 'papilla'
      ? ['Renal papilla ' + segment.toUpperCase(), 'The tip of a medullary pyramid. Collecting ducts empty urine here into a minor calyx.']
      : ['Renal pyramid ' + segment.toUpperCase(), 'A region of the medulla with loops of Henle and collecting ducts converging toward the papilla.'];
  }
  throw new Error('Missing anatomical metadata for ' + nodeName);
}

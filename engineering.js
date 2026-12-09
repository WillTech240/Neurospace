import * as THREE from 'three';

export function buildMicroscope() {
  const instrument = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({color: 0x545d68, roughness: .42, metalness: .42});
  const enamel = new THREE.MeshStandardMaterial({color: 0xc7dedf, roughness: .35});
  const glass = new THREE.MeshStandardMaterial({color: 0x65d6e0, roughness: .2});
  const lamp = new THREE.MeshStandardMaterial({color: 0xffd57f, emissive: 0xffa01e, emissiveIntensity: .3});
  function box(w,h,d,material,x=0,y=0,z=0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z);
    return mesh;
  }
  function cylinder(r,h,material,x=0,y=0,z=0) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,32),material);
    mesh.position.set(x,y,z);
    return mesh;
  }
  function part(name, description, offset, ...meshes) {
    const group = new THREE.Group();
    group.name = name;
    group.userData = {description, explode: offset};
    group.add(...meshes);
    // Use a local pivot so the source geometry stays in the same assembled pose.
    const center = new THREE.Box3().setFromObject(group).getCenter(new THREE.Vector3());
    group.position.copy(center);
    for (const mesh of meshes) mesh.position.sub(center);
    instrument.add(group);
  }
  part('Base', 'Supports the instrument and houses the light source and electronics.', [0,-.45,0], box(1.65,.25,1.78,enamel,0,-1.15,0));
  part('Illuminator', 'Shines light upward through the condenser and specimen.', [-.8,-.3,.7], cylinder(.28,.18,lamp,0,-.94,.18));
  part('Support arm', 'Holds the optical head over the stage and keeps the optical path aligned.', [-1.45,.2,-.35],
    box(.34,2.23,.35,enamel,0,.05,-.62), box(.55,.28,1.04,enamel,0,1.04,-.21));
  part('Stage', 'Supports and locates the slide. Its central aperture passes light to the specimen.', [1.05,-.2,.45],
    box(.45,.13,1.12,metal,-.46,-.31,.18), box(.45,.13,1.12,metal,.46,-.31,.18),
    box(.48,.13,.33,metal,0,-.31,-.2), box(.48,.13,.33,metal,0,-.31,.57));
  part('Specimen slide', 'Holds the specimen in the optical path between the condenser and objective.', [1.35,.28,.7], box(.75,.035,.31,glass,0,-.22,.18));
  part('Condenser', 'Concentrates illumination on the specimen from below the stage.', [.5,-.6,-.45],
    cylinder(.23,.20,metal,0,-.55,.18), cylinder(.16,.05,glass,0,-.43,.18));
  part('Nosepiece', 'A rotating turret that brings the chosen objective into the optical path.', [-.75,.35,.55], cylinder(.46,.18,metal,0,.72,.18));
  part('Objective lens', 'Forms the primary magnified image of the specimen. Different objectives provide different magnifications.', [.95,.28,-.7],
    cylinder(.145,.43,enamel,0,.43,.18), cylinder(.09,.04,glass,0,.2,.18));
  part('Eyepiece', 'Magnifies the image formed by the objective for the viewer.', [0,.7,0],
    cylinder(.2,.41,metal,0,1.28,.18), cylinder(.155,.04,glass,0,1.5,.18));
  const axle = cylinder(.21,.22,metal,.28,-.45,-.62);
  axle.rotation.z = Math.PI / 2;
  part('Focus knob', 'Changes the distance between the objective and the specimen to bring the image into focus.', [-.9,-.35,-.65], axle);
  return instrument;
}

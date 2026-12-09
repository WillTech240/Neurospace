import * as THREE from 'three';

const elements = {
  C: {name: 'Carbon', valence: 4, color: 0x394757},
  H: {name: 'Hydrogen', valence: 1, color: 0xf0f4fa},
  O: {name: 'Oxygen', valence: 2, color: 0xe05454},
  N: {name: 'Nitrogen', valence: 3, color: 0x5685e6}
};
const reactions = [
  {name: 'Methane oxidation', left: ['CH4','O2'], right: ['CO2','H2O']},
  {name: 'Water formation', left: ['H2','O2'], right: ['H2O']},
  {name: 'Ethene oxidation', left: ['C2H4','O2'], right: ['CO2','H2O']}
];
export function atomTotals(formulas, coefficients) {
  const totals = {};
  formulas.forEach((formula, index) => {
    for (const [,symbol,count] of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) {
      totals[symbol] = (totals[symbol] || 0) + Number(count || 1)*coefficients[index];
    }
  });
  return totals;
}

export function parseMolfile(text) {
  const lines = text.split(/\r?\n/);
  const count = Number(lines[3].slice(0,3));
  const links = Number(lines[3].slice(3,6));
  const atoms = lines.slice(4,4+count).map(line => {
    const [x,y,z,element] = line.trim().split(/\s+/);
    return {element, xyz: [Number(x),Number(y),Number(z)]};
  });
  const bonds = lines.slice(4+count,4+count+links).map(line => ({
    a: Number(line.slice(0,3))-1, b: Number(line.slice(3,6))-1, order: Number(line.slice(6,9))
  }));
  return {atoms,bonds};
}
function partMesh(geometry, color) {
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({color, roughness:.46}));
}
export function molecularModel(atoms, bonds) {
  const group = new THREE.Group();
  atoms.forEach(({element,xyz}, index) => {
    const {name,valence,color} = elements[element];
    const atom = partMesh(new THREE.SphereGeometry(element === 'H' ? .17 : .27,24,16),color);
    atom.position.set(...xyz);
    atom.name = `${name} ${index+1}`;
    const used = bonds.filter(({a,b}) => a === index || b === index).reduce((sum,bond) => sum+bond.order,0);
    atom.userData.description = `${used} of ${valence} typical neutral bond orders used in this model.`;
    group.add(atom);
  });
  bonds.forEach(({a,b,order}) => {
    const start = new THREE.Vector3(...atoms[a].xyz);
    const end = new THREE.Vector3(...atoms[b].xyz);
    const axis = end.clone().sub(start);
    const perpendicular = axis.clone().cross(Math.abs(axis.z) > .5*axis.length()
      ? new THREE.Vector3(0,1,0) : new THREE.Vector3(0,0,1)).normalize();
    const part = new THREE.Group();
    part.position.copy(start).lerp(end,.5);
    part.name = `${atoms[a].element}${a+1}–${atoms[b].element}${b+1} bond`;
    part.userData.description = [null,'Single bond: one shared electron pair.',
      'Double bond: two shared electron pairs.','Triple bond: three shared electron pairs.'][order];
    for (let line=0;line<order;line++) {
      const stick = partMesh(new THREE.CylinderGeometry(.043,.043,axis.length(),12),0x8babb8);
      stick.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.clone().normalize());
      stick.position.addScaledVector(perpendicular,(line-(order-1)/2)*.14);
      part.add(stick);
    }
    group.add(part);
  });
  return group;
}
function node(tag, text, parent) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (parent) parent.append(el);
  return el;
}
let nextFieldId = 0;
function field(parent, label, tag) {
  const row = node('div','',parent);
  row.className = 'activity-field';
  const caption = node('label',label,row);
  const control = node(tag,'',row);
  control.id = 'activity-field-'+(++nextFieldId);
  caption.htmlFor = control.id;
  return control;
}
function option(select, value, label) {
  node('option',label,select).value = value;
}
function button(parent, label, action) {
  const el = node('button',label,parent);
  el.className = 'btn';
  el.onclick = action;
  return el;
}
export function mountChemistry(panel, showModel) {
  panel.replaceChildren();
  node('h3','Bond builder',panel);
  const element = field(panel,'Element','select');
  Object.keys(elements).forEach(symbol => option(element,symbol,elements[symbol].name));
  const atoms = [], bonds = [];
  const endpoints = [field(panel,'First atom','select'),field(panel,'Second atom','select')];
  const order = field(panel,'Bond order','select');
  ['Single','Double','Triple'].forEach((label,i) => option(order,i+1,label));
  const status = node('output','Add atoms, then choose two endpoints.',panel);
  status.setAttribute('aria-live','polite');
  function update() {
    showModel(molecularModel(atoms,bonds),'Learner-built molecule',
      'A schematic bond network for exploring neutral valence. Place atoms and edit bonds; the layout uses a grid.');
  }
  button(panel,'Add atom',() => {
    if(atoms.length >= 12) {status.textContent = 'This workspace holds up to 12 atoms.'; return;}
    const index = atoms.length;
    atoms.push({element:element.value,xyz:[(index%4-1.5)*.85,(1-Math.floor(index/4))*.85,0]});
    endpoints.forEach(select => option(select,index,`${element.value}${index+1}`));
    endpoints[1].value = index;
    status.textContent = `Added ${element.value}${index+1}.`;
    update();
  });
  function changeBond(newOrder) {
    const a = Math.min(...endpoints.map(select => Number(select.value)));
    const b = Math.max(...endpoints.map(select => Number(select.value)));
    if (atoms.length<2 || a === b) {status.textContent = 'Choose two different atoms.'; return;}
    const existing = bonds.findIndex(bond => bond.a === a && bond.b === b);
    const fits = index => newOrder + bonds.reduce((sum,bond,i) =>
      sum + (i !== existing && (bond.a === index || bond.b === index) ? bond.order : 0),0)
      <= elements[atoms[index].element].valence;
    if (!fits(a) || !fits(b)) {status.textContent = 'That order exceeds typical neutral valence.'; return;}
    if (existing >= 0) bonds.splice(existing,1);
    if (newOrder) bonds.push({a,b,order:newOrder});
    status.textContent = newOrder ? 'Bond saved.' : 'Bond cleared.';
    update();
  }
  button(panel,'Set bond',() => changeBond(Number(order.value)));
  button(panel,'Remove bond',() => changeBond(0));
  button(panel,'Clear builder',() => { atoms.length=bonds.length=0; endpoints.forEach(el=>el.replaceChildren());
    status.textContent='Builder cleared.'; update(); });
  node('h3','Reaction builder',panel);
  const reaction = field(panel,'Reaction','select');
  reactions.forEach(({name},i)=>option(reaction,i,name));
  option(reaction,'custom','Build your own equation');
  const equation = node('div','',panel);
  const source = node('a','Read about balancing equations ↗',panel);
  Object.assign(source,{href:'https://openstax.org/books/chemistry-2e/pages/4-1-writing-and-balancing-chemical-equations',
    target:'_blank',rel:'noopener',className:'tiny'});
  const balance = node('output','',panel);
  balance.setAttribute('aria-live','polite');
  function drawEquation() {
    equation.replaceChildren();
    const custom = reaction.value === 'custom';
    const {left,right} = custom ? {left:['CH4','O2'],right:['CO2','H2O']} : reactions[reaction.value];
    const species = ['H2','O2','N2','H2O','CH4','CO','CO2','C2H4','C2H6','NH3'];
    const terms = [...left,...right].map((formula,i) => {
      if (i === 0) node('div','Reactants',equation);
      if (i === left.length) node('div','→ Products',equation);
      const selector = custom ? field(equation,`Species ${i%left.length+1}`,'select') : null;
      if (selector) {
        option(selector,'','—');
        species.forEach(value=>option(selector,value,value));
        selector.value = formula;
        selector.onchange = check;
      }
      const input = field(equation,custom ? 'Coefficient' : formula,'input');
      Object.assign(input,{type:'number',min:1,max:99,step:1,value:1});
      return {input,formula,selector};
    });
    function check() {
      const formulas = terms.map(term=>term.selector ? term.selector.value : term.formula);
      const reactants = formulas.slice(0,left.length);
      const products = formulas.slice(left.length);
      if (!reactants.some(Boolean) || !products.some(Boolean)) {
        balance.textContent='Choose at least one species on each side.'; return;
      }
      const values=terms.map(term=>term.selector?.value === '' ? 1 : term.input.valueAsNumber);
      if(values.some(value=>!Number.isInteger(value)||value<1||value>99)) {
        balance.textContent='Enter whole coefficients from 1 to 99.'; return;
      }
      const before=atomTotals(reactants,values.slice(0,left.length));
      const after=atomTotals(products,values.slice(left.length));
      const symbols=[...new Set([...Object.keys(before),...Object.keys(after)])];
      balance.textContent=(symbols.every(el=>before[el]===after[el])?'Balanced. ':'Keep adjusting. ')+
        symbols.map(el=>`${el}: ${before[el]||0} → ${after[el]||0}`).join(' · ')+
        (custom?' · Atom counts alone cannot predict whether a reaction occurs.':'');
    }
    terms.forEach(({input})=>input.addEventListener('input',check));
    check();
  }
  reaction.onchange=drawEquation;
  drawEquation();
}

export function mountCircuit(panel, showModel) {
  panel.replaceChildren();
  node('h3','Build a DC series circuit',panel);
  const installed = {};
  for (const label of ['Battery','Switch','Resistor']) {
    const control = field(panel,label,'input');
    control.type = 'checkbox';
    installed[label] = control;
  }
  const closed = field(panel,'Close switch','input');
  closed.type='checkbox';
  const volts = field(panel,'Voltage (V)','input');
  Object.assign(volts,{type:'number',min:1,max:24,value:9});
  const ohms = field(panel,'Resistance (Ω)','input');
  Object.assign(ohms,{type:'number',min:1,max:1000,value:100});
  const result = node('output','',panel);
  result.setAttribute('aria-live','polite');
  function draw() {
    const group = new THREE.Group();
    const complete = Object.values(installed).every(control=>control.checked);
    closed.disabled = !installed.Switch.checked;
    const connected = complete && closed.checked;
    const valid = volts.checkValidity() && ohms.checkValidity() && volts.value && ohms.value;
    result.textContent = !valid ? 'Enter voltage and resistance within the indicated ranges.'
      : connected ? `I = V/R = ${(1000*volts.value/ohms.value).toFixed(2)} mA` : 'Open circuit · 0 mA';
    function part(name,note,x,y,width,height,color) {
      const mesh=partMesh(new THREE.BoxGeometry(width,height,.3),color);
      mesh.name=name;
      mesh.userData.description=note;
      mesh.position.set(x,y,0);
      group.add(mesh);
    }
    if(installed.Battery.checked) part('Battery','Provides a potential difference across the loop.',-1,0,.34,.82,0x71cab0);
    if(installed.Switch.checked) {
      part('Switch','An open switch breaks the loop. A closed switch lets current flow.',0,.66,.82,.15,
        closed.checked?0x63b96b:0xd6a263);
      if (!closed.checked) group.children.at(-1).rotation.z = .34;
    }
    if(installed.Resistor.checked) part('Resistor','Limits current according to Ohm’s law in this ideal circuit.',1,0,.34,.82,0xa18fdb);
    if(complete) {
      const color=connected?0x89dc92:0x577580;
      part('Lower wire','Connects the battery and resistor return terminals.',0,-.66,2.34,.095,color);
      part('Battery positive lead','Connects the battery to the upper wire.',-1,.535,.095,.25,color);
      part('Battery negative lead','Connects the battery to the return wire.',-1,-.535,.095,.25,color);
      part('Resistor upper lead','Connects the load to the switch side of the circuit.',1,.535,.095,.25,color);
      part('Resistor lower lead','Connects the load to the return wire.',1,-.535,.095,.25,color);
      part('Upper left lead','Connects the battery terminal to the switch.',-.71,.66,.62,.095,color);
      part('Upper right lead','Connects the switch to the resistor terminal.',.71,.66,.62,.095,color);
    }
    showModel(group,'DC series circuit','Assemble a three-component circuit and measure current in an ideal single-loop model.',
      'https://openstax.org/books/college-physics-2e/pages/20-2-ohms-law-resistance-and-simple-circuits');
  }
  panel.querySelectorAll('input').forEach(input=>input.addEventListener('input',draw));
  draw();
}

/* ---------- example ---------- */
function example(){
 const s={id:uid(),name:'Natural Sciences',color:COLORS[3],topics:[]};
 const m=newTopic('Cells: the building blocks of life');m.notes='All living things are made of cells. Plant and animal cells share many parts but also have differences.';
 const a=newTopic('Parts of a cell',m.id);a.notes='The cell membrane controls what goes in and out of the cell.\nThe nucleus contains DNA and controls the cell.\nMitochondria release energy from food during respiration.\nCytoplasm is the jelly-like fluid where most reactions happen.\nPlant cells also have a cell wall, chloroplasts and a large vacuole.';
 a.keys=['The nucleus contains DNA and controls the cell.','Mitochondria release energy from food during respiration.'];
 a.cards=[newCard('What does the cell membrane do?','Controls what goes in and out of the cell.','Membrane = bouncer at a club door.','A bouncer letting some people in and keeping others out.'),
  newCard('What is the job of the nucleus?','It contains DNA and controls the cell.','Nucleus = the cell\'s brain, or its control room.','A gaming PC running the whole base.'),
  newCard('What do mitochondria do?','Release energy from food (respiration).','Mighty-chondria: the power station.','A power plant with smoke stacks inside the cell.'),
  newCard('Which three parts do only plant cells have?','Cell wall, chloroplasts and a large vacuole.','Plants have WCV: Wall, Chloroplasts, Vacuole.','A green box (wall) with solar panels (chloroplasts) and a water tank (vacuole).'),
  newCard('What is cytoplasm?','Jelly-like fluid where most reactions in the cell happen.','Cyto-PLASMa: the jelly where the action is.','Jelly in a bowl with tiny machines floating in it.')];
 const b=newTopic('Osmosis and diffusion',m.id);b.notes='Diffusion: particles spread from an area of high concentration to low concentration.\nOsmosis: diffusion of water through a partially permeable membrane.';
 b.cards=[newCard('What is diffusion?','Particles moving from high to low concentration.','Like a smell spreading through the room.','Perfume sprayed in one corner, slowly filling the room.'),
  newCard('What is osmosis?','Diffusion of water through a partially permeable membrane.','Osmosis = only water sneaks through the sieve.','A sieve that lets water through but stops the pasta.')];
 b.seqs=[{title:'How cells are organised',steps:['Cell','Tissue','Organ','Organ system','Organism']}];
 a.seqs=[{title:'Path of food energy',steps:['You eat food','Food is digested','Glucose goes into the blood','Glucose enters cells','Mitochondria release energy']}];
 exampleLessons(a,b);exampleTasks(a,b);s.topics.push(m,a,b);S.subjects.push(s);
 const ex={id:uid(),subject:s.id,title:'Cells test',date:addDays(today(),12),topics:[a.id,b.id]};S.exams.push(ex);makePlan(ex);
 saveSub(s);save('meta');cur.subject=s.id;cur.topic=a.id;location.hash='today';toast('Example subject loaded');rerender();
}


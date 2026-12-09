# Neurospace

Serve this directory locally with `python -m http.server 8000`, then open `http://localhost:8000`. Camera access requires localhost or HTTPS. The frontend loads Three.js, the version-pinned anatomy meshes, and the optional MediaPipe hand tracker from their CDNs.

## Workspaces

- **Biomedical** has a segmented heart and left kidney. Click a mesh or choose it from the assembly list to read its label and notes. Use Isolate to inspect internal structures.
- **Engineering** has a compound microscope. Start microscope assembly, select a component, and merge it with the assembly button or drag it toward its original position with Move.
- **Molecular** opens a reference ethene conformer. Add C, H, O and N atoms and set single, double or triple bonds in the builder. The grid layout is schematic and the valence check covers common neutral cases. Three preset equations and a custom two-species-per-side worksheet check elemental conservation as coefficients change.
- **Physics** has an ideal DC series-circuit exercise. Add the battery, resistor and switch, close the circuit, and vary voltage and resistance.
- **Assembly tool** uses the existing MediaPipe tracker. Pinch with both hands and spread them to explode the selected model. Release, pinch again, and bring the hands together to merge. The action fires once per pair of pinches. Mouse and touch users can use the Assembly panel.

## Dataset provenance

| Asset | Source | Changes |
|---|---|---|
| `VH_M_Heart.glb` | [HuBMAP Human Reference Atlas, Heart Male v1.2](https://apps.humanatlas.io/kg-explorer/ref-organ/heart-male/v1.2), CC BY 4.0 | Original binary from the pinned HuBMAP release. The viewer centers, scales and labels the separate meshes at runtime. |
| `VH_M_Kidney_L.glb` | [HuBMAP Human Reference Atlas, Kidney Male Left v1.2](https://apps.humanatlas.io/kg-explorer/ref-organ/kidney-male-left/v1.2), CC BY 4.0 | Original binary from the pinned HuBMAP release. Same viewer transformations. |
| `assets/ethene.mol` | [NCBI PubChem CID 6325](https://pubchem.ncbi.nlm.nih.gov/compound/6325), [PUG REST 3D SDF](https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/6325/SDF?record_type=3d) | Retained the first molfile block for the conformer coordinates and bonds. |

The Human Reference Atlas organs are based on the National Library of Medicine Visible Human Dataset. The anatomy notes use OpenStax Anatomy and Physiology 2e. The reference anatomy can be reused under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its coverage is limited to the structures segmented by the source.

The microscope is original procedural geometry informed by [OpenStax's microscopy chapter](https://openstax.org/books/microbiology/pages/2-3-instruments-of-microscopy). The circuit models ideal Ohmic behavior and the equation exercises use conservation principles described in [OpenStax Chemistry 2e](https://openstax.org/books/chemistry-2e/pages/4-1-writing-and-balancing-chemical-equations). Reference meshes and coordinates are used directly, with no model training.

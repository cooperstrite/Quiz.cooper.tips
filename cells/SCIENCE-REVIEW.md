# Cells science review

The review covers **500 regular prompts** for grades 7–8. It includes the questions, correct answers, possible competing choices, explanations and visual clues. The optional challenge and repeat attempts are outside this count.

| Activity | Prompts reviewed | What was checked |
| --- | ---: | --- |
| [Find in 3D and Identify a label](practice-bank.js) | 90 | Locations in the animal, leaf and nucleus models, label keys and functions |
| [Multiple choice, writing, true or false and matching](practice-bank.js) | 184 | 46 concepts in each format, including 23 true and 23 false pairings, [definitions and accepted names](terms.js) |
| [Picture ID](photos.js) | 45 | Each picture, its identifying features and the answer choices |
| [Osmosis](lab-bank.js) | 45 | Initial concentrations, net water movement, equilibrium and changes in cell volume |
| [Water extremes](lab-bank.js) | 45 | Cell type, exposure, signs of damage and recovery after the original solution returns |
| [Build a Cell](build-clues.js) | 91 | 45 clues for 10 animal cell parts and 46 clues for 11 plant cell parts |

## Corrections and teaching notes

- **Cell classification.** A bacterium can be both unicellular and prokaryotic. Questions about the presence of a nucleus now separate those classifications. Prokaryotes lack a membrane-bound nucleus. Some bacteria have other internal membrane compartments. See [OpenStax on prokaryotic cells](https://openstax.org/books/microbiology/pages/3-3-unique-characteristics-of-prokaryotic-cells) and [Formation and function of bacterial organelles](https://www.nature.com/articles/s41579-020-0413-0).
- **Cell compartments.** In the animal and plant models, cytoplasm includes the cytosol and the organelles outside the nucleus. A lysosome keeps its digestive enzymes separated from the cytosol. [Molecular Biology of the Cell](https://www.ncbi.nlm.nih.gov/books/NBK26907/) explains that distinction. [NHGRI](https://www.genome.gov/genetics-glossary/Vacuole) describes how vacuoles differ between typical animal and plant cells.
- **Genes and proteins.** A replicated chromosome has two [sister chromatids](https://www.genome.gov/genetics-glossary/Chromatid). Messenger RNA carries instructions, transfer RNA delivers amino acids and ribosomal RNA is part of the ribosome. The spelling checker distinguishes these [RNA types](https://openstax.org/books/biology-2e/pages/3-5-nucleic-acids). Clues distinguish protein synthesis on ribosomes from folding in the ER and sorting in the [Golgi apparatus](https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins).
- **Energy and plant cells.** Both mitochondria and chloroplasts can make ATP. Questions about mitochondria specify [aerobic respiration](https://openstax.org/books/biology-2e/pages/7-4-oxidative-phosphorylation) or inner membrane folds. The [light reactions](https://openstax.org/books/biology-2e/pages/8-2-the-light-dependent-reactions-of-photosynthesis) produce ATP and release oxygen from water. Plant build clues also cover the [Golgi’s role in supplying cell wall materials](https://pubmed.ncbi.nlm.nih.gov/22639665/).
- **Water movement.** The Osmosis model starts at equal pressure with five units of trapped particles inside. Concentrations compare equal volumes. Water crosses both ways, with initial net movement toward the higher concentration of trapped particles. Equal concentrations at equal pressure give no net flow. Pressure can later balance the difference. See [passive transport](https://openstax.org/books/biology-2e/pages/5-2-passive-transport) and [water potential and turgor](https://openstax.org/books/biology-2e/pages/30-5-transport-of-water-and-solutes-in-plants).
- **Exposure and recovery.** Only a cell that starts with positive turgor can lose that pressure. Prolonged exposure in Water extremes shows possible outcomes. Actual damage depends on the cell, concentration and time. Returning to the original solution can reverse [early plasmolysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC4844282/).
- **Pond life.** Protist is an informal grouping. [Protist movement and feeding](https://openstax.org/books/biology-2e/pages/23-2-characteristics-of-protists) help distinguish the examples. A [water flea](https://invasions.si.edu/nemesis/species_summary/-210) and a [water bear](https://bohart.ucdavis.edu/tardigradewater-bear) are multicellular animals.

## Picture sources

The other 42 Picture ID images are [AI reconstructions](images/PROMPTS.md). Their colors, scale and fine details are illustrative. Three pictures use unmodified source files from Wikimedia Commons.

- The [water bear electron micrograph](https://commons.wikimedia.org/wiki/File:Hypsibiusdujardini.jpg) by Willow Gabriel, Goldstein Lab, shows four pairs of legs. It is licensed under [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/).
- Jynto’s [ATP model](https://commons.wikimedia.org/wiki/File:Adenosine-triphosphate-3D-balls.png) shows the neutral form with three phosphate groups. The [cholesterol model](https://commons.wikimedia.org/wiki/File:Cholesterol_molecule_ball.png) shows the four fused rings. Both models are [CC0](https://creativecommons.org/publicdomain/zero/1.0/).

## Verification

Run `node --test tests/*.mjs` from the project root. The tests check counts, keys, diagram targets, grading, randomized choice restrictions and lab conditions. Content and illustration review also require reading the questions and inspecting the images.

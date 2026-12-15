# Quiz.cooper.tips

Science practice for grades 7–8. The home page links to Biodiversity and Cells. Chemistry is a placeholder.

Run `python3 -m http.server 8052 --bind 127.0.0.1` in the project directory and open [the local preview](http://127.0.0.1:8052/). Use HTTP so the browser can load the JavaScript modules. This static site has no build step. Run `node --test tests/cells.mjs` with a recent Node.js release to check the study materials, media, experiment rules and question pools.

## Study activities

- [Biodiversity](biodiversity.html) and the homepage quick challenge draw from `biodiversity.js`.
- [Cells](cells.html) offers 3D exploration, labeled diagrams, virtual experiments, vocabulary, matching and a configurable quiz. The optional **Dive in depth** button opens a cutaway in the same 3D scene. Select a numbered part, move the slider to open or close the section, and choose **Back to cell** to restore the view. Experiments are optional and unscored. The class review covers 20 definitions, 16 structure labels and four picture questions. The pasted practice sheet omitted its pictures. Its letters and numbers refer to the new models here.
- [The optional challenge](cells.html#challenge) has its own six 3D views, 30 terms, matching and quiz. Regular study includes the 25 key words and 23 additional regular terms. The optional terms stay in their own collection.
- The quiz settings and scores for each activity stay separate in browser storage. The theme applies across subjects. Experiment notes are kept while the experiments page is open.

## Graphics and audio

The [Three.js](https://threejs.org/) renderer and its [MIT license](cells/vendor/three-LICENSE.txt) are bundled locally. WebGL 2 powers the cutaways, movement and guided demonstrations. Devices without WebGL get simpler diagrams. Colors, sizes, travel paths and timings illustrate concepts. The experiments show relative changes in simplified models.

The [animal](cells.html#explore/animal/diagram) and [plant](cells.html#explore/plant/diagram) reference plates are fixed views of the Three.js models. They work without WebGL. The close-up of the nucleus shares its markers with the whole cell and class review. After changing geometry, materials or marker coordinates, run `node scripts/render-diagrams.cjs` with the preview server running and Playwright and Chromium installed. The script regenerates the three WebP files and their projected marker coordinates. A different preview URL may be passed as its first argument.

[Image prompts and filenames](cells/images/PROMPTS.md) document the AI-generated reconstructions. The site uses locally stored neural pronunciation clips generated with [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX), with browser speech as a fallback. The vocabulary pages link to the science references.

## Interpreting the cell models

- The whole-cell views illustrate a nucleated animal cell and a green leaf cell. Organelles are enlarged and spaced apart for labeling. The chromosomes are shown as loose chromatin between cell divisions. The nucleolus is a dense region without a membrane. See [OpenStax on eukaryotic cells](https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells) and [The Cell on the nucleolus](https://www.ncbi.nlm.nih.gov/books/NBK9939/).
- The guided protein animation follows one possible route for secretion through the ER and Golgi. Other proteins work inside the cell. The moving symbols represent jobs and destinations. See [the endomembrane system](https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins) and [energy transfer in mitochondria](https://openstax.org/books/biology-2e/pages/7-4-oxidative-phosphorylation).
- The challenge views change scale. The leaf view places a chloroplast next to a separate section of cell wall. The bacterium has a rotating flagellum. Selecting mesosomes shows a historical imaging artifact. See [cell connections](https://openstax.org/books/biology-2e/pages/4-6-connections-between-cells-and-cellular-activities), [bacterial structures](https://openstax.org/books/microbiology/pages/3-3-unique-characteristics-of-prokaryotic-cells) and [the mesosome study](https://pubmed.ncbi.nlm.nih.gov/6796029/).
- [Osmosis](cells.html#experiments/osmosis) starts at equal pressure with dissolved particles that cannot cross the membrane. Predictions refer to the initial net movement. [Water extremes](cells.html#experiments/extremes) compares recovery after restoring the initial solution with examples of prolonged exposure. The time and amount of swelling are illustrative. Real outcomes depend on cell type and conditions. See [tonicity](https://openstax.org/books/biology-2e/pages/5-2-passive-transport), [cellular stress responses](https://journals.physiology.org/doi/full/10.1152/physrev.00056.2006) and [plant plasmolysis and recovery](https://pmc.ncbi.nlm.nih.gov/articles/PMC4844282/).
- [Photosynthesis](cells.html#experiments/photosynthesis) uses the smaller of the light and carbon dioxide settings as a relative index for steady production. Water is abundant and temperature is fixed. Oxygen comes from splitting water. Carbon dioxide supplies carbon for sugars. See [light reactions](https://openstax.org/books/biology-2e/pages/8-2-the-light-dependent-reactions-of-photosynthesis), [carbon fixation](https://openstax.org/books/biology-2e/pages/8-3-using-light-energy-to-make-organic-molecules) and [limiting factors](https://www.monash.edu/student-academic-success/biology/photosynthesis/factors-affecting-photosynthesis).

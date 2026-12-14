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

[Image prompts and filenames](cells/images/PROMPTS.md) document the AI-generated reconstructions. The site uses locally stored neural pronunciation clips generated with [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX), with browser speech as a fallback. The vocabulary pages link to the science references.

import { createLibrary } from './main.js'; import { createLibrarySound } from './sound.js'; import { createPanels, LOADING_HTML } from './panels.js'; import css from './panels.css'; import people from './people.json';
window.__UL = { css, people, LOADING_HTML, createPanels, createLibrarySound, createLibrary };

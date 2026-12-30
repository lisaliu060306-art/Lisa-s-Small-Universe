// wires the film look into the shared material before anything compiles
import { X } from './engine.js'; import { C, IN, GLASS } from './cine.js';
X.extra = { ...IN, uSunC: C.sc, uSunD: C.sun }; X.glsl = '\n#define IN_ON\nuniform vec3 uSunC,uSunD;\n' + GLASS;

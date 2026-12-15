import { createStage, makeFilm, boot, createManga } from './kit.js';
import { buildStory } from './story.js';
import B from './beats.json';

const stage = createStage({ video: { width: 1080, height: 1920, fps: B.fps, duration: B.duration }, exposure: 1.0 });
stage.manga = createManga(stage);
const story = buildStory(stage, B);
const film = makeFilm(stage, story);
boot(film, stage, story);

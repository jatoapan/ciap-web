import { board } from './board';
import { event } from './event';
import { partner } from './partner';
import { person } from './person';
import { project } from './project';
import { metrics, recruitment } from './singletons';
import { texts } from './texts';

export const schemaTypes = [event, project, person, board, partner, recruitment, metrics, texts];
export const singletons = ['recruitment', 'metrics', 'texts'];

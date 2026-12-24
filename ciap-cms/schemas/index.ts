import { album } from './album';
import { board } from './board';
import { event } from './event';
import { partner } from './partner';
import { person } from './person';
import { project } from './project';
import { about, home, recruitment } from './singletons';

export const schemaTypes = [event, album, project, person, board, partner, recruitment, home, about];
export const singletons = ['recruitment', 'home', 'about'];

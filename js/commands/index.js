import { informationGathering } from './information-gathering.js';
import { preExploitation }     from './pre-exploitation.js';
import { exploitation }        from './exploitation.js';
import { postExploitation }    from './post-exploitation.js';
import { lateralMovement }     from './lateral-movement.js';

export const BASE_COMMANDS = [
  ...informationGathering,
  ...preExploitation,
  ...exploitation,
  ...postExploitation,
  ...lateralMovement
];
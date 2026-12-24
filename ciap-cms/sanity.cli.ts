import { defineCliConfig } from 'sanity/cli';
import { dataset, projectId } from './project';

/** El editor se publica en https://ciap-espol.sanity.studio con `npm run deploy`. */
export default defineCliConfig({
  api: { projectId, dataset },
  deployment: { appId: 'wdqphte95xoq9w78cwb3k0pz' },
});

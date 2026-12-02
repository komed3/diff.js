const original = `A small software company decided to modernize its internal development platform after several years of steady growth. The existing system had served the team well, but increasing complexity made everyday tasks unnecessarily difficult.
Developers had to maintain separate configuration files for local development, testing and production. Changes were often applied manually, which occasionally caused inconsistencies between environments. The deployment process also required several independent steps and offered little feedback when something went wrong.
The management team therefore approved a project to consolidate the existing tools into a single platform. The primary goal was to reduce maintenance effort without disrupting established workflows. Reliability and transparency were considered more important than introducing as many new features as possible.

During the first phase, the team reviewed the current infrastructure and documented its most important dependencies. Several outdated components were identified, including a custom authentication service and an internal logging system. Both had become difficult to maintain and lacked sufficient documentation.

The new platform was designed around a modular architecture. Individual services could be updated independently, while shared configuration was managed centrally. Automated tests were introduced to verify critical functionality before each deployment.
The migration was deliberately divided into smaller steps. Existing projects were transferred gradually, allowing developers to compare results and report unexpected behavior. A temporary compatibility layer ensured that older applications continued to work during the transition.

After three months, most internal services had been migrated successfully. The deployment process was faster, configuration errors occurred less frequently, and the development team spent less time maintaining infrastructure.
The project demonstrated that modernization does not necessarily require replacing everything at once. A carefully planned transition can improve reliability while preserving the experience and knowledge already present within an organization.`;

const modified = `A growing software company decided to modernize its internal development platform after several years of rapid expansion. The existing system had served the team well, but increasing complexity made everyday tasks unnecessarily difficult and slowed down development.
Developers had to maintain separate configuration files for local development, testing, staging and production. Changes were often applied manually, which occasionally caused inconsistencies between environments. The deployment process also required several independent steps and offered almost no feedback when something went wrong.
The management team therefore approved a project to consolidate the existing tools into a unified platform. The primary goal was to reduce maintenance effort and accelerate development without disrupting established workflows. Reliability, transparency and security were considered more important than introducing as many new features as possible.

During the first phase, the team reviewed the current infrastructure and documented its most important dependencies. Several outdated components were identified, including a custom authentication service, an internal logging system and an obsolete build pipeline. These components had become difficult to maintain and lacked sufficient documentation.

The new platform was designed around a modular architecture. Individual services could be updated independently, while shared configuration was managed centrally. Automated tests and continuous integration were introduced to verify critical functionality before each deployment.
The migration was deliberately divided into smaller, clearly defined steps. Existing projects were transferred gradually, allowing developers to compare results, report unexpected behavior and provide feedback. A temporary compatibility layer ensured that older applications continued to work throughout the transition.

After four months, most internal services had been migrated successfully. The deployment process was significantly faster, configuration errors occurred less frequently, and the development team spent considerably less time maintaining infrastructure.
The project demonstrated that modernization does not necessarily require replacing everything at once. A carefully planned transition can improve reliability, security and productivity while preserving the experience and knowledge already present within an organization.`;


const diffJs = require( './dist/cjs/index.js' ).default;
const compare = diffJs.diff( original, modified, { engine: { tokenizer: 'character' } } );

console.log( compare.unified( { granularity: 'token', magnitude: { boxes: {} } } ).ansi().out() );

/**
 * Executor `publish` – Workshop-Stände eines Kurses ins Workshop-Repository auf GitHub übertragen.
 *
 * @remarks
 * Ohne `--push` ein Probelauf: Das Git-Repository entsteht nur lokal, gezeigt
 * wird, was übertragen würde. Die Logik liegt in `src/lib/publish.ts`.
 */

/* Imports */
import type { PromiseExecutor } from '@nx/devkit';

import type { PublishExecutorSchema } from './schema';

import { logErrors } from '../../lib/log';
import { runPublish } from '../../lib/publish';
import { findAppRoot } from '../export/export';

/* Executor */

const runExecutor: PromiseExecutor<PublishExecutorSchema> = async (options, context) => {
  const appRoot = findAppRoot(context);
  if (!appRoot) {
    // Vorher: console.error(`Projektordner von „${context.projectName ?? '?'}“ nicht gefunden.`);
    logErrors(`Projektordner von „${context.projectName ?? '?'}“ nicht gefunden`);
    return { success: false };
  }
  return { success: runPublish({ root: context.root, appRoot }, options) };
};

export default runExecutor;

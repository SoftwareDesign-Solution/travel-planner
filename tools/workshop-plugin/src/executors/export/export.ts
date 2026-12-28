import type { PromiseExecutor } from '@nx/devkit';
import type { ExportExecutorSchema } from './schema';

const runExecutor: PromiseExecutor<ExportExecutorSchema> = async (options) => {
  console.log('Executor ran for Export', options);
  return {
    success: true,
  };
};

export default runExecutor;

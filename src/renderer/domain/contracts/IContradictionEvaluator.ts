import type { MetaFileEntry } from '../../../shared/dto/MetaFileDto';
import type { ContradictionResult, CrossExamStatement } from '../types/SceneTypes';

/** Evaluates whether presented evidence exposes a contradiction in a statement. */
export interface IContradictionEvaluator {
    /** @returns Evaluation result including whether disk file deletion is still required. */
    evaluate(
        statement: CrossExamStatement,
        evidenceId: string,
        workspaceFiles: readonly MetaFileEntry[]
    ): ContradictionResult;
}
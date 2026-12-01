import type { MetaFileEntry } from '../../../shared/dto/MetaFileDto';
import type { IContradictionEvaluator } from '../../domain/contracts/IContradictionEvaluator';
import type { ContradictionResult, CrossExamStatement } from '../../domain/types/SceneTypes';

export class ContradictionEvaluatorService implements IContradictionEvaluator {
    public evaluate(
        statement: CrossExamStatement,
        evidenceId: string,
        workspaceFiles: readonly MetaFileEntry[]
    ): ContradictionResult {
        const isEvidenceAccepted = statement.acceptedEvidenceIds.includes(evidenceId);
        if (!isEvidenceAccepted) {
            return {
                matched: false,
                feedbackMessage: 'Нет, эта улика не опровергает данное показание!'
            };
        }

        if (statement.requiresDeletedFile) {
            const stillExists = workspaceFiles.some(
                (file) => file.name.toLowerCase() === statement.requiresDeletedFile?.toLowerCase()
            );
            if (stillExists) {
                return {
                    matched: false,
                    missingDiskDeletion: statement.requiresDeletedFile,
                    feedbackMessage: `Улика верна, но файл ${statement.requiresDeletedFile} всё ещё существует в ./workspace/! Удали его снаружи — или выбери принудительный разрыв.`
                };
            }
        }

        return {
            matched: true,
            nextSceneId: statement.contradictionSuccessNextId,
            feedbackMessage: 'ПРОТИВОРЕЧИЕ ОБНАРУЖЕНО!'
        };
    }
}
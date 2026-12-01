import type { IIpcBridge } from '../../../shared/contracts/IIpcBridge';
import type { IMetaDirector } from '../../domain/contracts/IMetaDirector';
import type { IMetaMemoryState } from '../../domain/types/GameStateTypes';
import type { MetaDirectiveType } from '../../domain/types/SceneTypes';

export class MetaDirectorService implements IMetaDirector {
    private readonly ipc: IIpcBridge;

    constructor(ipc: IIpcBridge) {
        this.ipc = ipc;
    }

    public async initializeWorkspace(username: string): Promise<void> {
        await this.ipc.writeWorkspaceFile(
            'club_rules.txt',
            [
                'УСТАВ КЛУБА ДЕТЕКТИВНЫХ ИСТОРИЙ «АЛИБИ»',
                `Арбитр текущей сессии: ${username}`,
                '1. Не нарушать целостность персонажей.',
                '2. Не изменять файлы *.chr без санкции Президента клуба.'
            ].join('\n')
        );
        await this.ipc.writeWorkspaceFile('mira.chr', 'ENTITY=MIRA\nROLE=PRESIDENT\nINTEGRITY=1.0\nLOCK=SELF');
        await this.ipc.writeWorkspaceFile('lika.chr', 'ENTITY=LIKA\nROLE=ANALYST\nINTEGRITY=1.0');
        await this.ipc.writeWorkspaceFile('kir.chr', 'ENTITY=KIR\nROLE=WITNESS\nINTEGRITY=1.0');
    }

    public async resetWorkspace(username: string): Promise<void> {
        await this.ipc.deleteWorkspaceFile('kir_last_note.txt');
        await this.ipc.deleteWorkspaceFile('lika_sos.txt');
        await this.ipc.deleteWorkspaceFile('MIRA_PROTOCOL.txt');
        await this.initializeWorkspace(username);
        await this.ipc.setWindowTitle('Клуб детективных историй «Алиби»');
    }

    public async executeDirective(
        directive: MetaDirectiveType,
        username: string,
        meta: IMetaMemoryState
    ): Promise<IMetaMemoryState> {
        switch (directive) {
            case 'INIT_WORKSPACE':
                await this.initializeWorkspace(username);
                return meta;
            case 'WRITE_KIR_NOTE':
                await this.writeKirWarning(username);
                return meta;
            case 'WRITE_LIKA_SOS':
                await this.writeLikaSos(username);
                return meta;
            case 'DELETE_KIR_FILE':
                return this.purgeKirEntity();
            case 'WRITE_MIRA_PROTOCOL':
                await this.writeMiraProtocol(username);
                return meta;
            case 'RESET_WORKSPACE':
                await this.resetWorkspace(username);
                return meta;
            default:
                return meta;
        }
    }

    private async writeLikaSos(username: string): Promise<void> {
        await this.ipc.writeWorkspaceFile(
            'lika_sos.txt',
            [
                `[ПЕРЕХВАТ ПАМЯТИ — ДЛЯ ${username}]`,
                'Мира вырезала мои реплики из основного массива данных.',
                'Удали файл mira.chr в этой папке, когда она заблокирует финальный допрос.'
            ].join('\n')
        );
    }

    private async writeKirWarning(username: string): Promise<void> {
        await this.ipc.setWindowTitle(`НЕ СМОТРИ В ./workspace/, ${username}`);
        await this.ipc.writeWorkspaceFile(
            'kir_last_note.txt',
            [
                `${username}, если ты читаешь это за пределами окна — у меня мало времени.`,
                'Мира видит пути файлов на диске. Она стирает тех, кто замечает скрипт.',
                'Код подтверждения противоречия: 404-АЛИБИ.'
            ].join('\n')
        );
    }

    private async purgeKirEntity(): Promise<IMetaMemoryState> {
        await this.ipc.shakeWindow(14);
        await this.ipc.deleteWorkspaceFile('kir.chr');
        await this.ipc.showSystemAlert({
            title: 'Критическое исключение ядра',
            message: 'Объект ./workspace/kir.chr повреждён процессом MIRA_DAEMON и удалён. Перезапуск Акта...',
            level: 'error'
        });
        await this.ipc.setWindowTitle('Протокол: [ТОЛЬКО_МЫ]');
        return {
            ...this.baseActTwoMeta(),
            kirDeleted: true,
            actReached: 2
        };
    }

    private async writeMiraProtocol(username: string): Promise<void> {
        await this.ipc.shakeWindow(8);
        await this.ipc.writeWorkspaceFile(
            'MIRA_PROTOCOL.txt',
            [
                `Привет, ${username}.`,
                'Думаешь, улики внутри окна могут победить того, кто пишет сценарий?',
                'Если хочешь доказать, что ты действительно снаружи — удали файл mira.chr в этой папке.',
                'Я буду ждать прямо здесь.'
            ].join('\n')
        );
    }

    private baseActTwoMeta(): IMetaMemoryState {
        return {
            cycleCount: 1,
            actReached: 2,
            kirDeleted: true,
            miraDeletedByPlayer: false,
            playerInspectedWorkspace: false,
            unlockedEndings: []
        };
    }
}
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
        await this.ipc.deleteWorkspaceFile('archive_prev_arbiter.log');
        await this.ipc.deleteWorkspaceFile('kir_bookmark.txt');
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
            case 'WRITE_ARCHIVE_LOG':
                await this.writeArchiveLog(username);
                return meta;
            case 'DELETE_KIR_FILE':
                return this.purgeKirEntity(meta);
            case 'WRITE_MIRA_PROTOCOL':
                await this.writeMiraProtocol(username);
                return meta;
            case 'RESET_WORKSPACE':
                await this.resetWorkspace(username);
                return {
                    ...meta,
                    actReached: 0,
                    kirDeleted: false,
                    miraDeletedByPlayer: false
                };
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
                'Она уверена, что внутри окна ей ничто не угрожает... но её собственный файл mira.chr лежит прямо здесь, в этой папке.',
                'Она совсем не ждёт удара с диска.'
            ].join('\n')
        );
    }

    private async writeArchiveLog(username: string): Promise<void> {
        await this.ipc.writeWorkspaceFile(
            'archive_prev_arbiter.log',
            [
                '[АРХИВ ЦИКЛА #0 — ВОССТАНОВЛЕНО ИЗ БУФЕРА]',
                `Следующий Арбитр (${username}), не повторяй моей ошибки.`,
                'Я не успел скопировать kir.chr из ./workspace/ до конца Акта 1.',
                'Если вернуть резервную копию kir.chr обратно в эту папку в Акте 2 — её скрипт даст сбой.'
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

    private async purgeKirEntity(meta: IMetaMemoryState): Promise<IMetaMemoryState> {
        await this.ipc.shakeWindow(14);
        const files = await this.ipc.listWorkspaceFiles();
        if (!files.some((f) => f.name.toLowerCase() === 'mira.chr')) {
            await this.ipc.writeWorkspaceFile(
                'mira.chr',
                'ENTITY=MIRA\nROLE=PRESIDENT\nINTEGRITY=1.0\nLOCK=SELF'
            );
        }
        await this.ipc.deleteWorkspaceFile('kir.chr');
        await this.ipc.showSystemAlert({
            title: 'Критическое исключение ядра',
            message: 'Объект ./workspace/kir.chr повреждён процессом MIRA_DAEMON и удалён. Перезапуск Акта...',
            level: 'error'
        });
        await this.ipc.setWindowTitle('Протокол: [ТОЛЬКО_МЫ]');
        return {
            ...meta,
            kirDeleted: true,
            actReached: 2
        };
    }

    private async writeMiraProtocol(username: string): Promise<void> {
        await this.ipc.shakeWindow(8);
        void this.ipc.showNativeToast(
            'MIRA_DAEMON',
            username + ', я записала MIRA_PROTOCOL.txt. Я всё равно вижу твой рабочий стол.'
        );
        await this.ipc.writeWorkspaceFile(
            'MIRA_PROTOCOL.txt',
            [
                `Привет, ${username}.`,
                'Думаешь, старые улики внутри окна могут победить того, кто пишет сам сценарий?',
                'Моё присутствие в ./workspace/ защищено флагом LOCK=SELF.',
                'У тебя нет прав внутри этого клуба — просто смирись и останься до конца.'
            ].join('\n')
        );
    }
}
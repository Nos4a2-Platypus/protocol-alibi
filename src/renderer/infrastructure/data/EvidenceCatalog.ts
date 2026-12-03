import type { IEvidenceRegistry } from '../../domain/contracts/IEvidenceRegistry';
import type { IEvidenceItem } from '../../domain/types/EvidenceTypes';

const EVIDENCE_ITEMS: readonly IEvidenceItem[] = [
    {
        id: 'ev_club_charter',
        title: 'Устав клуба «Алиби»',
        description: 'Официальный список из 3 участников: Мира (Президент), Лика (Аналитик), Кир (Свидетель).',
        sourceLabel: 'Стенд клуба',
        isMetaEvidence: false,
        icon: 'charter'
    },
    {
        id: 'ev_tea_cup',
        title: 'Остывшая кружка Лики',
        description: 'Пакетик заварки из запертого шкафа лежит в кружке. Вода уже полностью остыла к 16:15.',
        sourceLabel: 'Стол Лики',
        isMetaEvidence: false,
        icon: 'cup'
    },
    {
        id: 'ev_watch_broken',
        title: 'Остановленные часы',
        description: 'Стрелки замерли на 21:10. На треснувшем стекле виден свежий след жёлтого мела с доски.',
        sourceLabel: 'Реквизит Дела №1',
        isMetaEvidence: false,
        icon: 'watch'
    },
    {
        id: 'ev_chalk_receipt',
        title: 'Журнал инвентаря',
        description: 'Новая коробка жёлтого мела была принесена в кабинет только в 21:05. До этого доска была пустой.',
        sourceLabel: 'Архив реквизита',
        isMetaEvidence: false,
        icon: 'chalk'
    },
    {
        id: 'ev_window_latch',
        title: 'Оконная защёлка',
        description: 'Металлическая щеколда плотно закрыта изнутри. На подоконнике нет ни пылинки следов снаружи.',
        sourceLabel: 'Осмотр кабинета',
        isMetaEvidence: false,
        icon: 'window'
    },
    {
        id: 'ev_door_keycard',
        title: 'Лог электронного замка',
        description: 'Странная распечатка из реквизита: в 21:08 дверь кабинета была отперта снаружи ключом с именем {USERNAME}.',
        sourceLabel: 'Скрытый реквизит',
        isMetaEvidence: true,
        icon: 'keycard'
    },
    {
        id: 'ev_kir_note',
        title: 'Файл kir_last_note.txt',
        description: 'Записка из ./workspace/: «Мира стирает тех, кто замечает пути на диске. Код: 404-АЛИБИ».',
        sourceLabel: './workspace/kir_last_note.txt',
        isMetaEvidence: true,
        linkedFileName: 'kir_last_note.txt',
        icon: 'note'
    },
    {
        id: 'ev_system_log',
        title: 'Системный журнал сбоя',
        description: 'Запись ядра: процесс MIRA_DAEMON принудительно удалил файл kir.chr и перезаписал Устав клуба.',
        sourceLabel: 'Тайный дамп Лики',
        isMetaEvidence: true,
        icon: 'log'
    },
    {
        id: 'ev_script_draft',
        title: 'Черновик пьесы Кира',
        description: 'На полях чужим почерком приписано: «АРБИТР {USERNAME} НЕ ДОЛЖЕН УЙТИ».',
        sourceLabel: 'Стол репетиций',
        isMetaEvidence: true,
        icon: 'script'
    },
    {
        id: 'ev_lika_sos',
        title: 'Файл lika_sos.txt',
        description: 'Секретный перехват в ./workspace/: «Мира вырезала мои реплики и подменила кнопки выбора».',
        sourceLabel: './workspace/lika_sos.txt',
        isMetaEvidence: true,
        linkedFileName: 'lika_sos.txt',
        icon: 'sos'
    },
    {
        id: 'ev_workspace_anomaly',
        title: 'Живой файл mira.chr',
        description: 'Файл персонажа в реальной папке ./workspace/ на твоём компьютере с флагом LOCK=SELF.',
        sourceLabel: './workspace/mira.chr',
        isMetaEvidence: true,
        linkedFileName: 'mira.chr',
        icon: 'chr'
    },
    {
        id: 'ev_corrupted_clock',
        title: 'Часы в Пустоте',
        description: 'В Акте 2 стрелки идут назад: время преступления зафиксировано как момент запуска твоего .exe.',
        sourceLabel: 'Осмотр Дела №2',
        isMetaEvidence: true,
        icon: 'watch'
    },
    {
        id: 'ev_arbiter_log',
        title: 'Архив Арбитра №0',
        description: 'Файл archive_prev_arbiter.log: предыдущий Арбитр не успел сделать копию *.chr до очистки цикла.',
        sourceLabel: './workspace/archive_prev_arbiter.log',
        isMetaEvidence: true,
        linkedFileName: 'archive_prev_arbiter.log',
        icon: 'archive'
    }
];

export class EvidenceCatalog implements IEvidenceRegistry {
    private readonly map = new Map<string, IEvidenceItem>(
        EVIDENCE_ITEMS.map((item) => [item.id, item])
    );

    public getById(id: string): IEvidenceItem | null {
        return this.map.get(id) ?? null;
    }

    public getByIds(ids: readonly string[]): IEvidenceItem[] {
        const resolved: IEvidenceItem[] = [];
        for (const id of ids) {
            const found = this.map.get(id);
            if (found) {
                resolved.push(found);
            }
        }
        return resolved;
    }
}
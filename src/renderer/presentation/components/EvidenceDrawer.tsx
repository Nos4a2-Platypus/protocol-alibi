import { useEffect, useState } from 'react';
import type { MetaFileEntry } from '../../../shared/dto/MetaFileDto';
import type { IEvidenceItem } from '../../domain/types/EvidenceTypes';
import { EvidenceIcon } from './EvidenceIcon';
import { UiIcon } from './UiIcon';

interface EvidenceDrawerProps {
    isOpen: boolean;
    canPresent: boolean;
    act: 0 | 1 | 2;
    kirDeleted: boolean;
    kirSaved: boolean;
    likaDeleted: boolean;
    flags: readonly string[];
    solvedCrossExams: readonly string[];
    newEvidenceIds: readonly string[];
    osUsername: string;
    evidenceList: readonly IEvidenceItem[];
    workspaceFiles: readonly MetaFileEntry[];
    workspacePath: string;
    onPresent: (evidenceId: string) => void;
    onOpenExplorer: () => void;
    onRefreshWorkspace: () => void;
    onClose: () => void;
}

export function EvidenceDrawer(props: EvidenceDrawerProps) {
    const [previewFileName, setPreviewFileName] = useState<string | null>(null);
    const [tab, setTab] = useState<'inventory' | 'board'>('inventory');

    useEffect(() => {
        if (!props.isOpen) {
            setPreviewFileName(null);
            setTab('inventory');
        }
    }, [props.isOpen]);

    if (!props.isOpen) {
        return null;
    }

    const previewFile = previewFileName
        ? props.workspaceFiles.find((f) => f.name === previewFileName) ?? null
        : null;

    const ownedIds = new Set(props.evidenceList.map((e) => e.id));
    const hasFlag = (f: string) => props.flags.includes(f);
    const isActTwo = props.act === 2;

    const prologueTimeline = [
        {
            time: '16:00',
            text: ownedIds.has('ev_club_charter')
                ? 'Устав клуба «Алиби» подписан участниками'
                : '??? (Ожидает начала)',
            known: ownedIds.has('ev_club_charter')
        },
        {
            time: '16:15',
            text: ownedIds.has('ev_tea_cup')
                ? 'Кружка чая на столе Лики уже полностью остыла'
                : '??? (Осмотрите комнату)',
            known: ownedIds.has('ev_tea_cup')
        },
        {
            time: '16:30',
            text: props.solvedCrossExams.includes('pro_04')
                ? 'Противоречие разминки доказано'
                : '??? (Требуется проверка показаний)',
            known: props.solvedCrossExams.includes('pro_04')
        }
    ];

    const caseOneTimeline = [
        {
            time: '20:50',
            text: props.solvedCrossExams.includes('act1_02') || hasFlag('kir_pressed_time')
                ? 'Кир заявил, что ушёл из кабинета в 20:50'
                : '??? (Нет показаний)',
            known: props.solvedCrossExams.includes('act1_02') || hasFlag('kir_pressed_time')
        },
        {
            time: '21:00',
            text: hasFlag('kir_pressed_time')
                ? 'Кир признался, что заходил за тетрадкой'
                : '??? (Нет данных)',
            known: hasFlag('kir_pressed_time')
        },
        {
            time: '21:05',
            text: ownedIds.has('ev_chalk_receipt')
                ? 'В кабинет принесена новая коробка жёлтого мела'
                : '??? (Нет данных)',
            known: ownedIds.has('ev_chalk_receipt')
        },
        {
            time: '21:08',
            text: ownedIds.has('ev_door_keycard')
                ? 'Электронный замок открыт ключом: ' + props.osUsername
                : '??? (Нет данных)',
            known: ownedIds.has('ev_door_keycard')
        },
        {
            time: '21:10',
            text: ownedIds.has('ev_watch_broken')
                ? 'Часы разбились со свежим следом жёлтого мела'
                : '??? (Нет данных)',
            known: ownedIds.has('ev_watch_broken')
        }
    ];

    const actTwoTimeline = [
        {
            time: 'ЦИКЛ #0',
            text: ownedIds.has('ev_arbiter_log')
                ? 'Архив предыдущего Арбитра: резервные копии *.chr возможны'
                : '??? (Данные зашифрованы)',
            known: ownedIds.has('ev_arbiter_log')
        },
        {
            time: '21:08',
            text: 'Вмешательство ключа «' + props.osUsername + '» зафиксировано',
            known: true
        },
        {
            time: 'СБОЙ',
            text: 'MIRA_DAEMON удалил ./workspace/kir.chr',
            known: true
        },
        {
            time: 'ЗАМОК',
            text: ownedIds.has('ev_workspace_anomaly')
                ? 'Файл mira.chr защищён директивой LOCK=SELF'
                : '??? (Данные зашифрованы)',
            known: ownedIds.has('ev_workspace_anomaly')
        }
    ];

    const timeline =
        props.act === 0 ? prologueTimeline : props.act === 1 ? caseOneTimeline : actTwoTimeline;

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(6, 4, 10, 0.8)',
                zIndex: 60,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >
            <div
                style={{
                    width: 840,
                    maxHeight: '85vh',
                    background: 'var(--panel-bg)',
                    border: '2px solid var(--panel-border)',
                    borderRadius: 14,
                    padding: 22,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                    overflowY: 'auto'
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button
                            className={'btn ' + (tab === 'inventory' ? 'btn-active' : '')}
                            onClick={() => setTab('inventory')}
                        >
                            <UiIcon name="search" size={14} /> Инвентарь и ./workspace/
                        </button>
                        <button
                            className={'btn ' + (tab === 'board' ? 'btn-active' : '')}
                            onClick={() => setTab('board')}
                        >
                            <UiIcon name="board" size={14} /> Схема дела и Таймлайн
                        </button>
                    </div>
                    <button className="btn" onClick={props.onClose}>Закрыть ✕</button>
                </div>

                {tab === 'inventory' && (
                    <>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            {props.evidenceList.length === 0 && (
                                <div style={{ gridColumn: '1 / -1', color: 'var(--text-muted)', fontSize: 13 }}>
                                    Улик пока нет — исследуйте комнату по ходу дела.
                                </div>
                            )}
                            {props.evidenceList.map((item) => {
                                const isNew = props.newEvidenceIds.includes(item.id);
                                return (
                                    <div
                                        key={item.id}
                                        style={{
                                            border: '1px solid ' + (item.isMetaEvidence ? 'var(--accent-strong)' : 'var(--panel-border)'),
                                            borderRadius: 10,
                                            padding: 12,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: 6,
                                            position: 'relative'
                                        }}
                                    >
                                        {isNew && <span className="badge-new">NEW</span>}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <EvidenceIcon icon={item.icon} />
                                            <div>
                                                <div><strong>{item.title}</strong></div>
                                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.sourceLabel}</div>
                                            </div>
                                        </div>
                                        <span style={{ fontSize: 13 }}>{item.description.replaceAll('{USERNAME}', props.osUsername)}</span>
                                        {props.canPresent && (
                                            <button
                                                className="btn btn-danger"
                                                style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                                                onClick={() => props.onPresent(item.id)}
                                            >
                                                Предъявить!
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div style={{ borderTop: '1px solid var(--panel-border)', paddingTop: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                                    Папка песочницы (клик по файлу — чтение): <code>{props.workspacePath}</code>
                                </span>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button className="btn" onClick={props.onRefreshWorkspace}>
                                        <UiIcon name="reset" size={13} /> Обновить
                                    </button>
                                    <button className="btn" onClick={props.onOpenExplorer}>
                                        <UiIcon name="folder" size={13} /> Проводник
                                    </button>
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                {props.workspaceFiles.map((file) => {
                                    const selected = previewFileName === file.name;
                                    return (
                                        <button
                                            key={file.name}
                                            type="button"
                                            className={'btn ' + (selected ? 'btn-active' : '')}
                                            style={{ padding: '6px 10px', fontSize: 12 }}
                                            onClick={() => setPreviewFileName(selected ? null : file.name)}
                                        >
                                            <UiIcon name="file" size={13} /> {file.name}
                                        </button>
                                    );
                                })}
                            </div>
                            {previewFile && (
                                <div
                                    style={{
                                        marginTop: 10,
                                        background: 'rgba(0, 0, 0, 0.45)',
                                        border: '1px solid var(--panel-border)',
                                        borderRadius: 8,
                                        padding: 12
                                    }}
                                >
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                                        Просмотр {previewFile.name} (только чтение — изменения доступны снаружи через Проводник):
                                    </div>
                                    <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'var(--font-mono)', fontSize: 13 }}>
                                        {previewFile.content}
                                    </pre>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {tab === 'board' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: isActTwo ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)', gap: 10 }}>
                            <div style={{ border: '1px solid var(--panel-border)', borderRadius: 10, padding: 10 }}>
                                <div style={{ fontWeight: 700, color: '#ff758f' }}>Мира</div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                    {isActTwo ? 'Контроль: LOCK=SELF' : 'Президент клуба'}
                                </div>
                            </div>
                            <div
                                style={{
                                    border: '1px solid ' + (props.likaDeleted ? '#ff0054' : 'var(--panel-border)'),
                                    borderRadius: 10,
                                    padding: 10,
                                    opacity: props.likaDeleted ? 0.6 : 1
                                }}
                            >
                                <div style={{ fontWeight: 700, color: props.likaDeleted ? '#ff0054' : '#fbbf24', textDecoration: props.likaDeleted ? 'line-through' : 'none' }}>
                                    Лика
                                </div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                    {props.likaDeleted ? 'УДАЛЕНА ИЗ ./workspace/' : isActTwo ? 'Аналитик [СБОЙ]' : 'Аналитик таймлайнов'}
                                </div>
                            </div>
                            <div
                                style={{
                                    border: '1px solid ' + (props.kirDeleted && !props.kirSaved ? '#ff0054' : 'var(--panel-border)'),
                                    borderRadius: 10,
                                    padding: 10,
                                    opacity: props.kirDeleted && !props.kirSaved ? 0.65 : 1
                                }}
                            >
                                <div style={{ fontWeight: 700, color: props.kirDeleted && !props.kirSaved ? '#ff0054' : '#93c5fd', textDecoration: props.kirDeleted && !props.kirSaved ? 'line-through' : 'none' }}>
                                    Кир
                                </div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                    {props.kirSaved ? 'Восстановлен из бэкапа' : props.kirDeleted ? 'УДАЛЁН ИЗ ./workspace/' : props.act === 1 ? 'Подозреваемый (Дело №1)' : 'Участник клуба'}
                                </div>
                            </div>
                            {isActTwo && (
                                <div style={{ border: '1px solid #00f5d4', borderRadius: 10, padding: 10 }}>
                                    <div style={{ fontWeight: 700, color: '#00f5d4' }}>{props.osUsername}</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Внешний Арбитр</div>
                                </div>
                            )}
                        </div>

                        <div style={{ borderTop: '1px solid var(--panel-border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                            <strong className="title-serif" style={{ fontSize: 17 }}>
                                {props.act === 0
                                    ? 'Таймлайн разминки'
                                    : props.act === 1
                                    ? 'Таймлайн Дела №1'
                                    : 'Хронология сбоя реальности'}
                            </strong>
                            {timeline.map((row) => (
                                <div
                                    key={row.time}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 12,
                                        padding: '8px 12px',
                                        borderRadius: 8,
                                        background: 'rgba(255,255,255,0.04)',
                                        borderLeft: '3px solid ' + (row.known ? '#ffd166' : 'rgba(255,255,255,0.18)')
                                    }}
                                >
                                    <code style={{ minWidth: 68, color: row.known ? '#ffd166' : 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                                        {row.time}
                                    </code>
                                    <span style={{ fontSize: 13, color: row.known ? 'var(--text-main)' : 'var(--text-muted)' }}>
                                        {row.text}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

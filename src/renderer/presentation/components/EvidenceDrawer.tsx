import type { MetaFileEntry } from '../../../shared/dto/MetaFileDto';
import type { IEvidenceItem } from '../../domain/types/EvidenceTypes';

interface EvidenceDrawerProps {
    isOpen: boolean;
    canPresent: boolean;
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
    if (!props.isOpen) {
        return null;
    }

    return (
        <div
            style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(6, 4, 10, 0.78)',
                zIndex: 60,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
        >
            <div
                style={{
                    width: 820,
                    maxHeight: '82vh',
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, fontSize: 20 }}>Инвентарь улик и ./workspace/</h2>
                    <button className="btn" onClick={props.onClose}>Закрыть ✕</button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {props.evidenceList.map((item) => (
                        <div
                            key={item.id}
                            style={{
                                border: `1px solid ${item.isMetaEvidence ? 'var(--accent-strong)' : 'var(--panel-border)'}`,
                                borderRadius: 10,
                                padding: 12,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 6
                            }}
                        >
                            <strong>{item.title}</strong>
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.sourceLabel}</span>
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
                    ))}
                </div>

                <div style={{ borderTop: '1px solid var(--panel-border)', paddingTop: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                            Папка песочницы: <code>{props.workspacePath}</code>
                        </span>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn" onClick={props.onRefreshWorkspace}>Обновить список</button>
                            <button className="btn" onClick={props.onOpenExplorer}>Открыть в Проводнике</button>
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {props.workspaceFiles.map((file) => (
                            <div
                                key={file.name}
                                style={{
                                    border: '1px solid var(--panel-border)',
                                    borderRadius: 6,
                                    padding: '6px 10px',
                                    fontSize: 12
                                }}
                            >
                                📄 {file.name}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
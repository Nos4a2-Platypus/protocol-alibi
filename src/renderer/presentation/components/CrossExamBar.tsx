import { useEffect, useState } from 'react';
import type { CrossExamSceneNode, CrossExamStatement } from '../../domain/types/SceneTypes';
import { UiIcon } from './UiIcon';

interface CrossExamBarProps {
    scene: CrossExamSceneNode;
    statements: readonly CrossExamStatement[];
    statementIndex: number;
    stability: number;
    osUsername: string;
    onPrev: () => void;
    onNext: () => void;
    onPress: (setsFlag?: string) => void;
    onOpenEvidence: () => void;
}

export function CrossExamBar(props: CrossExamBarProps) {
    const [pressText, setPressText] = useState<string | null>(null);
    const statement = props.statements[props.statementIndex];
    if (!statement) {
        return null;
    }
    const resolvedText = statement.text.replaceAll('{USERNAME}', props.osUsername);
    const resolvedHint = statement.hint.replaceAll('{USERNAME}', props.osUsername);

    useEffect(() => {
        setPressText(null);
    }, [props.scene.id, props.statementIndex]);

    const handlePress = () => {
        props.onPress(statement.pressSetsFlag);
        const reply =
            statement.pressDialogue ??
            'Свидетель уходит от прямого ответа — попробуй проверить другие фразы.';
        setPressText(reply.replaceAll('{USERNAME}', props.osUsername));
    };

    return (
        <div
            style={{
                position: 'absolute',
                left: 48,
                right: 48,
                top: 58,
                background: 'var(--panel-bg)',
                border: '2px solid var(--accent-strong)',
                borderRadius: 12,
                padding: '12px 18px',
                zIndex: 28,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong className="title-serif" style={{ color: 'var(--accent)', fontSize: 16 }}>
                    ПЕРЕКРЁСТНЫЙ ДОПРОС: {props.scene.title}
                </strong>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        Доверие:
                        {[0, 1, 2].map((idx) => (
                            <UiIcon
                                key={idx}
                                name={idx < props.stability ? 'seal_full' : 'seal_broken'}
                                size={14}
                                color={idx < props.stability ? '#ffd166' : '#8d6e7b'}
                            />
                        ))}
                    </span>
                    <span>
                        | Фраза {props.statementIndex + 1}/{props.statements.length}
                    </span>
                </div>
            </div>

            <div style={{ fontSize: 17, fontWeight: 500, padding: '6px 0' }}>
                «{resolvedText}»
            </div>

            {pressText && (
                <div
                    style={{
                        background: 'rgba(255, 255, 255, 0.06)',
                        borderLeft: '3px solid var(--accent)',
                        padding: '6px 10px',
                        fontSize: 13
                    }}
                >
                    {pressText}
                </div>
            )}

            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Подсказка: {resolvedHint}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn" onClick={props.onPrev}>
                        <UiIcon name="prev" size={14} /> Предыдущая
                    </button>
                    <button className="btn" onClick={props.onNext}>
                        Следующая <UiIcon name="next" size={14} />
                    </button>
                    <button className="btn" onClick={handlePress}>
                        <UiIcon name="press" size={14} /> Надавить
                    </button>
                </div>
                <button className="btn btn-danger" onClick={props.onOpenEvidence}>
                    <UiIcon name="bolt" size={15} color="#ffd166" /> Нашёл противоречие — Выбрать улику!
                </button>
            </div>
        </div>
    );
}

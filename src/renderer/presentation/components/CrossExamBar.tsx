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
    const [showHint, setShowHint] = useState(false);
    const statement = props.statements[props.statementIndex];

    useEffect(() => {
        setPressText(null);
        setShowHint(false);
    }, [props.scene.id, props.statementIndex]);

    if (!statement) {
        return null;
    }
    const resolvedText = statement.text.replaceAll('{USERNAME}', props.osUsername);
    const resolvedHint = statement.hint.replaceAll('{USERNAME}', props.osUsername);

    const handlePress = () => {
        props.onPress(statement.pressSetsFlag);
        const reply =
            statement.pressDialogue ??
            'Свидетель уходит от прямого ответа — попробуй проверить другие фразы.';
        setPressText(reply.replaceAll('{USERNAME}', props.osUsername));
    };

    return (
        <div
            className="desk-widget"
            style={{
                position: 'absolute',
                left: 48,
                right: 48,
                top: 62,
                zIndex: 28,
                borderColor: 'var(--accent-strong)'
            }}
        >
            <div className="widget-titlebar" style={{ background: 'rgba(255, 107, 107, 0.16)' }}>
                <strong className="title-serif" style={{ color: 'var(--accent)', fontSize: 14 }}>
                    ПЕРЕКРЁСТНЫЙ ДОПРОС // {props.scene.title}
                </strong>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        Доверие:
                        {[0, 1, 2].map((idx) => (
                            <UiIcon
                                key={idx}
                                name={idx < props.stability ? 'seal_full' : 'seal_broken'}
                                size={13}
                                color={idx < props.stability ? '#ffd166' : '#8d6e7b'}
                            />
                        ))}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>
                        [{props.statementIndex + 1}/{props.statements.length}]
                    </span>
                </div>
            </div>

            <div className="widget-body" style={{ gap: 10 }}>
                <div className="widget-subcard" style={{ fontSize: 17, fontWeight: 500, padding: '10px 14px' }}>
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

                {showHint && (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '5px 10px', background: 'rgba(0,0,0,0.32)', borderRadius: 6 }}>
                        Наводка Арбитра: {resolvedHint}
                    </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
                        <button className="btn" onClick={() => setShowHint((v) => !v)}>
                            {showHint ? 'Скрыть наводку' : 'Подсказка'}
                        </button>
                    </div>
                    <button className="btn btn-danger" onClick={props.onOpenEvidence}>
                        <UiIcon name="bolt" size={15} color="#ffd166" /> Нашёл противоречие — Выбрать улику!
                    </button>
                </div>
            </div>
        </div>
    );
}

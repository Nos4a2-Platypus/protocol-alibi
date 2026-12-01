import type { CrossExamSceneNode } from '../../domain/types/SceneTypes';

interface CrossExamBarProps {
    scene: CrossExamSceneNode;
    statementIndex: number;
    stability: number;
    osUsername: string;
    onPrev: () => void;
    onNext: () => void;
    onOpenEvidence: () => void;
}

export function CrossExamBar(props: CrossExamBarProps) {
    const statement = props.scene.statements[props.statementIndex];
    const resolvedText = statement.text.replaceAll('{USERNAME}', props.osUsername);
    const resolvedHint = statement.hint.replaceAll('{USERNAME}', props.osUsername);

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
                <strong style={{ color: 'var(--accent)', fontSize: 15 }}>
                    ПЕРЕКРЁСТНЫЙ ДОПРОС: {props.scene.title}
                </strong>
                <span style={{ fontSize: 13 }}>
                    Доверие: {'●'.repeat(props.stability)}{'○'.repeat(Math.max(0, 3 - props.stability))} | Фраза{' '}
                    {props.statementIndex + 1}/{props.scene.statements.length}
                </span>
            </div>

            <div style={{ fontSize: 17, fontWeight: 500, padding: '8px 0' }}>
                «{resolvedText}»
            </div>

            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Подсказка: {resolvedHint}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn" onClick={props.onPrev}>◀ Предыдущая</button>
                    <button className="btn" onClick={props.onNext}>Следующая ▶</button>
                </div>
                <button className="btn btn-danger" onClick={props.onOpenEvidence}>
                    ⚡ Нашёл противоречие — Выбрать улику!
                </button>
            </div>
        </div>
    );
}
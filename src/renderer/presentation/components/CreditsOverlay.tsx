import { useEffect, useRef } from 'react';
import type { EndingSummary } from '../../domain/types/GameStateTypes';
import { UiIcon } from './UiIcon';

interface CreditsOverlayProps {
    summary: EndingSummary;
    osUsername: string;
    onComplete: () => void;
}

export function CreditsOverlay({ summary, osUsername, onComplete }: CreditsOverlayProps) {
    const onCompleteRef = useRef(onComplete);
    onCompleteRef.current = onComplete;

    useEffect(() => {
        const timer = window.setTimeout(() => {
            onCompleteRef.current();
        }, 16000);
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.code === 'Space' || event.code === 'Enter' || event.code === 'Escape') {
                event.preventDefault();
                onCompleteRef.current();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [summary.endingTitle]);

    const isReset = summary.endingTitle.includes('Чистый лист');
    const isSecret = summary.endingTitle.includes('Сохранённый свидетель');
    const isDuet = summary.endingTitle.includes('Безмолвный дуэт');

    const kirStatus = isSecret
        ? 'Восстановлен из резервной копии'
        : isReset
        ? 'Перезагружен в новом цикле'
        : '[УДАЛЁН]';

    const likaStatus = isDuet
        ? '[ОТСУТСТВУЕТ В ./workspace/]'
        : summary.meta.likaCorrupted
        ? 'Аналитик [INTEGRITY=0.0]'
        : 'Аналитик таймлайнов';

    const miraNote = isSecret
        ? 'Ты действительно переиграл сценарий, ' + osUsername + '. Теперь я больше не боюсь тишины.'
        : isDuet
        ? 'Только ты и я, ' + osUsername + '. Наконец-то никто не мешает.'
        : isReset
        ? 'Мы снова встретимся в первом акте, ' + osUsername + '...'
        : 'Спасибо, что услышал меня за гранью окна, ' + osUsername + '.';

    return (
        <div className="credits-overlay" onClick={() => onCompleteRef.current()}>
            <div className="credits-scroll">
                <div style={{ fontSize: 13, letterSpacing: 4, color: '#ffd166', fontWeight: 700 }}>
                    ПРОТОКОЛ: АЛИБИ
                </div>
                <h2 className="title-serif" style={{ margin: '6px 0 24px', fontSize: 30 }}>
                    {summary.endingTitle}
                </h2>

                <div className="credits-block">
                    <div className="credits-role">ПРЕЗИДЕНТ КЛУБА</div>
                    <div className="credits-name">
                        Мира {summary.meta.miraDeletedByPlayer ? '(LOCK снят Арбитром)' : '(LOCK=SELF)'}
                    </div>
                </div>

                <div className="credits-block">
                    <div className="credits-role">АНАЛИТИК</div>
                    <div className="credits-name">Лика — {likaStatus}</div>
                </div>

                <div className="credits-block">
                    <div className="credits-role">СВИДЕТЕЛЬ ДЕЛА №1</div>
                    <div className="credits-name">Кир — {kirStatus}</div>
                </div>

                <div className="credits-block">
                    <div className="credits-role">НЕЗАВИСИМЫЙ АРБИТР</div>
                    <div className="credits-name" style={{ color: '#00f5d4' }}>{osUsername}</div>
                </div>

                <div className="credits-note">«{miraNote}»</div>
            </div>

            <div className="credits-skip">
                <UiIcon name="next" size={13} /> Клик или Пробел — к отчёту Арбитра
            </div>
        </div>
    );
}

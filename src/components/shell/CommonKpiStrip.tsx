import commonConstants from './commonConstants';

export interface CommonKpiStripProps {
  cards: Array<{ title: string; value: React.ReactNode; color: string }>;
  cols?: number;
}

export default function CommonKpiStrip({ cards, cols = 4 }: CommonKpiStripProps) {
  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-${cols} gap-3 mt-4 mb-6`}>
      {cards.map((card, i) => (
        <div key={i} style={commonConstants.kpiStatCardStyle}>
          <div style={commonConstants.kpiStatLabelStyle}>{card.title}</div>
          <div style={{ ...commonConstants.kpiStatValueStyle, color: card.color }}>
            {card.value}
          </div>
        </div>
      ))}
    </div>
  );
}

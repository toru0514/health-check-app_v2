import { EXCLUDED_CONDITIONS } from '../constants/excludedConditions'
import './HealthTable.css'

export const HealthTable = ({ uniqueDates, names, records, view, todayStr }) => {
  const getRecord = (date, name) =>
    records.find((r) => r.name === name && r.date.startsWith(date)) || {}

  return (
    <div className="table-scroll-container">
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ width: '150px', whiteSpace: 'nowrap' }}>
              日付＼氏名/{view === 'condition' ? '朝食' : '作業'}
            </th>
            {names.map((name) => (
              <th key={name}>{name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {uniqueDates.map((date) => {
            const weekday = new Date(date).getDay();
            const isToday = date === todayStr;
            const isWeekend = weekday === 0 || weekday === 6;

            const rowStyle = {
              backgroundColor: isToday
                ? '#fffacd'
                : isWeekend
                  ? 'var(--color-bg-muted)'
                  : 'transparent',
            };

            return (
              <tr key={date} style={rowStyle}>
                <td
                  style={{
                    textAlign: 'center',
                    color:
                      weekday === 0 ? 'var(--color-danger)' : weekday === 6 ? 'var(--color-primary)' : 'var(--color-text-primary)',
                  }}
                >
                  {(() => {
                    const d = new Date(date);
                    const day = d.getDate();
                    const weekdayStr = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
                    return `${day}日（${weekdayStr}）`;
                  })()}
                </td>

                {names.map((name) => {
                  const record = getRecord(date, name);
                  const isExcluded = EXCLUDED_CONDITIONS.includes(record.condition);
                  const conditionText = (() => {
                    if (record.condition === '〇') return `〇 / ${record.breakfast ?? ''}`;
                    if (isExcluded) return record.condition;
                    if (record.condition) {
                      return `${record.condition}${record.conditionReason ? `（${record.conditionReason}）` : ''}${record.breakfast ? ` / ${record.breakfast}` : ''}`;
                    }
                    return '';
                  })();

                  return (
                    <td key={name + date} style={{ textAlign: 'center' }}>
                      {view === 'condition' ? conditionText : record.task ?? ''}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  )
}
